# AGENTS.md - 开发指南

OldBird 个人技术博客（线上地址 https://oldbird.run）。
VitePress `1.6.4` + Vue 3，Yarn 4.6.0，Node ≥ 20.6。
纯静态站点，**没有单元测试**——验证手段是 `yarn dev` 本地预览和 `yarn build` 构建通过。

> 2026-10 从 VuePress 2 + theme-plume 迁移而来。旧配置目录 `docs/.vuepress/` 已删除，
> 若在历史提交里看到它，仅作参考，不要照搬。

## 常用命令

```bash
yarn                # 安装依赖
yarn dev            # 本地开发服务器
yarn build          # 生产构建
yarn preview        # 预览构建产物
./deploy.sh         # 部署：提交 → 构建 → 校验 → 推源码 → rsync → 探活
```

## 项目结构

```
swiftdo.github.io/
├── docs/
│   ├── .vitepress/
│   │   ├── config.mts        # 站点主配置（导航、搜索、sitemap、重定向）
│   │   ├── sidebar.ts        # 侧边栏生成器（扫描目录树）
│   │   ├── frontmatter.ts    # frontmatter 解析（只读开头 --- 块）
│   │   ├── redirects.json    # 旧 URL → 现 URL 映射（807 条）
│   │   └── theme/
│   │       ├── index.ts      # 主题入口：注册组件、挂载 AdSense
│   │       ├── custom.css    # 样式覆盖
│   │       └── components/   # ArticleMore、HomeShowcase、Portfolio、YiqiguaDocAddon、YiqiguaPromo
│   ├── .env                  # VITE_EXTRA_EXTENSIONS：让 .html 直链不被 SPA 路由拦截
│   ├── public/               # 静态资源，原样复制到站点根（图片、推广页、ads.txt）
│   ├── index.md              # 首页（layout: home）
│   ├── article/              # 博客文章，一篇一个目录
│   ├── blog/                 # 博客列表页 + posts.data.ts
│   ├── book/  result/        # 书单、作品集
│   └── {swift,flutter,ai,...}/   # 15 个笔记集合（见 sidebar.ts 的 COLLECTIONS）
├── deploy.sh
└── package.json
```

## URL 机制（最关键，改动前必读）

**URL 就是文件路径，没有中间层。** VitePress 的规则：

```
docs/index.md                -> /
docs/swift/index.md          -> /swift/
docs/swift/swiftui/alert/index.md -> /swift/swiftui/alert/
docs/swift/swiftui/alert.md  -> /swift/swiftui/alert.html   ← 别这么放
```

所以站内 388 个带尾斜杠的 URL（`/swift/swiftui/action-sheet/`）由**目录结构本身**保证，
不再有 `permalink` frontmatter、也没有 rewrites。改 URL 的唯一方式就是移动/重命名目录。

- **新增页面**：建目录 + `index.md`，目录名就是 URL 段。目录名全小写 kebab-case。
- **不要**把页面写成 `foo.md`，那会得到 `/foo.html`，与全站 URL 风格不一致。
- 不要开 `cleanUrls: true`，那会丢掉尾斜杠，等于让这 388 个已收录 URL 全部失效。
- 移动已有页面记得在 `redirects.json` 补旧链接；旧站是 `.html` 形态，`.html` 与斜杠版两条都要写。

## Frontmatter 规范

```yaml
---
title: 页面标题
description: 一句话摘要（≤120 字，用于 meta description 与搜索结果）
createTime: 2025/08/13 09:21:29           # 仅展示用，可省略
date: 2025-08-13                          # 博客文章用
updateTime: 2026-03-07                    # 内容真的改过时才写，见下
tags:                                     # 仅博客文章用
  - SwiftUI
sitemap: false                            # 正文为空的占位页用，从 sitemap 排除
---
```

