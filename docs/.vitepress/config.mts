import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vitepress'
import { buildLlmsFullTxt, buildLlmsTxt, buildRssXml } from './feeds'
import { contentModified, urlToRepoFile } from './content-modified'
import { generateRedirects } from './redirects'
import { assertStaticHtmlNotRouted } from './static-html'
import { collectSitemapExcluded } from './sitemap-exclusions'
import { transformPageData } from './seo'
import { buildSidebar } from './sidebar'

const DOCS_DIR = new URL('.', import.meta.url).pathname.replace(/\/$/, '')
assertStaticHtmlNotRouted()

const FOOTER_MESSAGE = `<a style="text-decoration:none; display: inline-block;" target="_blank" href="https://beian.miit.gov.cn/">赣ICP备2021010021号-1</a>
<a style="text-decoration:none; display: inline-block;" target="_blank" href="http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=36011102000528">
  <img style="width:12px; height:12px; margin-left:8px; margin-right:2px; display: inline-block;" src="https://img.alicdn.com/tfs/TB1..50QpXXXXX7XpXXXXXXXXXX-40-40.png" width="16" height="16" />
  赣公网安备 36011102000528号
</a>
`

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
  sitemap: {
    hostname: 'https://oldbird.run',
    transformItems: (items) => {
      const excluded = collectSitemapExcluded()
      return items.flatMap((item) => {
        const pathname = new URL(item.url, 'https://oldbird.run').pathname
        const fileTime = contentModified(urlToRepoFile(pathname))
        if (fileTime)
          item.lastmod = fileTime
        return excluded.has(pathname) ? [] : [item]
      })
    },
  },
  transformPageData,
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
 * 构建后补齐 VitePress 没有内置的旧站迁移产物：重定向、RSS 与 LLM 索引。
 */
buildEnd(siteConfig) {
  generateRedirects(siteConfig.outDir)
  fs.writeFileSync(path.join(siteConfig.outDir, 'rss.xml'), buildRssXml(), 'utf8')
  console.log(`[rss] 生成 rss.xml`)
  fs.writeFileSync(path.join(siteConfig.outDir, 'llms.txt'), buildLlmsTxt(), 'utf8')
  console.log(`[llms] 生成 llms.txt`)
  fs.writeFileSync(path.join(siteConfig.outDir, 'llms-full.txt'), buildLlmsFullTxt(), 'utf8')
  console.log(`[llms] 生成 llms-full.txt`)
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
