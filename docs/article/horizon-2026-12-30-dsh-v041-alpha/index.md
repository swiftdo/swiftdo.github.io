---
title: "DeepSeek Harness 0.4.1-alpha.1：会话模式并为一种"
description: "DeepSeek Harness 于 12 月 29 日发布预发布版 dsh-v0.4.1-alpha.1，会话模式由五种简化为智能体模式，发布说明列出 25 条变更，其中 9 条要求按升级指南迁移。附 Node 版本要求与启动命令。"
createTime: 2026/12/30 22:01:22
date: 2026-12-30
tags:
  - DeepSeek
  - DeepSeek Harness
  - 开源
---

# DeepSeek Harness 0.4.1-alpha.1：会话模式并为一种

DeepSeek Harness（`dsh`）是 DeepSeek 开源的智能体框架。官方仓库 12 月 29 日发布预发布版 dsh-v0.4.1-alpha.1，会话模式从五种简化为智能体模式，发布说明分四组共列出 25 条变更。同日稍早发布的 dsh-v0.4.0-rc.2 只修了 2 处。

## 这次版本改了什么

GitHub Releases 页面把 dsh-v0.4.1-alpha.1 标为 Pre-release，对应标签的 package.json 版本号为 0.4.1-alpha.1。发布说明分中文与英文两段，中文段有新增功能 2 条、体验优化 5 条、问题修复 9 条、其他变更 9 条。

[![dsh-v0.4.1-alpha.1 发布说明四个分组的条目数](/imgs/horizon-2026-12-30-dsh-v041-alpha-fig1-sections.svg)](/imgs/horizon-2026-12-30-dsh-v041-alpha-fig1-sections.svg)

*图 1　DeepSeek Harness 官方发布说明中文段的四个分组，共 25 条，计数按发布页逐条统计。*

新增功能有两条。其一，自动权限审查模式升级，官方表述为提升判断准确性并降低对用户的打扰。其二，五种会话模式简化为智能体模式，聊天模式与传统模式可在高级设置中单独开关。官方 Web 应用说明写得更具体：Web 和桌面端最初只显示智能体模式（`ptc`），在「设置 → 会话模式 → 高级设置」里可以显示或隐藏聊天模式（`chat`）；没动过开关时，使用聊天模式或打开从 DeepSeek 导入且尚未选择模式的对话会自动启用聊天模式，默认模式仍是智能体模式。

体验优化的 5 条涉及对话 Markdown 排版、失败提示、子智能体模型选择、自动电脑操作和侧栏预览：

- 对话 Markdown 排版收紧标题、链接、段落间距，改进嵌套列表缩进。
- 对话失败时错误码显示本地化原因，原始错误收进可展开的详情。
- 子智能体可按提供方选择模型，可单独授权父模型，并可锁定默认项。
- 自动电脑操作 Computer Use 可在 Agent 预设维度开关，极简模式默认不提供。
- 侧栏预览对普通文本改用代码查看器打开，支持文件内查找、复制和行号定位。

问题修复的 9 条里，有 4 条与平台相关。Linux AppImage 在 `workspace-write` 沙箱中启动不了工具子进程，这一版改为只读挂载 AppImage 运行目录；Linux Python SDK 运行时启用不了 Landlock 沙箱，此次修复。Windows 上 Computer Use 对静止窗口误报 `WINDOW_CHANGED` 导致无法按截图坐标点击，此次修复；Windows 客户端把工作区或文件夹加进进程安装目录时会二次确认。另 5 条是界面与交互问题：已有保留队列时空闲发送新消息错显为对话气泡，低版本会话可能迁移失败，窄标题栏隐藏会话预设标签，选中文本时把「引用文本」悬浮胶囊一起选中，桌面端后台网页输入抢占主窗口焦点。低版本会话迁移现在会保留原有权限预设、沙箱模式与审批策略。