- **没有 `permalink` 字段**，URL 由路径决定；写了也不会生效。
- `createTime` / `date` / `tags` / `updateTime` 不是 VitePress 内置字段，仅用于展示或数据加载，不会报错。
- `updateTime` 是「这篇内容最后一次真的改过」的日期。`config.mts` 的 `contentModified()` 按三级取 sitemap 的 `lastmod` 与 JSON-LD 的 `dateModified`：`updateTime` → **非批量提交**的 git 时间 → frontmatter 的 `date`（再退 `createTime`），三级都取不到就不写 lastmod。
  - 「批量提交」指单次改动 ≥ 40 个文件（`BULK_COMMIT_FILES`）。目录迁移、清理失效配置、统一版式刷新的是文件不是内容，采信它就会让几百个页面同秒更新——而「所有 URL 同一个 lastmod」正是 Google 判定 lastmod 不可信、进而整站忽略的模式（2026-10 那次 `refactor!: 文档结构即 URL` 改了 400 个文件，曾让 338 条 URL 共用同一秒）。
  - 兜底顺序是 `date` 优先于 `createTime`（见 `post-date.ts` 的 `contentStamp()`，和排序用的 `sortKey()` 刻意相反）：整站导入会把 `createTime` 刷成同一秒（2024-08-02 那批 162 条），`date` 才是逐页不同的发布日。
  - 只在大改正文（改结论、补内容、修错误）时写 `updateTime`，改错别字或调格式不要写。
- `sitemap: false` 由 `config.mts` 的 `collectSitemapExcluded()` 识别，从 sitemap.xml 中剔除，同时 `transformPageData` 会给这些页注入 `noindex, nofollow` 拒绝抓取。**目前只有 1 篇在用**（`draft/personal-agent`）；大量正文近乎为空的历史页面并未标记，仍在 sitemap 里。
- `transformPageData` 还会给每页注入 canonical、OG / Twitter 卡片，并给 `/article/` 下的文章注入 BlogPosting JSON-LD（datePublished 取 `date`，缺省用 `createTime`）。
- 正文里**不要用相对链接**（`./xxx.md`）。站内链接一律写绝对路径 `/swift/swiftui/alert/`。
- 构建有死链检查，站内链接写错会直接 fail；`http://localhost:*` 已加入白名单。

## 文件组织

- 一个页面一个目录：`docs/<段>/<段>/index.md`。同主题内容天然形成层级，层级即侧边栏分组。
- 分组目录可以没有 `index.md`（只用来收拢几篇笔记）；这类目录的显示名和顺序在 `sidebar.ts` 的 `GROUPS` 里声明。
- 文件名固定为 `index.md`，不再有用文件名排序的余地——**侧边栏顺序按 `title` 的自然排序**，需要强顺序就调整 `GROUPS` 或标题。
- 目录名 kebab-case，全小写。旧的 `t1-`、`2.基础` 这类前缀已随迁移去掉。

## 侧边栏与导航

**侧边栏是自动生成的，不要手写。** `sidebar.ts` 的 `buildSidebar()` 扫描 `docs/<集合>/`：

- 含 `index.md` 的目录 → 可点击的分组（文字取该页 `title`，链接为该目录 URL），其子目录继续递归。
- 不含 `index.md` 的目录 → 纯分组，文字取 `GROUPS` 里的声明，未声明则用目录名。
- 同级内页码按 `title` 自然排序（`localeCompare(..., { numeric: true })`）；纯分组按 `GROUPS` 数组顺序。

- 新增笔记集合：`sidebar.ts` 的 `COLLECTIONS` 加一项 → `config.mts` 的 `nav` 加入口。两步缺一不可。
- 顶部导航在 `config.mts` 的 `themeConfig.nav`，VitePress 只支持二级菜单（原三级菜单已扁平化）。
- 搜索用 VitePress 内置的 local provider，无需额外配置。

## 博客列表

`docs/article/<slug>/index.md` 是文章本体；`docs/blog/index.md` 通过 `posts.data.ts`
（`createContentLoader('article/*/index.md')`）在构建时收集全部文章。
URL 直接用 loader 给出的 `url`，不需要额外字段。

