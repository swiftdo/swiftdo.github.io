import fs from 'node:fs'
import path from 'node:path'
import { DOCS_DIR } from './build-helpers'

function redirectPage(target: string): string {
  if (!/^\/[^"'<>\\]*$/.test(target) || target.includes('..'))
    throw new Error(`Invalid redirect target: ${target}`)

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

function builtTargetExists(outDir: string, target: string): boolean {
  const clean = target.split('#')[0].split('?')[0].replace(/^\/+|\/+$/g, '')
  if (!clean)
    return fs.existsSync(path.join(outDir, 'index.html'))
  return fs.existsSync(path.join(outDir, clean, 'index.html'))
    || fs.existsSync(path.join(outDir, clean))
}

/** 为旧站 .html 和目录形态 URL 生成静态跳转页；VitePress 1.x 没有内置 redirects */
export function generateRedirects(outDir: string): void {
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
    const asFile = /\.[a-z0-9]+$/i.test(clean)
    const pageDir = asFile ? clean.replace(/\.[a-z0-9]+$/i, '') : clean
    if (!asFile && fs.existsSync(path.join(DOCS_DIR, pageDir, 'index.md'))) {
      conflicts.push(clean)
      continue
    }
    if (!builtTargetExists(outDir, to)) {
      dropped.push(to)
      continue
    }
    dirs.add(clean)
    const destination = asFile
      ? path.join(outDir, clean)
      : path.join(outDir, clean, 'index.html')
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.writeFileSync(destination, redirectPage(to), 'utf8')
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
}
