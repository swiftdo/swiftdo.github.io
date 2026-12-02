import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { buildSidebar } from './sidebar'
import { listMarkdownFiles, readFrontmatter } from './frontmatter'
import { contentStamp, displayDate, sortKey } from './post-date'
import { tagSlug } from './tag-slug'

const DOCS_DIR = fileURLToPath(new URL('..', import.meta.url))

/**
 * public/ 下的静态 .html 必须靠 docs/.env 的 VITE_EXTRA_EXTENSIONS 声明成「静态资源扩展名」，
 * 否则客户端路由会把 /yiqigua.html 当站内页面去加载 md 模块，点一次 404 一次。
 * 这个失效是静默的（构建照常成功、线上才发现），所以在构建入口直接拦下。
 */
function assertStaticHtmlNotRouted(): void {
  const envFile = path.join(DOCS_DIR, '.env')
  const text = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : ''
  const fromFile = /^VITE_EXTRA_EXTENSIONS=(.*)$/m.exec(text)?.[1] ?? ''
  const value = (process.env.VITE_EXTRA_EXTENSIONS || fromFile).replace(/['"]/g, '')
  const exts = value.split(',').map(ext => ext.trim()).filter(Boolean)
  if (!exts.includes('html')) {
    throw new Error(
      `缺少 VITE_EXTRA_EXTENSIONS=html：public/ 下的静态 .html（如 yiqigua.html）会被客户端路由拦成 404。\n请检查 ${envFile}`,
    )
  }
}

assertStaticHtmlNotRouted()

const SITE_HOST = 'https://oldbird.run'

/**
 * 作者与站点的实体标识。
 * 各页 JSON-LD 共用同一个 @id，引擎才能把这些页面归并到同一个人、同一个站，
 * 而不是当成几百个互不相干的匿名页面——这是「被引用时能不能署名到人」的前提。
 */
const AUTHOR_ENTITY = {
  '@type': 'Person',
  '@id': `${SITE_HOST}/#person`,
  name: 'OldBird',
  url: `${SITE_HOST}/result/`,
  sameAs: ['https://github.com/oheroj'],
}
const WEBSITE_ENTITY = {
  '@type': 'WebSite',
  '@id': `${SITE_HOST}/#website`,
  name: 'OldBird',
  url: `${SITE_HOST}/`,
}

/**
 * 文件路径 -> 页面 URL：`swift/swiftui/alert/index.md` -> `/swift/swiftui/alert/` */
function pageUrl(full: string): string {
  const rel = path.relative(DOCS_DIR, full).split(path.sep).join('/')
  return `/${rel.replace(/(^|\/)index\.md$/, '$1')}`
}

/** markdown 路径 -> 页面 URL：`article/foo/index.md` -> `/article/foo/` */
function mdPathToUrl(rel: string): string {
  return `/${rel.replace(/index\.md$/, '')}`
}

/**
 * 一个提交动了超过这么多文件，就按「全站批量改动」处理，不采信它的时间。
 *
 * 批量提交刷新的是文件、不是内容：目录迁移、清理失效配置、统一版式，
 * 都会让几百个页面落在同一个时间戳上。实测本站的批量提交改动 47～400 个文件，
 * 真实的内容提交都在 30 个以内，所以 40 是能干净切开两类的阈值。
 *
 * 为什么必须切：Google 明确说 lastmod「在始终准确时才用于安排抓取」。
 * 一份 sitemap 里 85% 的 URL 写着同一个时间，等于每次读取都告诉它「什么都没变」，
 * 于是不仅这些页面的 lastmod 被忽略，整站的 lastmod 都会被打上不可信的标记。
 */
const BULK_COMMIT_FILES = 40

/**
 * 文件 -> git 最后一次「内容级」修改时间（仓库相对路径 -> ISO 时间串）。
 * 一次 `git log` 全量扫描，取每个文件在最近一次非批量提交里的时间。
 * VitePress 默认的 sitemap lastmod 是构建时刻，每次部署全站「都更新过」，
 * 这个信号很快会被搜索引擎降权，所以改用真实的提交时间。
 */
let gitLastmodCache: Map<string, string> | null = null

/** 带缓存的版本：transformPageData 逐页调用，不能每次都跑一遍 git log */
function gitLastmod(): Map<string, string> {
  gitLastmodCache ??= collectGitLastmod()
  return gitLastmodCache
}

function collectGitLastmod(): Map<string, string> {
  const map = new Map<string, string>()
  try {
    // %x00 是提交之间的分隔符：--name-only 的文件名里不会出现空字节，
    // 这样才能在一个提交内数出它改了多少个文件（判定是否为批量提交）。
    const out = execSync('git log --format=%x00%cI --name-only', {
      cwd: DOCS_DIR,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    })
    for (const chunk of out.split('\0')) {
      const [time, ...files] = chunk.split('\n').map(line => line.trim()).filter(Boolean)
      if (!time || !/^\d{4}-\d{2}-\d{2}T/.test(time))
        continue
      if (files.length >= BULK_COMMIT_FILES)
        continue
      // 按新到旧遍历，第一次出现即该文件最新一次内容提交，后续的旧值直接跳过
      for (const file of files) {
        if (!map.has(file))
          map.set(file, time)
      }
    }
  }
  catch {
    // 非 git 环境（如 CI 浅克隆）拿不到历史，回退 frontmatter 声明的日期
  }
  return map
}

/**
 * 兜底：用 frontmatter 里声明的日期。
 *
 * 触发场景有两类，都是「git 给不出可信答案」：
 * 1. 新文章在构建时还没提交（deploy.sh 先 build 后 commit 的历史顺序），git log 里查不到；
 * 2. 页面只出现在批量提交里，被上面的过滤挡掉。
 *
 * 顺序是 `date` 优先、`createTime` 其次，不是反过来：`date` 是这篇内容自己的发布日，
 * 逐页不同；`createTime` 在整站导入时会被刷成同一个时刻——本站 2024-08-02 导进来的
 * 162 条笔记就共享 `2024-08-02T01:19:27`，直接用它等于把「全站同秒」的问题缩小一号重演一遍。
 * 两者的真实分布见：162 条里有 156 条带各自的 date（2021-12-05 44 条、2020-08-17 15 条…）。
 *
 * 两个都没有就不写 lastmod —— 官方口径是宁可不写，也不填猜测值。
 */
function frontmatterCreated(repoRel: string): string | undefined {
  const full = path.resolve(DOCS_DIR, '..', repoRel)
  if (!fs.existsSync(full))
    return undefined
  const fm = readFrontmatter(full)
  const stamp = contentStamp(fm)
  if (stamp.length !== 19)
    return undefined
  const time = new Date(stamp.replace(' ', 'T'))
  return Number.isNaN(time.getTime()) ? undefined : time.toISOString()
}

/** 页面 URL -> 仓库内文件路径：`/swift/foo/` -> `docs/swift/foo/index.md` */
function urlToRepoFile(pathname: string): string {
  return `docs${pathname.replace(/\/$/, '')}/index.md`
}

/**
 * 文件 -> 手写的「内容最后修订时间」（仓库相对路径 -> ISO 时间串）。
 *
 * sitemap 的 lastmod 与 JSON-LD 的 dateModified 都优先用它，取不到再退回 git 时间。
 * 为什么需要这一层：git 时间回答的是「这个文件动过吗」，不是「这篇内容改过吗」。
 * 一次目录迁移会让几百个页面在同秒更新（本站 2026-10-30 就是 338 条同 lastmod），
 * 而「所有 URL 同一个时间戳」正是 Google 判定 lastmod 不可信、进而整站忽略的模式。
 * frontmatter 里写 updateTime 是作者主动声明的「这篇真的改了」，比推测可靠。
 */
let updateTimeCache: Map<string, string> | null = null

function collectUpdateTime(): Map<string, string> {
  updateTimeCache ??= (() => {
    const map = new Map<string, string>()
    for (const full of listMarkdownFiles(DOCS_DIR)) {
      const raw = readFrontmatter(full).updateTime
      if (!raw)
        continue
      const time = new Date(raw)
      if (Number.isNaN(time.getTime())) {
        console.warn(`[lastmod] updateTime 无法解析，已忽略：${path.relative(DOCS_DIR, full)} -> ${raw}`)
        continue
      }
      const repoRel = `docs/${path.relative(DOCS_DIR, full)}`.split(path.sep).join('/')
      map.set(repoRel, time.toISOString())
    }
    return map
  })()
  return updateTimeCache
}

/**
 * 页面文件的最后修改时间，三级取值：
 * 手写 updateTime（作者声明「这篇真的改了」） → 非批量提交的 git 时间 → frontmatter 创建时间。
 * 三者都取不到就不写，让 sitemap 里该条没有 lastmod。
 */
function contentModified(repoRel: string): string | undefined {
  return collectUpdateTime().get(repoRel)
    ?? gitLastmod().get(repoRel)
    ?? frontmatterCreated(repoRel)
}

function xmlEscape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** AI 工具箱下按目录分组的显示名，与 sidebar.ts 的 GROUPS 保持一致 */
const TOOLBOX_CATEGORY: Record<string, string> = {
  skill: 'Skills',
  mcp: 'MCP',
  agent: 'Agents',
  cli: 'CLI',
  app: '应用',
  dsh: 'DSH',
}

interface ToolEntry {
  url: string
  rel: string
  title: string
  description: string
  category: string
}

/** 收集 AI 工具箱的收录条目：ai-toolbox/<分类>/<工具>/index.md */
function collectToolEntries(): ToolEntry[] {
  return listMarkdownFiles(DOCS_DIR)
    .map(full => path.relative(DOCS_DIR, full).split(path.sep).join('/'))
    .filter(rel => /^ai-toolbox\/[^/]+\/[^/]+\/index\.md$/.test(rel))
    .map((rel) => {
      const fm = readFrontmatter(path.join(DOCS_DIR, rel))
      const category = rel.split('/')[1]
      return {
        url: mdPathToUrl(rel),
        rel,
        title: fm.title ?? rel,
        description: fm.description ?? '',
        category: TOOLBOX_CATEGORY[category] ?? category,
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title, 'zh-CN', { numeric: true }))
}

/** 没有 index.md 的中间层用它兜底，避免面包屑里出现英文 slug */
const SECTION_LABEL: Record<string, string> = {
  article: '博客文章',
}

/**
 * 工具评测页的规格表第一行是「仓库」，取它的链接作为这条评测讲述的软件实体。
 * 引擎靠 about 把「oldbird.run 这篇评测」和 GitHub 上的项目连起来。
 */
function toolRepoOf(rel: string): { name: string, url: string } | undefined {
  try {
    const text = fs.readFileSync(path.join(DOCS_DIR, rel), 'utf8')
    const m = /\|\s*仓库\s*\|\s*\[([^\]]+)\]\(([^)]+)\)/.exec(text)
    return m ? { name: m[1].trim(), url: m[2].trim() } : undefined
  }
  catch {
    return undefined
  }
}

/** 面包屑：路径层级就是站点层级，中间层优先用 index.md 的 title */
function breadcrumbOf(rel: string): Array<Record<string, unknown>> | undefined {
  const segs = rel.replace(/\/index\.md$/, '').split('/').filter(Boolean)
  if (segs.length < 2)
    return undefined
  const items: Array<Record<string, unknown>> = [
    { '@type': 'ListItem', position: 1, name: 'OldBird', item: `${SITE_HOST}/` },
  ]
  let prefix = ''
  segs.forEach((seg, index) => {
    prefix += `${seg}/`
    const indexFile = path.join(DOCS_DIR, prefix, 'index.md')
    const exists = fs.existsSync(indexFile)
    const name = exists
      ? (readFrontmatter(indexFile).title ?? seg)
      : (TOOLBOX_CATEGORY[seg] ?? SECTION_LABEL[seg] ?? seg)
    const isLeaf = index === segs.length - 1
    // 只有真正有页面的层级才给 item：/article/ 与 /ai-toolbox/mcp/ 这类中间目录没有 index.md，
    // 挂上链接就是一条指向 404 的面包屑
    items.push({
      '@type': 'ListItem',
      position: index + 2,
      name,
      ...(isLeaf || !exists ? {} : { item: `${SITE_HOST}/${prefix}` }),
    })
  })
  return items
}

/** 生成 llms.txt：给 AI 引擎（ChatGPT / Perplexity 等）的站点导读 */
function buildLlmsTxt(): string {
  const rels = listMarkdownFiles(DOCS_DIR)
    .map(full => path.relative(DOCS_DIR, full).split(path.sep).join('/'))
    .filter(rel => rel.endsWith('index.md'))

  const fmOf = (rel: string) => readFrontmatter(path.join(DOCS_DIR, rel))

  // 顶层板块：swift/、flutter/、blog/ 等（不含首页与文章）
  const sections = rels
    .filter(rel => /^[^/]+\/index\.md$/.test(rel) && !rel.startsWith('article/'))
    .map(rel => ({ url: mdPathToUrl(rel), fm: fmOf(rel) }))

  // 博客文章，按发布日期倒序
  // 排序用 createTime 的完整时刻，显示仍用 date（见 post-date.ts：同一天的多篇不能并列）
  const articles = rels
    .filter(rel => rel.startsWith('article/'))
    .map((rel) => {
      const fm = fmOf(rel)
      return { url: mdPathToUrl(rel), fm, date: displayDate(fm), sort: sortKey(fm) }
    })
    .sort((a, b) => b.sort.localeCompare(a.sort))

  const sectionLines = sections
    .map(({ url, fm }) => `- [${fm.title ?? url}](${SITE_HOST}${url}): ${fm.description ?? ''}`)
  const articleLines = articles
    .map(({ url, fm, date }) => `- [${fm.title ?? url}](${SITE_HOST}${url})${date ? ` (${date})` : ''}: ${fm.description ?? ''}`)

  /**
   * 工具评测：按分类分组列出。
   * 这些页面的判断（哪个工具会卡、边界在哪）是 AI 最不可能自己生成的，
   * 所以要在索引里列到文章级，而不是只丢一个 /ai-toolbox/ 的入口。
   */
  const tools = collectToolEntries()
  const toolGroups = new Map<string, ToolEntry[]>()
  for (const tool of tools) {
    const list = toolGroups.get(tool.category) ?? []
    list.push(tool)
    toolGroups.set(tool.category, list)
  }
  // 按 TOOLBOX_CATEGORY 的声明顺序输出分组，与侧边栏一致；未声明的分类排在后面
  const categoryOrder = [
    ...Object.values(TOOLBOX_CATEGORY),
    ...[...toolGroups.keys()].filter(k => !Object.values(TOOLBOX_CATEGORY).includes(k)),
  ]
  const toolLines = categoryOrder
    .filter(category => toolGroups.has(category))
    .map((category) => {
      const list = toolGroups.get(category)!
      return [
        `### ${category}`,
        ...list.map(t => `- [${t.title}](${SITE_HOST}${t.url}): ${t.description}`),
      ].join('\n')
    })
    .join('\n\n')

  return `# OldBird

> OldBird（oldbird.run）是 OldBird 的个人技术博客：Swift、SwiftUI、Flutter、AI、Python、算法与鸿蒙的开发笔记，以及周易学习笔记与个人作品（易起卦等）。内容以中文写成，技术类笔记包含代码示例。

## 板块

${sectionLines.join('\n')}

## AI 工具评测

${toolLines}

## 博客文章

${articleLines.join('\n')}
`
}

/** 把 markdown 压成可读纯文本：去掉 frontmatter、图片、HTML 标签与引用符号，保留标题、正文与代码块 */
function mdToPlainText(rel: string): string {
  const raw = fs.readFileSync(path.join(DOCS_DIR, rel), 'utf8')
  return raw
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/^>\s?/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * 生成 llms-full.txt：只收有明确判断的页面（工具评测 + 博客文章）。
 * 全站 388 页拼起来是几百 KB，没有引擎会真读；这两类才是值得被引用的内容。
 */
function buildLlmsFullTxt(): string {
  const tools = collectToolEntries()
  const articleRels = listMarkdownFiles(DOCS_DIR)
    .map(full => path.relative(DOCS_DIR, full).split(path.sep).join('/'))
    .filter(rel => rel.startsWith('article/') && rel.endsWith('/index.md'))
    .map((rel) => {
      const fm = readFrontmatter(path.join(DOCS_DIR, rel))
      return {
        rel,
        url: mdPathToUrl(rel),
        title: fm.title ?? rel,
        description: fm.description ?? '',
        date: displayDate(fm),
        sort: sortKey(fm),
      }
    })
    .sort((a, b) => b.sort.localeCompare(a.sort))

  const block = (title: string, url: string, description: string, body: string) =>
    `## ${title}\n\n${description ? `> ${description}\n\n` : ''}${body}\n\n---\n`

  const toolBlocks = tools
    .map(t => block(t.title, t.url, t.description, mdToPlainText(t.rel)))
    .join('\n')
  const articleBlocks = articleRels
    .map(a => block(a.title, a.url, a.description, mdToPlainText(a.rel)))
    .join('\n')

  return `# OldBird · 全文

> OldBird（oldbird.run）中文技术博客的完整文本，只含工具评测与博客文章两类有明确判断的内容。
> 站点索引见 ${SITE_HOST}/llms.txt，全部页面见 ${SITE_HOST}/sitemap.xml。
> 引用时请保留原文链接；内容以收录当日为准，工具状态可能已经变化。

# 一、AI 工具评测（${tools.length} 篇）

${toolBlocks}
# 二、博客文章（${articleRels.length} 篇）

${articleBlocks}`
}

/** 生成博客 RSS 2.0 feed（docs 下的 article 目录，按发布日期倒序） */
function buildRssXml(): string {
  const items = listMarkdownFiles(DOCS_DIR)
    .map(full => path.relative(DOCS_DIR, full).split(path.sep).join('/'))
    .filter(rel => rel.startsWith('article/') && rel.endsWith('/index.md'))
    .map((rel) => {
      const fm = readFrontmatter(path.join(DOCS_DIR, rel))
      const stamp = sortKey(fm)
      const pub = new Date(stamp.replace(' ', 'T'))
      return {
        title: fm.title ?? '未命名',
        link: `${SITE_HOST}${mdPathToUrl(rel)}`,
        description: fm.description ?? '',
        // pubDate 精确到秒，同一天发的几篇在阅读器里也分得出先后
        pubDate: Number.isNaN(pub.getTime()) ? '' : pub.toUTCString(),
        sort: stamp,
      }
    })
    .sort((a, b) => b.sort.localeCompare(a.sort))

  const entries = items.map(item => `    <item>
      <title>${xmlEscape(item.title)}</title>
      <link>${xmlEscape(item.link)}</link>
      <guid isPermaLink="true">${xmlEscape(item.link)}</guid>
      <description>${xmlEscape(item.description)}</description>
${item.pubDate ? `      <pubDate>${item.pubDate}</pubDate>\n` : ''}    </item>`).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>OldBird 博客</title>
    <link>${SITE_HOST}/blog/</link>
    <atom:link href="${SITE_HOST}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>OldBird 个人技术博客：Swift、Flutter、AI 与工程实践</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${entries}
  </channel>
</rss>
`
}

/** 收集标注了 sitemap: false 的页面，用于从站点地图中排除 */
function collectSitemapExcluded(): Set<string> {
  const excluded = new Set<string>()
  for (const full of listMarkdownFiles(DOCS_DIR)) {
    if (readFrontmatter(full).sitemap === 'false')
      excluded.add(pageUrl(full))
  }
  return excluded
}

/**
 * 生成一个最小化的跳转页：noindex 防止与目标页重复收录
 */
function redirectPage(target: string): string {
  if (!/^\/[^"'<>\\]*$/.test(target) || target.includes('..')) {
    throw new Error(`Invalid redirect target: ${target}`)
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>跳转中…</title>
<link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<meta name="robots" content="noindex, nofollow">
<script>location.replace(${JSON.stringify(target)})</script>
</head>
<body><p>正在跳转到 <a href="${target}">${target}</a>…</p></body>
</html>`
}

/**
 * 跳转落点是否真的存在。
 * redirects.json 是旧站的历史映射，其中有几十条指向的页面在迁移时并没有跟过来——
 * 给它们生成跳转页，等于做一张 canonical 指向 404 的空壳，比直接 404 更糟。
 * 先按页面目录找 index.html，再按 public 静态文件找。
 */
function builtTargetExists(outDir: string, target: string): boolean {
  const clean = target.split('#')[0].split('?')[0].replace(/^\/+|\/+$/g, '')
  if (!clean)
    return fs.existsSync(path.join(outDir, 'index.html'))
  return fs.existsSync(path.join(outDir, clean, 'index.html'))
    || fs.existsSync(path.join(outDir, clean))
}

const FOOTER_MESSAGE = `<a style="text-decoration:none; display: inline-block;" target="_blank" href="https://beian.miit.gov.cn/">赣ICP备2021010021号-1</a>
<a style="text-decoration:none; display: inline-block;" target="_blank" href="http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=36011102000528">
  <img style="width:12px; height:12px; margin-left:8px; margin-right:2px; display: inline-block;" src="https://img.alicdn.com/tfs/TB1..50QpXXXXX7XpXXXXXXXXXX-40-40.png" width="16" height="16" />
  赣公网安备 36011102000528号
</a>
`

function toISODate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime()))
    return value.toISOString().slice(0, 10)
  const text = String(value ?? '').trim()
  if (!text)
    return ''
  return /^\d{4}[/-]\d{1,2}[/-]\d{1,2}/.test(text)
    ? text.replace(/\//g, '-').slice(0, 10)
    : text
}