- 列表页没有 h2 级别的目录，frontmatter 里写了 `aside: false`，关掉右侧空栏正文才居中。
- **显示日期与排序时间是两件事**，都由 `docs/.vitepress/post-date.ts` 给出：
  - `displayDate(fm)` → `YYYY-MM-DD`，只用于显示；
  - `sortKey(fm)` → `YYYY-MM-DD HH:mm:ss`，**排序用**：优先 `createTime`（带时刻），
    没有才退回 `date` 并补 `00:00:00`。
  - 四处渲染共用这一份：`blog/posts.data.ts`（列表与首页最近）、`config.mts` 的
    llms 索引 / llms-full 文章块 / RSS `pubDate`。四处都按 `sortKey` **倒序**。
  - 为什么不能只按 `date` 排：`date` 只到天，同一天发的几篇全部并列，并列就退化成
    文件发现顺序 —— 站上表现为「顺序不对，不是按时间排的么」。`createTime` 才是真实时刻。
- `date` 在 frontmatter 里写 `2025-08-13` 会被 YAML 解析成 Date 对象，`String()` 之后是
  `Wed Aug 13 2025 ...`。`post-date.ts` 已经处理 Date 与 `2025/08/13 09:21:29` 两种写法，
  模板里直接用 `post.date`，不要再 `slice(0, 10)`。
- 文章页的日期与标签由 `theme/components/ArticleMeta.vue` 通过默认主题的 `doc-before`
  插槽渲染；正文末尾的「继续阅读」由 `theme/components/ArticleMore.vue` 通过 `doc-after`
  插槽渲染。两者都只作用于 `article/` 下的页面，不需要在每篇文章里手写。
- 提示词、模板这类散文型代码块较多的文章，在 frontmatter 加 `pageClass: article-prompts`，
  `custom.css` 会把该页代码块改成自动换行；普通源码页仍保持横向滚动。

## public 静态资源

`docs/public/` 下的文件构建时原样复制到站点根，`https://oldbird.run/xxx` 直接可访问
（`ads.txt`、`logo.png`、`yiqigua.html`、`imgs/` 等），与旧站行为一致。

`docs/.env` 里的 `VITE_EXTRA_EXTENSIONS=html,htm,apk` 是必需的：客户端路由默认只把
「已知静态资源扩展名」当文件，其余一律当站内页面去加载 md 模块，于是点 `/yiqigua.html`
会回退到 404 组件。声明后这些链接不再被拦截，交给浏览器整页加载。

## 自定义组件与主题

- 组件放 `docs/.vitepress/theme/components/`，在 `theme/index.ts` 用 `app.component()` 注册后即可在 markdown 里直接使用。
- `YiqiguaDocAddon` 是全局挂载（通过 `Layout` 的 `layout-bottom` 插槽），不是普通组件。
- 样式覆盖走 `theme/custom.css`（CSS 变量，含深浅色两套）。组件里的 `--vp-c-*` 变量与 VitePress 同名，可直接复用。
- `theme/index.ts` 还负责注入 AdSense 脚本（有防重复加载守卫），改动时别破坏这个逻辑。
- 需要整页加宽的页面用 frontmatter `pageClass`，再在 `custom.css` 里按该类覆盖
  `.content-container` 的 `max-width`（默认 640px，见下节的 `--ob-reading`）。

## 正文版式系统（custom.css）

`theme/custom.css` 开头是一组令牌，正文页、列表页、首页共用：

| 令牌 | 值 | 用途 |
|---|---|---|
| `--ob-reading` | `40rem` | 正文行宽（约 40 个汉字换行） |
| `--ob-gutter` | `3rem` | 正文两侧留白，也是正文与目录的间距 |
| `--ob-toc` | `14rem` | 右侧目录栏宽 |
| `--ob-block` / `--ob-block-loose` | `1.25rem` / `1.75rem` | 段落之间 / 代码块表格之间 |
| `--ob-head` / `--ob-subhead` | `3.5rem` / `2.25rem` | h2、h3 上边距 |
| `--ob-text-*` | 13 / 16 / 19 / 24px | 小字 / 正文 / h3 / h2 |

版心是固定三段式：正文 640 + 间隔 48 + 目录 224 = 960 居中。1280 以上目录才出现，
960 以下只剩正文。

改之前先知道这三个坑：

