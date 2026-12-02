import fs from 'node:fs'
import matter from 'gray-matter'

export interface Frontmatter {
  title?: string
  sitemap?: boolean
  updateTime?: string
  [key: string]: unknown
}

export function readFrontmatter(file: string): Frontmatter {
  return matter(fs.readFileSync(file, 'utf8'), {}).data as Frontmatter
}

/** 递归列出 docs 下所有 markdown 文件（相对路径用 / 分隔） */
export function listMarkdownFiles(docsDir: string): string[] {
  const files: string[] = []
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules')
        continue
      const full = `${dir}/${entry.name}`
      if (entry.isDirectory()) {
        walk(full)
        continue
      }
      if (entry.name.endsWith('.md'))
        files.push(full)
    }
  }
  walk(docsDir)
  return files
}
