---
title: "DeepSeek Harness 预发布版：网页搜索支持搜图，会话可删"
description: "DeepSeek Harness 0.4.1-alpha.2：网页搜索支持以文搜图和以图搜图，新增会话删除与侧栏文件保存（仅 UTF-8）；官方文档写明图片搜索只在 DeepSeek Search API 上运行。"
createTime: 2027/01/01 20:18:55
date: 2027-01-01
tags:
  - DeepSeek
  - DeepSeek Harness
  - 开源
  - 代码代理
---

# DeepSeek Harness 预发布版：网页搜索支持搜图，会话可删

DeepSeek Harness 是 DeepSeek 的开源智能体框架，命令行工具叫 `dsh`。官方仓库 1 月 1 日发布预发布版 0.4.1-alpha.2，12 月 29 日发布上一版 alpha.1。本版新增网页搜图、会话删除与侧栏文件保存。

## 0.4.1-alpha.2 的变更

发布说明分成新增功能、体验优化、问题修复、其他变更四组。前一版 0.4.1-alpha.1 把五种会话模式简化为智能体模式。

新增功能里，网页搜索支持以文搜图和以图搜图，并在搜索结果中展示缩略图。会话可以删除，删除时同时清理关联的子代理、侧边对话和定时任务；侧栏文件可以就地编辑并保存，仅支持 UTF-8 编码。

体验优化一项：输入框面对长草稿时支持展开与收起，带高度过渡，并适配移动端键盘。

问题修复共四项：MCP 服务器使用说明超过长度上限时导致连接失败；Windows 中文输入法替换选区时误删选区后的文字；归档仍有后台任务的会话时确认弹窗布局错乱；Windows 上 Computer Use 激活最小化窗口或其他虚拟桌面的窗口时容易失败。

其他变更方面，代码同步了 Cordis 上游的多项调整。新增的有 `fiber.setInject()`，以及 `fiber.settle()`、`fiber.snapshot` 与 `Fiber.then`。

其中 `Fiber.await()` 改为按原始抛出值拒绝，`ctx.get()` 去掉 `strict` 参数，发布说明提示按升级指南适配。

Session 新增插件校验事件 `session/before-append`，插件可在日志写入前拒绝追加。

发布说明里的缩略图对应 Search API 返回结果中的 `thumbnail_url`。发布说明没有截图，也没有展开细节，下面按仓库附带的文档补充。

[![DeepSeek Harness 仓库的社交预览图：所有东西都是插件](/imgs/horizon-2027-01-01-dsh-v041-alpha2-dsh-hero.png)](/imgs/horizon-2027-01-01-dsh-v041-alpha2-dsh-hero.png)

*图 1　deepseek-ai/deepseek-harness 仓库页的社交预览图。仓库描述为「DeepSeek Harness: Everything is a Plugin」，框架构建在 Cordis 之上。图片来源：GitHub 仓库 deepseek-ai/deepseek-harness。*

## 官方文档写明的图片搜索与会话删除

仓库的 Web 工具说明写明，联网工具 `web_search` 既可以搜网页，也可以搜图片。图片结果中的每个来源都带匹配到的图片地址，并可附缩略图、原图地址与替代文本。仓库的 `dsh-web` 包说明写明，返回的图片来源带有可加载的地址，缩略图、原图地址与替代文本是可选项。查图有两种用法。

- 以文搜图：把 `type` 设为 `"image"`，给出搜索词。
- 以图搜图：给出图片 `image`，来源可以是网址，也可以是当前会话里的图片。用现有图片时最多再附一个搜索词，用于收窄匹配范围；还可以用区域框只搜图片的一部分。

`0.4.1-alpha.1` 的升级指南补充了两点。没有配置搜索提供方时，网页搜索在所有模型路由上都用 DeepSeek Search API；此前用 DeepSeek 模型的会话走旧版 Messages 搜索。版本默认不配置搜索提供方，因此这些会话都会受影响。

另外，图片搜索只在 DeepSeek Search API 上运行。用 DeepSeek 服务端搜索时，图片搜索会失败，报错码 `WEB_IMAGE_SEARCH_UNSUPPORTED`。

[![网页搜索提供方与图片搜索支持对照](/imgs/horizon-2027-01-01-dsh-v041-alpha2-fig2-search-providers.svg)](/imgs/horizon-2027-01-01-dsh-v041-alpha2-fig2-search-providers.svg)

