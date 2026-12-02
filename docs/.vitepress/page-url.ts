import path from 'node:path'
import { DOCS_DIR } from './build-helpers'

/** 文件路径 -> 页面 URL：`swift/swiftui/alert/index.md` -> `/swift/swiftui/alert/` */
export function pageUrl(full: string): string {
  const rel = path.relative(DOCS_DIR, full).split(path.sep).join('/')
  return `/${rel.replace(/(^|\/)index\.md$/, '$1')}`
}
