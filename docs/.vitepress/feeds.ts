import fs from 'node:fs'
import path from 'node:path'
import { DOCS_DIR, SITE_HOST, mdPathToUrl, xmlEscape } from './build-helpers'
import { TOOLBOX_CATEGORY, TOOLBOX_CATEGORY_ORDER } from './seo'
import { displayDate, sortKey } from './post-date'
import { listMarkdownFiles, readFrontmatter } from './frontmatter'

function markdownToPlainText(rel: string): string {
  return fs.readFileSync(path.join(DOCS_DIR, rel), 'utf8')
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/^>\s?/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function articleEntries() {
  return listMarkdownFiles(DOCS_DIR)
    .map(full => path.relative(DOCS_DIR, full).split(path.sep).join('/'))
    .filter(rel => rel.startsWith('article/') && rel.endsWith('/index.md'))
    .map(rel => ({ rel, url: mdPathToUrl(rel), fm: readFrontmatter(path.join(DOCS_DIR, rel)) }))
    .sort((a, b) => sortKey(b.fm).localeCompare(sortKey(a.fm)))
}

function toolEntries() {
  return listMarkdownFiles(DOCS_DIR)
    .map(full => path.relative(DOCS_DIR, full).split(path.sep).join('/'))
    .filter(rel => /^ai-toolbox\/[^/]+\/[^/]+\/index\.md$/.test(rel))
    .map((rel) => {
      const category = TOOLBOX_CATEGORY[rel.split('/')[1]] ?? rel.split('/')[1]
      return { rel, url: mdPathToUrl(rel), fm: readFrontmatter(path.join(DOCS_DIR, rel)), category }
    })
    .sort((a, b) => String(a.fm.title ?? a.rel).localeCompare(String(b.fm.title ?? b.rel), 'zh-CN', { numeric: true }))
}

export function buildLlmsTxt(): string {
  const rels = listMarkdownFiles(DOCS_DIR)
    .map(full => path.relative(DOCS_DIR, full).split(path.sep).join('/'))
    .filter(rel => rel.endsWith('index.md'))
  const sections = rels
    .filter(rel => /^[^/]+\/index\.md$/.test(rel) && !rel.startsWith('article/'))
    .map(rel => ({ url: mdPathToUrl(rel), fm: readFrontmatter(path.join(DOCS_DIR, rel)) }))
  const articles = articleEntries()
  const tools = toolEntries()
  const toolGroups = new Map<string, typeof tools>()
  for (const tool of tools) {
    toolGroups.set(tool.category, [...toolGroups.get(tool.category) ?? [], tool])
  }
  const categoryOrder = [
    ...TOOLBOX_CATEGORY_ORDER,
    ...[...toolGroups.keys()].filter(category => !TOOLBOX_CATEGORY_ORDER.includes(category)),
  ]
  const sectionLines = sections.map(({ url, fm }) => `- [${fm.title ?? url}](${SITE_HOST}${url}): ${fm.description ?? ''}`)
  const articleLines = articles.map(({ url, fm }) => {
    const date = displayDate(fm)
    return `- [${fm.title ?? url}](${SITE_HOST}${url})${date ? ` (${date})` : ''}: ${fm.description ?? ''}`
  })
  const toolLines = categoryOrder.map(category => [
    `### ${category}`,
    ...toolGroups.get(category)!.map(({ url, fm }) => `- [${fm.title ?? url}](${SITE_HOST}${url}): ${fm.description ?? ''}`),
  ].join('\n')).join('\n\n')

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

export function buildLlmsFullTxt(): string {
  const tools = toolEntries()
  const articles = articleEntries()
  const block = (title: string, url: string, description: string, body: string) =>
    `## ${title}\n\n${description ? `> ${description}\n\n` : ''}${body}\n\n---\n`
  const toolBlocks = tools.map(({ rel, url, fm }) => block(String(fm.title ?? url), url, String(fm.description ?? ''), markdownToPlainText(rel))).join('\n')
  const articleBlocks = articles.map(({ rel, url, fm }) => block(String(fm.title ?? url), url, String(fm.description ?? ''), markdownToPlainText(rel))).join('\n')

  return `# OldBird · 全文

> OldBird（oldbird.run）中文技术博客的完整文本，只含工具评测与博客文章两类有明确判断的内容。
> 站点索引见 ${SITE_HOST}/llms.txt，全部页面见 ${SITE_HOST}/sitemap.xml。
> 引用时请保留原文链接；内容以收录当日为准，工具状态可能已经变化。

# 一、AI 工具评测（${tools.length} 篇）

${toolBlocks}
# 二、博客文章（${articles.length} 篇）

${articleBlocks}`
}

export function buildRssXml(): string {
  const items = articleEntries().map(({ url, fm }) => {
    const pub = new Date(sortKey(fm).replace(' ', 'T'))
    return {
      title: String(fm.title ?? '未命名'),
      link: `${SITE_HOST}${url}`,
      description: String(fm.description ?? ''),
      pubDate: Number.isNaN(pub.getTime()) ? '' : pub.toUTCString(),
    }
  })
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
