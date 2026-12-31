---
title: "Impeccable 4.13.23：Loop 监听重试，截图上限提到 1 MB"
description: "12 月 31 日发布的 impeccable 包 4.13.23 位于 beta 标签，更新日志列出三项改动：loop listen 重试与单监听器、单张 critique 截图上限提到 1 MB、Windows 启动器与分享同步。"
createTime: 2026/12/31 14:14:12
date: 2026-12-31
tags:
  - Impeccable
  - 设计工具
  - CLI
---

# Impeccable 4.13.23：Loop 监听重试，截图上限提到 1 MB

Impeccable 是给编码代理用的开源设计技能包与命令行工具，含 24 个设计命令和一个规则检测器。12 月 31 日，它的 npm 包 4.13.23 发布在 beta 标签上，官方更新日志列出三项改动，涉及 Loop 监听器、评审截图上限和分享同步。

## 这次放进 Beta 通道

npm 注册表在北京时间 12 月 31 日 13:56 记录到 impeccable 4.13.23，dist-tags 中 beta 指向它，latest 仍是 12 月 28 日的 4.13.22。GitHub Releases Atom 里，CLI 4.13.23 与 Skill 4.13.23 两条的时间是 12 月 31 日 05:54 UTC，正文指向官方更新日志的对应条目。

官方更新日志的 4.13.23 条目日期写的是 12 月 28 日，比 npm 与 Releases 的时间早三天。日志另列了一条引擎发布，版本为 0.1.58。4.13.23 的包依赖的正是这个引擎，上一版 4.13.22 依赖 0.1.57。

[![官方文档中的 Loop 卡片截图](/imgs/horizon-2026-12-31-impeccable-41323-loop-card.webp)](/imgs/horizon-2026-12-31-impeccable-41323-loop-card.webp)

*图 1　官方文档的 Loop 卡片示例：代理询问空状态该显示什么，下方给出三个选项。图片出自 impeccable 官方文档《Answer your first card》。*

## 三项改动

- loop listen 的等待与去重。官方说明，impeccable loop listen 在连接被拒时按服务器返回的 Retry-After 等待，连续被拒时采用指数退避加抖动。同一登录、同一台机器上只保留一个监听器（#2373）。
- 单张 critique 截图上限。官方说明，在保存截图时重编码或裁剪之前，单帧上限从 300,000 字节提高到 1,000,000 字节，长页面靠下的标注发现可保留在截图内（#2374）。
- Windows 启动器与分享同步。Windows 批处理启动器改为按纯文本读取下载服务器的回复（#2380）。分享同步会补记同一修订的 Settings 回复里提到、本机从未记录过的类型，已拒绝和暂缓的类型保持关闭（#2387）。

[![4.13.23 的三组改动](/imgs/horizon-2026-12-31-impeccable-41323-fig2-changes.svg)](/imgs/horizon-2026-12-31-impeccable-41323-fig2-changes.svg)

*图 2　官方更新日志列出的三组改动与对应的 issue 编号。*

## 安装命令与版本通道

官方文档写明，安装前需要一个编码代理、一个项目目录和 Node.js 18.19 或更高版本。在项目目录运行安装命令，再按提示选择代理，最后在代理对话里初始化一次。

```bash
npx impeccable install
```

在 Claude Code 等代理里调用 `/impeccable init`，Codex 里则写作 `$impeccable init`。发布说明给出的 beta 通道更新命令是：

```bash
npx impeccable@beta update \
  --channel beta
```

按 npm 注册表，4.13.23 的压缩包地址是 `https://registry.npmjs.org/impeccable/-/impeccable-4.13.23.tgz`，解压后可以直接看到里面的文件。

[![impeccable 4.13.23 的包内容与引擎查找顺序](/imgs/horizon-2026-12-31-impeccable-41323-fig1-package.svg)](/imgs/horizon-2026-12-31-impeccable-41323-fig1-package.svg)