*图 2　据 DeepSeek Harness 0.4.1-alpha.1 升级指南、dsh-web 包说明与 DeepSeek API 文档：默认走 DeepSeek Search API，图片搜索与文本搜索同价；「DeepSeek 服务端搜索」不支持图片搜索。*

会话删除方面，同一版的升级指南写明，工作区客户端服务新增 `deleteSession`。工作区快照新增 `deletingSessionIds` 和 `capabilities` 两个字段，正在删除的会话会在分组界面中隐藏。

第三方客户端和测试替身若自行实现了这些接口，补齐成员前 TypeScript 会拒绝编译。

## 安装与运行命令

官方 README 给出两条启动路径。用 npm 运行时只需先装好 Node，第一条命令会在 `http://127.0.0.1:3080` 启动 Web 界面并打开默认浏览器；加 `--no-open` 只启动服务器。通过 SSH 启动时只打印访问地址，不会自动打开浏览器。

```sh
npx @deepseek-ai/dsh web
npx @deepseek-ai/dsh web --no-open
```

从源码运行需要克隆仓库后安装依赖、先构建一次，再用 `pnpm dsh` 启动。克隆命令用两个环境变量拼接仓库地址，与官方原文等价。官方说明 `pnpm run build` 准备仓库产物，`pnpm dsh web` 直接使用这些已构建产物，不会重新构建。

```sh
R=https://github.com/deepseek-ai
export G=deepseek-harness
git clone $R/$G.git
cd $G
pnpm install
pnpm run build
pnpm dsh web
```

第一次打开 Web 界面时没有选中任何工作区。官方指南写明，需要点击「选择工作区」添加启动 `dsh` 时所在的目录并选中它，选中之前会话输入框不可用；API 密钥在「设置 → 模型」填入 DeepSeek API key 后保存，不用重启服务器。

[![官方指南中的模型设置页：DeepSeek API 卡片、API 密钥输入框与两个内置模型](/imgs/horizon-2027-01-01-dsh-v041-alpha2-dsh-models-settings.png)](/imgs/horizon-2027-01-01-dsh-v041-alpha2-dsh-models-settings.png)

*图 3　官方「配置模型」指南附带的模型设置页截图，界面为中文。卡片显示 DeepSeek API（deepseek-official）、留空时使用环境变量 `DEEPSEEK_API_KEY` 的密钥输入框，以及 deepseek-flash（DeepSeek-V4.1-Flash）与 deepseek-v4-pro（DeepSeek-V4-Pro）两个模型。图片来源：deepseek-ai/deepseek-harness 仓库 docs/user/guide/providers-models-page.zh.png。*

## 版本要求与官方写明的限制

`package.json` 与 npm 注册表都把 Node 版本定为 `^24.22.3 || >=26.13.1`。开发指南另外要求 Node 启用 TypeScript 类型剥离，pnpm 由 Corepack 启用，仓库锁定的版本是 11.28.5，此外需要 Git 2.26 及以上。

开发指南写明，构建 Computer Use 辅助程序还有额外工具链：macOS 需要 Swift 6 与 Python 3，Windows 需要 .NET 10 SDK。不构建辅助程序时可以省掉。

[![0.4.1 两个预发布版的相关发布时间，以及 npm 上的版本标签](/imgs/horizon-2027-01-01-dsh-v041-alpha2-fig1-timeline.svg)](/imgs/horizon-2027-01-01-dsh-v041-alpha2-fig1-timeline.svg)

*图 4　时间取自 GitHub Releases Atom（UTC，换算为北京时间加 8 小时）；npm 标签取自注册表。alpha.2 发布页标注为 Pre-release，npm 的 latest 仍是 0.4.0-rc.2。*

npm 注册表的版本标签显示，这一版挂在 `alpha` 标签下，`latest` 与 `next` 仍指向 0.4.0-rc.2。因此 `npx @deepseek-ai/dsh web` 默认拿到的是 0.4.0-rc.2；要使用 alpha.2，需在包名后加上 `@alpha` 标签。

官方文档中的限制与提示如下。

