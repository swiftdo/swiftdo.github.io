import fs from 'node:fs'
import path from 'node:path'
import { contentModified } from './content-modified'
import { DOCS_DIR, SITE_HOST, mdPathToUrl } from './build-helpers'
import { listMarkdownFiles, readFrontmatter } from './frontmatter'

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

export const TOOLBOX_CATEGORY: Record<string, string> = {
  skill: 'Skills',
  mcp: 'MCP',
  agent: 'Agents',
  cli: 'CLI',
  app: '应用',
  dsh: 'DSH',
}

export const TOOLBOX_CATEGORY_ORDER = Object.values(TOOLBOX_CATEGORY)

const SECTION_LABEL: Record<string, string> = {
  article: '博客文章',
}

interface ToolEntry {
  url: string
  rel: string
  title: string
  description: string
  category: string
}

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
        title: String(fm.title ?? rel),
        description: String(fm.description ?? ''),
        category: TOOLBOX_CATEGORY[category] ?? category,
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title, 'zh-CN', { numeric: true }))
}

function toolRepoOf(rel: string): { name: string, url: string } | undefined {
  try {
    const text = fs.readFileSync(path.join(DOCS_DIR, rel), 'utf8')
    const match = /\|\s*仓库\s*\|\s*\[([^\]]+)\]\(([^)]+)\)/.exec(text)
    return match ? { name: match[1].trim(), url: match[2].trim() } : undefined
  }
  catch {
    return undefined
  }
}

function breadcrumbOf(rel: string): Array<Record<string, unknown>> | undefined {
  const segments = rel.replace(/\/index\.md$/, '').split('/').filter(Boolean)
  if (segments.length < 2)
    return undefined
  const items: Array<Record<string, unknown>> = [
    { '@type': 'ListItem', position: 1, name: 'OldBird', item: `${SITE_HOST}/` },
  ]
  let prefix = ''
  segments.forEach((segment, index) => {
    prefix += `${segment}/`
    const indexFile = path.join(DOCS_DIR, prefix, 'index.md')
    const exists = fs.existsSync(indexFile)
    const name = exists
      ? readFrontmatter(indexFile).title ?? segment
      : TOOLBOX_CATEGORY[segment] ?? SECTION_LABEL[segment] ?? segment
    const isLeaf = index === segments.length - 1
    items.push({
      '@type': 'ListItem',
      position: index + 2,
      name,
      ...(isLeaf || !exists ? {} : { item: `${SITE_HOST}/${prefix}` }),
    })
  })
  return items
}

function structuredData(type: string, data: Record<string, unknown>): [string, Record<string, string>, string] {
  return ['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@type': type, ...data })]
}

/** canonical、社交卡片、noindex 与 JSON-LD；这些是 VitePress 1.x 不自动生成的 SEO 层 */
export function transformPageData(pageData: any): void {
  const url = `${SITE_HOST}${mdPathToUrl(pageData.relativePath)}`
  const { relativePath: rel, frontmatter: fm } = pageData
  const isArticle = rel.startsWith('article/')
  const modified = contentModified(`docs/${rel}`)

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

  const excluded = fm.sitemap === false || fm.sitemap === 'false'
  if (excluded)
    fm.head.push(['meta', { name: 'robots', content: 'noindex, nofollow' }])

  if (isArticle) {
    const published = fm.date || fm.createTime
    fm.head.push(structuredData('BlogPosting', {
      headline: pageData.title,
      ...(pageData.description ? { description: pageData.description } : {}),
      ...(published ? { datePublished: new Date(published).toISOString() } : {}),
      ...(modified ? { dateModified: modified } : {}),
      author: AUTHOR_ENTITY,
      mainEntityOfPage: url,
      image: `${SITE_HOST}/logo.png`,
    }))
  }

  const isToolPage = /^ai-toolbox\/[^/]+\/[^/]+\/index\.md$/.test(rel)
  if (!isArticle && rel.endsWith('index.md') && !['index.md', 'ai-toolbox/index.md'].includes(rel) && !excluded) {
    const published = fm.date || fm.createTime
    const repo = isToolPage ? toolRepoOf(rel) : undefined
    fm.head.push(structuredData(isToolPage ? 'TechArticle' : 'Article', {
      headline: pageData.title,
      ...(pageData.description ? { description: pageData.description } : {}),
      ...(published ? { datePublished: new Date(published).toISOString() } : {}),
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
    }))
  }

  if (rel === 'ai-toolbox/index.md') {
    const tools = collectToolEntries()
    fm.head.push(structuredData('CollectionPage', {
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
    }))
  }

  if (!excluded) {
    const crumbs = breadcrumbOf(rel)
    if (crumbs)
      fm.head.push(structuredData('BreadcrumbList', { itemListElement: crumbs }))
  }
}