1. **组件样式是 scoped 的。** 编译后带 `[data-v-*]`，权重等于多一个类，
   `body .VPDoc .content`（0,2,1）打不过 `.VPDoc:not(.has-sidebar) .content[data-v-*]`（0,4,1）。
   版心宽度这类只能 `!important`，或者用 `.VPDoc.VPDoc` 双类名提权。`.vp-doc h2` 是
   全局样式，正常权重即可覆盖。
2. **正文外面还有一层无类名的 `<div>`。** 实际结构是 `.vp-doc > div > 内容`，
   所以首元素规则要写 `.vp-doc > div:first-child > :first-child`，
   只写 `.vp-doc > :first-child` 是打不中的。
3. **`.content` 这个类名被目录复用。** 改正文栏宽必须写 `.container > .content`，
   否则右侧目录的 `.content` 也会被改宽，目录文字会被截成省略号。

排版上的约定：

- h2 不用 VitePress 那条贯穿栏宽的 `border-top`，改成标题上方 36px 的短线（`h2::before`），
  章节分界靠 56px 留白 + 短线，不靠横线铺满。
- 没有 h1 的页面分两种情况，别混为一谈：
  - **15 个集合首页是刻意不带 h1 的**：首元素是 `<p>` 的按导语处理（字号提一档、颜色降一档）；
    首元素是 `<h2>` 的直接按标题尺寸渲染，后面的 h2 才是章节。
  - **另有约 260 篇旧笔记页没有可见 h1**，是主题迁移的遗留：theme-plume 会把 frontmatter 的
    `title` 自动渲染成页面标题，VitePress 不会。`/article/` 下的文章必须保留可见 h1；
    其余页面既没有 h1 也没有回填。

## 重定向

`config.mts` 的 `buildEnd` 钩子在构建后读取 `redirects.json`，为每个来源路径生成
一个静态跳转页（meta refresh + `noindex`），共 807 条、455 个唯一路径。

- 格式：`{ "/old-path": "/new-path/", "/old-path/": "/new-path/" }`，**每条要写带尾斜杠和不带尾斜杠两个 key**。
- **来源带扩展名（`.html`）时写成同名文件，不是目录**：旧 VuePress 站的 URL 全是 `/x/y.html`，按目录写出去会得到 `/x/y.html/index.html`，正主依旧 404。这条规则由 `buildEnd` 里的 `asFile` 判断处理，补映射时不用手动区分。
- 同理，「来源与真实页面冲突」只对目录形态生效：`/x.html` 与 `/x/` 本就能共存，而 `/x.html` 往往正是 `/x/` 这页在旧站上的地址，拦下来等于把旧地址判了 404。
- 生成的跳转页带 `noindex, nofollow` 且不进 sitemap，不会产生重复收录。
- 新增重定向直接改 `redirects.json`，不需要动代码。
- 同一个 `buildEnd` 还会生成 `rss.xml`（博客文章的 RSS 2.0 feed，按发布日期倒序）、`llms.txt`（给 AI 引擎的站点导读：顶层板块 + AI 工具评测按分类列到文章级 + 博客文章）和 `llms-full.txt`（只收工具评测与博客文章的全文）；sitemap 的 lastmod 由 `transformItems` 用 `contentModified()` 的三级时间覆盖（浅克隆拿不到历史时退到 frontmatter 日期）。
- 跳转目标不存在的映射会被跳过并打一行 warn（`redirects.json` 是旧站历史，其中约 41 个落点在迁移时没有跟过来），不要为了「条数好看」把它们补回去。
- 注意：config.mts 里的块注释不要出现 `*/` 字样（如 `article/*/index.md`），会把注释提前闭合导致构建失败。

## TypeScript 约定

- ESM（`"type": "module"`），`import { X } from 'package'`，`export default`。
- 相对导入不要写 `.mts` 后缀（esbuild 不识别），扩展名保持 `.ts`。
- 导入顺序：Node 内置 → npm 包 → 本地文件。

## 部署

`./deploy.sh` 一条龙：提交源码 → 构建 → 产物校验 → 推送 → rsync 到自建服务器（**不是 GitHub Pages**）→ 线上探活。