- 开发者预览。README 写明项目处于开发者预览、迭代很快，会出现破坏兼容性的变更；安全说明写明项目未经过安全审计，不能视为生产可用。
- 模型凭证。模型指南写明 API 密钥只写不可读，存在 `$DSH_HOME/.credentials.yaml`，未设置环境变量时默认目录是 `~/.dsh`。
- 图片搜索。网页工具说明写明，选中的搜索提供方不支持图片搜索时调用失败，不会改用其他提供方；图片搜索也没有能力查询接口，只有调用失败时才知道提供方是否支持。
- 图片输入。以图搜图读的是当前会话里的图片，按路径读文件会失败，超过 32 MiB 的图片也会失败；搜索服务下载不了图片网址时报 `WEB_SEARCH_IMAGE_UNREACHABLE`。
- MCP 说明。升级指南写明，服务器说明超过 `maxInstructionBytes`（默认 32,768 字节）时，0.4.1-alpha.2 会截断说明后照常连接，`MCP_INSTRUCTIONS_TOO_LARGE` 错误码已移除。要让这类服务器保持断开，需在配置里禁用对应条目。
- 插件迁移。写入 `fiber.inject` 的插件要改用 `fiber.setInject()` 替换服务依赖；`fiber.inject` 现在是只读访问器，严格模式下赋值会抛 `TypeError`，只读它或使用静态依赖声明的插件无需修改。
- 侧栏保存。发布说明写明就地编辑只支持 UTF-8 编码。
- 远程访问。Web UI 默认只监听本机，`--host` 不接受通配符地址，只能用具体的本机 IPv4 或 IPv6 地址。经反向代理对外时，浏览器访问的域名要加进 `--trusted-host`，否则每个 API 调用返回 403；`--public-url` 只用于对外公布地址，不授予信任。

DeepSeek Search API 的官方文档给出图片搜索的计费与接入口径。文本与图片搜索同样按每 1,000 次成功请求 5 元计费，共用每账号每秒 100 次的限额。

接口为 `POST /v1/tools/search`，以图搜图的 `type` 填 `image_to_image`，查询图片可用网址或 base64 传入；返回结果中的图片链接 7 天有效。

文档同时写明，模型经服务端工具执行的搜索不计费，只计模型 Token 用量。客户端直接调用 Search API 时按上述价格计费。

DeepSeek Harness 中「网页搜索提供方」设为「自动」（默认值）或「DeepSeek 服务端搜索」时搜索不计费；设为「DeepSeek Search API」时按次计费。

## 参考

- [deepseek-ai/deepseek-harness 仓库 README（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/master/README.zh.md)
- [deepseek-ai/deepseek-harness 仓库首页](https://github.com/deepseek-ai/deepseek-harness)
- [dsh-v0.4.1-alpha.2 发布说明](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.1-alpha.2)
- [dsh-v0.4.1-alpha.1 发布说明](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.1-alpha.1)
- [deepseek-ai/deepseek-harness Releases Atom](https://github.com/deepseek-ai/deepseek-harness/releases.atom)
- [SAFETY.md 安全说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/SAFETY.md)
- [docs/development.md 开发指南：环境要求](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/development.md)
- [docs/user/guide/index.zh.md 使用 Web UI](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/index.zh.md)
- [docs/user/guide/providers.md 配置模型](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/providers.md)
- [docs/user/guide/public-deployments.md 反向代理部署](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/public-deployments.md)
- [packages/web/tool-web/README.md：web_search 与图片搜索输入限制](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/web/tool-web/README.md)
- [packages/web/web/README.md：dsh-web 搜索与图片搜索限制](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/web/web/README.md)
- [packages/bundle/web-app/README.md：Web UI 限制](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/bundle/web-app/README.md)
- [apps/cli/README.md：dsh 命令与 profile](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/cli/README.md)
- [升级指南：未配置的网页搜索改用 DeepSeek Search API](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/upgrade-guide/v0.4.1-alpha.1/web-search-default-search-api/guide.zh.md)
- [升级指南：Workspace Client 需要支持会话删除](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/upgrade-guide/v0.4.1-alpha.1/workspace-session-delete-client/guide.zh.md)
- [升级指南：超过上限的 MCP 服务器说明改为截断](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/upgrade-guide/v0.4.1-alpha.1/mcp-oversized-instructions/guide.zh.md)
- [升级指南：用 fiber.setInject() 替换依赖](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/upgrade-guide/v0.4.1-alpha.2/cordis-fiber-inject/guide.zh.md)
- [npm 注册表：@deepseek-ai/dsh 版本与标签](https://registry.npmjs.org/@deepseek-ai/dsh)
- [DeepSeek API 文档：网页搜索（中文）](https://api-docs.deepseek.com/zh-cn/guides/search)