其他变更的 9 条是接口与依赖层面的调整。前 7 条的发布说明带「请按升级指南迁移」或「配置迁移见升级指南」：

- Cordis 生命周期由 `ctx.plugin()` 改为 `ctx.use()`，生命周期状态迁到 `id`、`isLive`、`isReady`、`isDisposed`，`FiberError` 代替 `CordisError`。
- `ctx.agentPresets.recompose()` 改用 `ctx.agentPresets.select(agent, id)`。
- Bash 与 PowerShell 共用 `@deepseek-ai/dsh-shell-local` 单次命令生命周期，取消与超时判定修正。
- `writeText` 与 `writeBytes` 要求显式传入创建模式 `FsWriteOptions`，SSH 协议升到 4。
- `deepseekAccount` 模块分拆通知与聊天记录导出接口。
- pi-ai 适配器与 OAR 运行时升级到 1.12.0。
- `cordis` 与 `@deepseek-ai/cordis` 两个包名会重定向加载到同一模块实例。
- 工具调用界面扩展接口新增 `tool.call.annotation` 附属位；插件管理（实验性）分组加入会话搜索插件。

## 同日先发的 rc.2 与 npm 标签

dsh-v0.4.0-rc.2 的发布页时间是 12 月 29 日 11:27:05（UTC），Releases Atom 的 updated 为 11:27:17，同样标为预发布。它的发布说明只有两处修复：write、apply_patch 等工具新建文件改用 0644 权限，代替此前会限制读取的 0600；已结束或手动停止的轮次在某些结果下不显示分叉按钮。页面给出的完整对比链接是 `dsh-v0.4.0-rc.1...dsh-v0.4.0-rc.2`，v0.4.1-alpha.1 给出的是 `release/dsh-0.4.0...dsh-v0.4.1-alpha.1`。

[![三次发布的时间与 npm 版本标签](/imgs/horizon-2026-12-30-dsh-v041-alpha-fig2-timeline.svg)](/imgs/horizon-2026-12-30-dsh-v041-alpha-fig2-timeline.svg)

*图 2　12 月 26 日至 29 日（UTC）的三次 GitHub 发布，以及 npm registry 上 `@deepseek-ai/dsh` 的标签指向与发布时间。*

npm registry 的 `@deepseek-ai/dsh` 元数据里，`latest` 与 `next` 都指向 0.4.0-rc.2，该版本 12 月 29 日 11:51:58（UTC）上传到 npm；`alpha` 指向 0.4.1-alpha.1，上传时间为当天 13:36:14。`npx @deepseek-ai/dsh web` 没有写版本，按 npm 的规则解析到 `latest`，也就是 0.4.0-rc.2；调用 0.4.1-alpha.1 需在包名后写明 `@alpha` 标签或具体版本号。

## 官方给出的运行要求与启动方式

官方 README 说明，通过 npm 运行只需安装 Node.js，然后执行一条命令：

```sh
npx @deepseek-ai/dsh web
```

命令默认在 `http://127.0.0.1:3080` 启动 Web UI，本机启动时还会用默认浏览器打开页面。SSH 启动时只打印宿主机 URL，因为本地转发地址由 SSH 客户端或编辑器持有。加 `--no-open` 只运行服务器，不打开浏览器；Web 应用包的文档还给出了换端口的写法，两行写成一行即一条命令：

```sh
dsh --profile web \
  --no-open --port 8080
```

从源码运行要先克隆仓库并构建：

```sh
git clone --depth 1 \
  https://github.com/deepseek-ai/\
deepseek-harness.git
cd deepseek-harness
pnpm install
pnpm run build
pnpm dsh web
```

第一行因排版拆成三行，写成一行就是 README 里的 `git clone` 命令。README 写 `pnpm run build` 准备仓库产物，`pnpm dsh web` 直接使用已构建产物，不会重新构建。

