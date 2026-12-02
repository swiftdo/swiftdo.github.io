import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { contentStamp } from './post-date'
import { DOCS_DIR } from './build-helpers'
import { listMarkdownFiles, readFrontmatter } from './frontmatter'

/**
 * 一个提交动了超过这么多文件，就按「全站批量改动」处理，不采信它的时间。
 * 批量提交刷新的是文件、不是内容，会把几百个页面落在同一秒；
 * 真实的内容提交都在 30 个以内，40 能干净切开两类。
 */
const BULK_COMMIT_FILES = 40

let gitLastmodCache: Map<string, string> | null = null
let updateTimeCache: Map<string, string> | null = null

function collectGitLastmod(): Map<string, string> {
  const map = new Map<string, string>()
  try {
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
      for (const file of files) {
        if (!map.has(file))
          map.set(file, time)
      }
    }
  }
  catch {
    // 非 git 环境拿不到历史，由 frontmatter 日期兜底
  }
  return map
}

function gitLastmod(): Map<string, string> {
  gitLastmodCache ??= collectGitLastmod()
  return gitLastmodCache
}

function collectUpdateTime(): Map<string, string> {
  updateTimeCache ??= (() => {
    const map = new Map<string, string>()
    for (const full of listMarkdownFiles(DOCS_DIR)) {
      const raw = readFrontmatter(full).updateTime
      if (!raw || typeof raw !== 'string')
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

function frontmatterCreated(repoRel: string): string | undefined {
  const full = path.resolve(DOCS_DIR, '..', repoRel)
  if (!fs.existsSync(full))
    return undefined
  const stamp = contentStamp(readFrontmatter(full))
  if (stamp.length !== 19)
    return undefined
  const time = new Date(stamp.replace(' ', 'T'))
  return Number.isNaN(time.getTime()) ? undefined : time.toISOString()
}

/** updateTime → 非批量提交 git 时间 → frontmatter 创建日期；取不到则不输出 lastmod */
export function contentModified(repoRel: string): string | undefined {
  return collectUpdateTime().get(repoRel)
    ?? gitLastmod().get(repoRel)
    ?? frontmatterCreated(repoRel)
}

export function urlToRepoFile(pathname: string): string {
  return `docs${pathname.replace(/\/$/, '')}/index.md`
}