*图 3　4.13.23 只带启动器与校验清单，引擎按四个位置依次查找。数据来自 npm 元数据与包内 cli/bin/cli.js。*

## 包里有什么

npm 注册表显示，4.13.23 的包解压后是 61,217 字节、7 个文件，与 4.13.22 同样大小。包内只有命令行启动器、许可证、校验清单和说明文档，没有引擎二进制。许可证是 Apache-2.0，main 分支上另有同名 LICENSE 文件。

启动器 cli/bin/cli.js 负责找到对应平台的引擎并把参数原样转交。查询版本号由启动器自己回答，输出包版本与引擎版本；其他命令才会启动引擎。

引擎的查找顺序写在启动器源码里：先看环境变量 IMPECCABLE_BIN 指向的可执行文件，再看可选依赖里的平台包，然后是用户目录 ~/.impeccable/bin 下的 0.1.58 缓存，最后才去 GitHub Releases 下载。引擎 0.1.58 提供五个平台的二进制，Windows 只有 x64；官方发布页列出的文件体积从 24.2 MB 到 29.7 MB。

缓存中的引擎要能对上包内校验清单里的摘要才会运行；下载回来的文件摘要不符会直接报错，不会写入缓存。

## 官方写明的要求与限制

Node.js 只用来运行命令行启动器，引擎是自包含的二进制，装进代理的技能直接调用它。检测 URL 需要本机装有 Chrome、Chromium 或 Edge，可以用 IMPECCABLE_BROWSER 指定浏览器。处在检查 TLS 的代理后面时，下载会同时信任系统证书库和内置的 Mozilla 根证书，也可用 SSL_CERT_FILE 或 SSL_CERT_DIR 另指证书包。

Loop 在 4.13.23 里仍属于 Pro 与 Team 计划。官方文档写明，Loop 的入口有两个：Mac 上的应用，以及任意浏览器打开的应用网页；Windows 或 Linux 只说明用 `--mcp-only` 连接后在浏览器里回答。卡片上的问题只能由人在应用或网页里回答，代理令牌只能发帖、读和回复，不能作答。在 Mac 上，人一回答，Loop 会立刻唤醒等待的代理；同一个应用里跑了多个代理时，Loop 会申请一次 macOS 的辅助功能权限，用来分辨窗口。

新的等待逻辑只处理连接被拒的情况，更新日志给出的单次等待上限是 5 分钟，同一登录在同一机器上只允许一个监听器。官方故障排查页把收不到卡片、Loop 没有唤醒代理单列为一节，并给出 Mac 上查看状态和重新连接的命令。

npm 包自带的 CLI 说明写明，检测器共有 63 条确定性规则，例如渐变文字、嵌套卡片这类样式问题。设计钩子文档列出 11 种内置文件类型，包括 HTML、CSS、Vue、Svelte 与 Astro 等；纯 JS 和 TS 文件只在发现设计问题时才会提示。

## 参考

- [Impeccable 更新日志](https://impeccable.style/changelog/#v4.13.23)
- [Impeccable CLI 4.13.23 发布页](https://github.com/pbakaus/impeccable/releases/tag/cli-v4.13.23)
- [Impeccable Skill 4.13.23 发布页](https://github.com/pbakaus/impeccable/releases/tag/skill-v4.13.23)
- [impeccable engine 0.1.58 发布页](https://github.com/pbakaus/impeccable/releases/tag/engine-v0.1.58)
- [官方文档：Install & first steps](https://impeccable.style/tutorials/getting-started)
- [官方文档：Answer your first card](https://app.impeccable.style/docs/first-card)
- [官方文档：Automatic design checks](https://impeccable.style/docs/hooks#setup-and-troubleshooting-details)
- [官方文档：When something's stuck](https://impeccable.style/docs/when-something-is-stuck)
- [npm registry：impeccable](https://registry.npmjs.org/impeccable)
