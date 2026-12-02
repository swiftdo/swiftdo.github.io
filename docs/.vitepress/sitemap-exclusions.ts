import { DOCS_DIR } from './build-helpers'
import { pageUrl } from './page-url'
import { listMarkdownFiles, readFrontmatter } from './frontmatter'

/** 正文为空的占位页用 sitemap: false 排除，并同步输出 noindex */
export function collectSitemapExcluded(): Set<string> {
  const excluded = new Set<string>()
  for (const full of listMarkdownFiles(DOCS_DIR)) {
    if (readFrontmatter(full).sitemap === false)
      excluded.add(pageUrl(full))
  }
  return excluded
}
