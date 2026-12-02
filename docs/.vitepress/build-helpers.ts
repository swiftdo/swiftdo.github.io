import { fileURLToPath } from 'node:url'

export const DOCS_DIR = fileURLToPath(new URL('..', import.meta.url))
export const SITE_HOST = 'https://oldbird.run'

/** markdown 路径 -> 页面 URL：`article/foo/index.md` -> `/article/foo/` */
export function mdPathToUrl(rel: string): string {
  return `/${rel.replace(/index\.md$/, '')}`
}

export function xmlEscape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