**提交必须在构建之前。** sitemap 的 `lastmod` 取自 git 提交时间，先构建后提交的话，本次新增的文章在构建时还没入库，`git log` 里查不到，恰好是最需要被重抓的页面反而没有时间戳（现在有 frontmatter 兜底，但会丢掉时刻精度）。

推送放在构建之后，是为了保证线上产物一定对应某个已推送的提交；任一步失败都会中止，不会留下「站点已更新、代码没推」的状态。构建失败时会留下一个本地未推送的提交，修好重跑即可。

常用参数与环境变量：

```bash
./deploy.sh --dry-run      # 构建 + 预览 rsync 会做什么（不上传、不提交）
./deploy.sh --no-git       # 只部署
./deploy.sh --skip-build   # 复用已有 dist
./deploy.sh -m "说明"      # 自定义提交信息（默认 update）
RSYNC_DELETE=0 ./deploy.sh # 保留服务端多余文件
```

- 产物目录是 `docs/.vitepress/dist`（迁移前是 `docs/.vuepress/dist`）。
- **产物校验**：dist 缺 `index.html`、文件数 < 200、或 `sitemap.xml` 缺失 / URL 少于 100 条，都会直接中止。空产物 + `--delete-after` 会清空线上目录，这道闸不能去。
- `sitemap.xml` 每次构建都会重新生成（VitePress 用流式写入，进程退出才落盘，所以 `buildEnd` 里读不到它）。
- `.user.ini`、`.well-known/***`、`.htaccess`、`*.log` 在排除列表里，**不会被删除**，可安全放置面板或证书验证文件。
- 服务器地址、端口、目标目录可用 `DEPLOY_SERVER` / `DEPLOY_PORT` / `DEPLOY_DIR` 覆盖；`VERIFY_URL` 设空字符串可跳过探活。
- 探活做核心静态文件抽样，不检查全部产物：首页、robots / sitemap / RSS / 404、
  一篇文章页面和一个 hash JS 资产。并行 HEAD 请求确认终态为 200；
  任何 404 / 5xx 都会让部署硬失败。目录 URL 的尾斜杠 301 是预期行为，
  探活跟随重定向并校验最终状态。
- 构建前会清理 `docs/.vitepress/cache` 和 `config.mts.timestamp-*.mjs`，
  避免陈旧配置缓存让产物引用服务器上不存在的旧 hash 资产。
- 构建日志落在 `.deploy-build.log`（已 gitignore），失败时直接看这个文件。

## 排错速查

| 症状 | 处理 |
|---|---|
| 页面 404 | 检查是不是写成了 `foo.md`（得到 `/foo.html`）；要 `/foo/` 就得是 `foo/index.md` |
| 构建报 dead link | 站内链接必须写绝对路径且带尾斜杠，不要用相对链接 |
| 页面没有侧边栏 | 该顶层目录是否在 `sidebar.ts` 的 `COLLECTIONS` 里 |
| 侧边栏分组名变成英文 slug | 该目录没有 `index.md`，需要在 `sidebar.ts` 的 `GROUPS` 补显示名 |
| 侧边栏顺序不对 | 排序看 `title`，纯分组看 `GROUPS` 数组顺序 |
| 旧文章链接 404 | 在 `redirects.json` 补映射（带/不带尾斜杠两条） |
| 改了 `custom.css` 不生效 | 目标元素的样式多半是 scoped（带 `[data-v-*]`），需要双类名或 `!important` 提权 |
| 正文栏宽改了没反应 | 选择器要写 `.container > .content`；`.content` 被右侧目录复用，写宽了目录会被截断 |
| 点 `public/` 里的 `.html` 显示"页面不存在" | `docs/.env` 的 `VITE_EXTRA_EXTENSIONS` 是否还在、是否包含 `html` |
| 代码块高亮报错 | Shiki 不认识该语言，改成 `text` 或确认是内置语言 |
| 缓存导致内容不更新 | 删 `docs/.vitepress/cache` 后重新构建（`deploy.sh` 构建前会自动清理） |
| 部署探活报 404 | 查看失败抽样属于页面路由、public 文件还是 hash 资产；确认构建前缓存已清理 |