Node 版本有明确下限。发布标签里 dsh-v0.4.1-alpha.1 与 dsh-v0.4.0-rc.2 的 package.json 的 `engines.node` 都是 `^24.22.3 || >=26.13.1`，npm registry 上 0.4.1-alpha.1 与 latest（0.4.0-rc.2）的条目也是同一写法；官方开发指南的中文表述是「Node.js 要求 24.22.3 或更高的 24.x 版本，或 26.13.1 或更高版本」，CI 覆盖 24.22.3、最新的 24 和 26。开发指南还列出：pnpm 由 Corepack 启用，仓库固定 `pnpm@11.28.5`；从源码构建自动电脑操作辅助程序时，macOS 需要带 Swift 6 与 Python 3 的 Apple Command Line Tools，Windows 需要 .NET 10 SDK。

启动之后，Web UI 指南写明要先在「设置 → 模型」填入 DeepSeek API 密钥并保存，再点击「选择工作区」添加项目目录。选中工作区之前会话输入框不可用。

## 官方注明的限制与迁移说明

README 写明 DeepSeek Harness 处于开发者预览阶段，正在快速迭代，并用大写英文标出「未来将出现破坏兼容性的变更」。安全说明写它尚未接受安全审计，不得视为安全或可用于生产环境的软件；沙箱、审批提示与权限控制可以降低风险，但不保证隔离。官方发布说明没有写明 alpha.1 的支持周期，也没有给出升级截止时间。

Web 应用包的「已知限制与延期工作」一节列出几条硬条件。从源码 checkout 运行必须先执行 `pnpm run build`，dist 缺失时启动以构建提示停止，没有从源码直接服务的回退路径。TLS 只在同时传入 `--tls-cert` 与 `--tls-key` 时启用，DSH 不签发、不续期也不监视证书，换证书要重启监听器。未启用 TLS 时外部链路是明文 HTTP，启动 URL 带进程凭据，该节写明不要在不受信任的网络上发送启动 URL。`--host` 不能绑定通配地址，启动时会被拒绝，只能改为绑定本机某个接口的具体 IPv4 或 IPv6 地址。

自动电脑操作文档写明支持 macOS 14 及以上版本和 Windows 11 x64，不支持 WSL；部分系统应用不支持，Windows 上以管理员等更高权限运行的应用无法在普通用户会话中操作；锁屏或弹出 UAC 提示时操作会被阻止。这一版起，极简模式默认不提供 Computer Use。

其他变更里有 7 条点名升级指南。发布页上的「升级指南」在 12 月 30 日晚查看时没有指向具体页面的链接，升级说明的具体内容本文未引用。涉及 Cordis 生命周期、`deepseekAccount` 或 `writeText` 等接口的插件，发布说明要求按升级指南迁移。仓库许可证为 MIT，第三方依赖及其许可证列在 THIRD_PARTY_NOTICES.md。

## 参考

- [DeepSeek Harness v0.4.1-alpha.1 发布说明](https://github.com/deepseek-ai/DeepSeek-Harness/releases/tag/dsh-v0.4.1-alpha.1)
- [DeepSeek Harness v0.4.0-rc.2 发布说明](https://github.com/deepseek-ai/DeepSeek-Harness/releases/tag/dsh-v0.4.0-rc.2)
- [DeepSeek Harness Releases Atom](https://github.com/deepseek-ai/DeepSeek-Harness/releases.atom)
- [DeepSeek Harness 仓库 README（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/HEAD/README.zh.md)
- [使用 Web UI（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/HEAD/docs/user/guide/index.zh.md)
- [Web 应用包说明（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.1-alpha.1/packages/bundle/web-app/README.zh.md)
- [自动电脑操作（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/HEAD/docs/user/guide/computer-use.zh.md)
- [安全说明（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/HEAD/SAFETY.zh.md)
- [开发指南（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/HEAD/docs/development.zh.md)
- [npm registry：@deepseek-ai/dsh](https://registry.npmjs.org/@deepseek-ai/dsh)
