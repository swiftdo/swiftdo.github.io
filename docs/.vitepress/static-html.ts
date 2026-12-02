import fs from 'node:fs'
import path from 'node:path'
import { DOCS_DIR } from './build-helpers'

/** public/*.html 需要被浏览器整页加载；构建入口检查可避免静默 404 */
export function assertStaticHtmlNotRouted(): void {
  const envFile = path.join(DOCS_DIR, '.env')
  const text = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : ''
  const fromFile = /^VITE_EXTRA_EXTENSIONS=(.*)$/m.exec(text)?.[1] ?? ''
  const value = (process.env.VITE_EXTRA_EXTENSIONS || fromFile).replace(/['"]/g, '')
  const extensions = value.split(',').map(ext => ext.trim()).filter(Boolean)
  if (!extensions.includes('html')) {
    throw new Error(
      `缺少 VITE_EXTRA_EXTENSIONS=html：public/ 下的静态 .html（如 yiqigua.html）会被客户端路由拦成 404。请检查 ${envFile}`,
    )
  }
}