/**
 * 文章头部元信息：build 时插到首个 h1 之后。
 * 用 html_block 而不是前端组件，避免在 .vp-doc 里塞一个需要 hydration 的浮层。
 * 标签是可点击链接，指向 /tag/ 总览页里对应的锚点；锚点规则由 tag-slug.ts 统一。
 */
function articleMetaHtml(frontmatter: Record<string, unknown>): string {
  const date = toISODate(frontmatter.date ?? frontmatter.createTime)
  const tags = Array.isArray(frontmatter.tags)
    ? frontmatter.tags.map(String).filter(Boolean)
    : []
  if (!date && tags.length === 0)
    return ''

  const dateHtml = date ? `<time datetime="${date}">${date}</time>` : ''
  const tagsHtml = tags.length
    ? `<ul class="article-meta__tags">${tags.map((tag) => {
        const slug = tagSlug(tag)
        const href = slug ? `/tag/#${encodeURIComponent(slug)}` : '/tag/'
        // target="_self" 让 VitePress router 跳过拦截（它只接管没有 target 的同源链接）。
        // SPA 切换时页面高度仍在变，hash 滚动会停在上一个分组；整页加载由浏览器
        // 直接定位锚点，中文 hash 也能准确落到对应分组。
        return `<li><a class="article-meta__tag" href="${xmlEscape(href)}" target="_self">${xmlEscape(tag)}</a></li>`
      }).join('')}</ul>`
    : ''
  const separator = dateHtml && tagsHtml
    ? '<span class="article-meta__sep" aria-hidden="true">·</span>'
    : ''

  return `<div class="article-meta">${dateHtml}${separator}${tagsHtml}</div>`
}

function articleMetaPlugin(md: any): void {
  md.core.ruler.push('ob_article_meta', (state: any) => {
    const relativePath = state.env?.relativePath
    if (!relativePath || !/^article\/[^/]+\/index\.md$/.test(relativePath))
      return

    const frontmatter = state.env?.frontmatter ?? {}
    const html = articleMetaHtml(frontmatter)
    if (!html)
      return

    const tokens = state.tokens
    const headingOpen = tokens.findIndex(
      (token: any) => token.type === 'heading_open' && token.tag === 'h1',
    )

    // 有 h1 的页面插在标题后；没有 h1 的旧文章补一个可见标题，再插元信息
    let insertAt = 0
    let content = html
    if (headingOpen >= 0) {
      let headingClose = headingOpen + 1
      while (headingClose < tokens.length && tokens[headingClose].type !== 'heading_close')
        headingClose++
      if (headingClose >= tokens.length)
        return
      insertAt = headingClose + 1
    }
    else {
      const title = String(frontmatter.title ?? '').trim()
      if (title)
        content = `<h1 class="article-title">${xmlEscape(title)}</h1>${content}`
    }

    const token = new state.Token('html_block', '', 0)
    token.content = content
    tokens.splice(insertAt, 0, token)
  })
}

export default defineConfig({
  lang: 'zh-CN',
  title: 'OldBird',
  description: 'OldBird 个人技术博客：Swift、SwiftUI、Flutter、AI、Python、易经学习笔记与作品分享',
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/favicon.ico' }],
    ['meta', { name: 'google-adsense-account', content: 'ca-pub-4465026491979447' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: 'OldBird 博客', href: '/rss.xml' }],
  ],
  // 教程正文里的 http://localhost:8080 是示例地址，不是站内页面
  ignoreDeadLinks: 'localhostLinks',
  lastUpdated: true,
  markdown: {
    config: articleMetaPlugin,
  },
  sitemap: {
    hostname: 'https://oldbird.run',
    // 正文为空的占位页（SwiftUI API 索引、SwiftPM 文档占位等）标了 sitemap: false
    transformItems: (items) => {
      const excluded = collectSitemapExcluded()
      return items
        .filter((item) => {
          const pathname = new URL(item.url, 'https://oldbird.run').pathname
          return !excluded.has(pathname)
        })
        .map((item) => {
          const pathname = new URL(item.url, 'https://oldbird.run').pathname
          const fileTime = contentModified(urlToRepoFile(pathname))
          if (fileTime)
            item.lastmod = fileTime
          return item
        })
    },
  },
  /**
   * SEO 头部注入（构建时逐页执行）：
   * 1. OG / Twitter 卡片 —— 社交分享摘要，VitePress 1.x 不自动生成
   * 2. canonical —— 明确规范地址，避免尾斜杠变体重复收录
   * 3. sitemap: false 的占位页补 noindex —— 不进 sitemap 之外也拒绝被抓取收录
   * 4. 博客文章注入 Article JSON-LD 结构化数据
   */
  transformPageData(pageData) {
    const url = `${SITE_HOST}${mdPathToUrl(pageData.relativePath)}`
    const isArticle = pageData.relativePath.startsWith('article/')
    const fm = pageData.frontmatter

    // 修改时间：frontmatter 的 updateTime 优先，其次非批量提交的 git 时间，再退创建时间。
    // 「这份资料多久没更新」是引擎判断能不能引用的主要信号之一，
    // 而 git 时间会被批量迁移污染，所以手写的那份更可信。
    const modified = contentModified(`docs/${pageData.relativePath}`)

    fm.head ??= []
    fm.head.push(
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:site_name', content: 'OldBird' }],
      ['meta', { property: 'og:type', content: isArticle ? 'article' : 'website' }],
      ['meta', { property: 'og:title', content: pageData.title }],
      ['meta', { property: 'og:description', content: pageData.description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:image', content: `${SITE_HOST}/logo.png` }],
      ['meta', { name: 'twitter:card', content: 'summary' }],
    )

    if (fm.sitemap === 'false' || fm.sitemap === false)
      fm.head.push(['meta', { name: 'robots', content: 'noindex, nofollow' }])

    if (isArticle) {
      const raw = fm.date || fm.createTime
      const published = raw ? new Date(raw).toISOString() : undefined
      fm.head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: pageData.title,
          ...(pageData.description ? { description: pageData.description } : {}),
          ...(published ? { datePublished: published } : {}),
          ...(modified ? { dateModified: modified } : {}),
          author: AUTHOR_ENTITY,
          mainEntityOfPage: url,
          image: `${SITE_HOST}/logo.png`,
        }),
      ])
    }

    const rel = pageData.relativePath
    const isEmptyPlaceholder = fm.sitemap === 'false' || fm.sitemap === false
    const isToolPage = /^ai-toolbox\/[^/]+\/[^/]+\/index\.md$/.test(rel)

    /**
     * 非文章的内容页补一层 TechArticle / Article。
     * 之前只有 /article/ 有 JSON-LD，笔记和工具评测页对引擎来说是没有类型的裸 HTML。
     * 首页与 sitemap:false 的占位页跳过——后者本来就不该被收录。
     */
    if (!isArticle && rel.endsWith('index.md') && rel !== 'index.md' && rel !== 'ai-toolbox/index.md' && !isEmptyPlaceholder) {
      const raw = fm.date || fm.createTime
      const published = raw ? new Date(raw).toISOString() : undefined
      const repo = isToolPage ? toolRepoOf(rel) : undefined
      fm.head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': isToolPage ? 'TechArticle' : 'Article',
          headline: pageData.title,
          ...(pageData.description ? { description: pageData.description } : {}),
          ...(published ? { datePublished: published } : {}),
          ...(modified ? { dateModified: modified } : {}),
          inLanguage: 'zh-CN',
          ...(isToolPage ? { articleSection: TOOLBOX_CATEGORY[rel.split('/')[1]] ?? 'AI 工具' } : {}),
          ...(repo
            ? {
                about: {
                  '@type': 'SoftwareSourceCode',
                  name: repo.name,
                  url: repo.url,
                  codeRepository: repo.url,
                },
              }
            : {}),
          author: AUTHOR_ENTITY,
          publisher: {
            '@type': 'Organization',
            name: 'OldBird',
            logo: { '@type': 'ImageObject', url: `${SITE_HOST}/logo.png` },
          },
          isPartOf: WEBSITE_ENTITY,
          mainEntityOfPage: url,
          image: `${SITE_HOST}/logo.png`,
        }),
      ])
    }

    /** AI 工具箱首页：CollectionPage + ItemList，把整份清单一次性交给引擎 */
    if (rel === 'ai-toolbox/index.md') {
      const tools = collectToolEntries()
      fm.head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: pageData.title,
          ...(pageData.description ? { description: pageData.description } : {}),
          url,
          inLanguage: 'zh-CN',
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: tools.length,
            itemListElement: tools.map((tool, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: tool.title,
              description: tool.description,
              url: `${SITE_HOST}${tool.url}`,
            })),
          },
        }),
      ])
    }

    /** 面包屑：首页 → 板块 → 分类 → 本页；让引擎看到层级，而不是一堆平铺的 URL */
    const crumbs = breadcrumbOf(rel)
    if (crumbs && !isEmptyPlaceholder) {
      fm.head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs,
        }),
      ])
    }
  },
  vite: {
    build: {
      /**
       * 默认 500KB 的告警在这个站点上恒为真且没有行动价值：
       * 唯一超过它的是本地搜索索引（assets/chunks/@localSearchIndexroot.*.js，
       * 2.8MB 未压缩，而它是 VPLocalSearchBox 的异步依赖——
       * 只有用户真的点开搜索框才会下载，不参与首屏。
       * 框架与主题 chunk 都在 120KB 上下，阈值放到 3MB 仍拦得住真正的大块回归。
       */
      chunkSizeWarningLimit: 3072,
    },
  },

/**
 * 旧站 807 条 URL 重定向：构建后为每个来源路径生成一个静态跳转页。
 * VitePress 没有内置 redirect 插件，用 meta refresh + noindex 实现，
 * noindex 可避免跳转页与目标页产生重复收录。
 */
buildEnd(siteConfig) {
  const redirectsFile = path.join(DOCS_DIR, '.vitepress/redirects.json')
  if (!fs.existsSync(redirectsFile))
    return
  const redirects: Record<string, string> = JSON.parse(fs.readFileSync(redirectsFile, 'utf8'))
  let written = 0
  const dropped: string[] = []
  const conflicts: string[] = []
  const dirs = new Set<string>()
  for (const [from, to] of Object.entries(redirects)) {
    const clean = from.replace(/^\/+|\/+$/g, '')
    if (!clean)
      continue
    /**
     * 来源带扩展名时要写成「同名文件」，不能建成 `foo.html/` 目录。
     * 旧站（VuePress）的 URL 全是 `/swift/vapor/t10-docker-k8s-8.html` 这种形态，
     * 按目录写出去会得到 `/…html/index.html`，正主 `/…html` 依旧 404。
     */
    const asFile = /\.[a-z0-9]+$/i.test(clean)
    // 来源路径如果本身就是一个真实页面，写跳转页会把页面覆盖掉，且构建不报错。
    // 只对「按目录写」的来源成立：`/x.html` 写成同名文件，和 `/x/` 目录井水不犯河水，
    // 而 `/x.html` 恰恰是 `/x/` 这页在旧站上的地址——拦下来就等于把旧地址判了 404。
    const pageDir = asFile ? clean.replace(/\.[a-z0-9]+$/i, '') : clean
    if (!asFile && fs.existsSync(path.join(DOCS_DIR, pageDir, 'index.md'))) {
      conflicts.push(clean)
      continue
    }
    if (!builtTargetExists(siteConfig.outDir, to)) {
      dropped.push(to)
      continue
    }
    dirs.add(clean)
    const dest = asFile
      ? path.join(siteConfig.outDir, clean)
      : path.join(siteConfig.outDir, clean, 'index.html')
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, redirectPage(to), 'utf8')
    written++
  }
  console.log(`[redirect] 生成 ${written} 条跳转（${dirs.size} 个路径）`)
  if (conflicts.length)
    console.warn(`[redirect] 跳过 ${conflicts.length} 条来源与真实页面冲突的映射：${conflicts.slice(0, 5).join('、')}`)
  if (dropped.length) {
    const unique = [...new Set(dropped)].sort()
    console.warn(
      `[redirect] 跳过 ${dropped.length} 条目标不存在的映射（${unique.length} 个落点）：${unique.slice(0, 5).join('、')}${unique.length > 5 ? ' 等' : ''}`,
    )
  }
  fs.writeFileSync(path.join(siteConfig.outDir, 'rss.xml'), buildRssXml(), 'utf8')
  console.log(`[rss] 生成 rss.xml`)
  fs.writeFileSync(path.join(siteConfig.outDir, 'llms.txt'), buildLlmsTxt(), 'utf8')
  console.log(`[llms] 生成 llms.txt`)
  fs.writeFileSync(path.join(siteConfig.outDir, 'llms-full.txt'), buildLlmsFullTxt(), 'utf8')
  console.log(`[llms] 生成 llms-full.txt`)
  const removed: string[] = []
  const removeMetadata = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const current = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        removeMetadata(current)
      } else if (entry.name === '.DS_Store') {
        fs.unlinkSync(current)
        removed.push(path.relative(siteConfig.outDir, current))
      }
    }
  }
  removeMetadata(siteConfig.outDir)
  if (removed.length)
    console.log(`[build] 清理 ${removed.length} 个 .DS_Store`)
},
  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'OldBird',
    nav: [
      { text: '首页', link: '/' },
      {
        text: '笔记',
        items: [
          { text: 'Swift', link: '/swift/' },
          { text: 'Flutter', link: '/flutter/' },
          { text: 'AI', link: '/ai/' },
          { text: '算法', link: '/algorithms/' },
          { text: '设计模式', link: '/design-patterns/' },
          { text: 'Python', link: '/python/' },
          { text: '工具', link: '/tools/' },
          { text: '鸿蒙', link: '/harmony/' },
          { text: '运维', link: '/ops/' },
          { text: 'Haskell', link: '/haskell/' },
          { text: 'Java', link: '/java/' },
          { text: 'Vue', link: '/vue/' },
        ],
      },
      { text: 'AI 工具', link: '/ai-toolbox/' },
      { text: '博客', link: '/blog/' },
      { text: '书单', link: '/book/' },
      { text: '作品', link: '/result/' },
      { text: '易经', link: '/yijing/' },
      { text: '针灸', link: '/acupuncture/' },
    ],
    sidebar: buildSidebar(DOCS_DIR),
    socialLinks: [
      { icon: 'github', link: 'https://github.com/oheroj' },
    ],
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    lastUpdated: { text: '最后更新于' },
    footer: {
      message: FOOTER_MESSAGE,
      copyright: 'Copyright © 2020-2026 OldBird',
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清除查询',
            backButtonTitle: '返回',
            noResultsText: '没有找到结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },
  },
})
