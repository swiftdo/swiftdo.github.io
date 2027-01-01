---
title: "DeepSeek Harness 0.4.1-alpha.2：终于能删会话，10 条改动逐条看"
description: "逐条核对 DeepSeek Harness 0.4.1-alpha.2 官方发布的 10 项变更：会话删除、图片搜索、侧栏 UTF-8 编辑、长草稿、四项修复与 Cordis 契约迁移。"
createTime: 2027/01/01 18:45:00
date: 2027-01-01
tags:
  - DeepSeek Harness
  - Agent
  - Cordis
---

# DeepSeek Harness 0.4.1-alpha.2：终于能删会话，10 条改动逐条看

DeepSeek Harness（dsh）在 2027 年 1 月 1 日 17:59 发布 `v0.4.1-alpha.2`，官方发布说明列出 10 条变更：新增功能 3 条、体验优化 1 条、问题修复 4 条、其他变更 2 条。它只在 npm 的 alpha 渠道，桌面安装包和 `latest` 仍停在 `0.4.0-rc.2`。10 条里最影响日常使用的一条是会话删除：官方把它做进内核，连带清理子代理、侧边对话和定时任务。

[![两条安装渠道的版本与命令对照](/imgs/dsh-041a2-channels.png)](/imgs/dsh-041a2-channels.png)

*图 1　按 GitHub Release 与 npm registry 核对的两条渠道与三个相关日期。*

## 先看这版改了什么

先把 10 条按官方分组逐条列全，后面再逐条展开。每一行对应官方发布说明里的一条，贡献者也按原文标注。

#### 新增功能（3 条）

1. 网页搜索支持以文搜图和以图搜图，并在搜索结果中展示缩略图。@LegGasai
2. 新增会话删除功能，同时清理关联子代理、侧边对话及定时任务。@sjw1231
3. 新增侧栏文件编辑及保存功能，仅 UTF-8 编码。@yudshj

#### 体验优化（1 条）

4. 输入框针对长草稿场景支持展开与收起，带高度过渡，并适配移动端键盘。@xlubai

#### 问题修复（4 条）

5. 修复 MCP 服务器使用说明超过长度上限时导致连接失败的问题。@grllll
6. 修复 Windows 中文输入法替换选区时误删选区后文字的问题。@std4453
7. 修正归档仍有后台任务的会话时，确认弹窗界面内容的布局显示问题。@turtle2099、@Tuyixiang、@lxc902
8. 修复 Computer Use 在 Windows 平台激活最小化窗口或位于其他虚拟桌面的窗口时容易失败的问题。@CreatixChu

#### 其他变更（2 条）

9. 同步 Cordis 上游 18 个 PR 的调整：新增 `fiber.setInject()`，以及 `fiber.settle()` / `fiber.snapshot` / `Fiber.then`，`Fiber.await()` 改为按原始抛出值拒绝并在释放时清除失败，`ctx.get()` 移除 `strict` 参数并与属性访问一致，修改部分类型；官方要求按升级指南适配。@shigma、@imccyu
10. Session 新增插件校验事件 `session/before-append`，插件可在日志写入前拒绝追加。@shigma

[![10 条官方变更按架构层次归类后的分布](/imgs/dsh-041a2-layers.png)](/imgs/dsh-041a2-layers.png)

*图 2　把上面 10 条按架构位置重新归类，每条只出现一次：状态 3 条、输入输出 4 条、运行时与平台 3 条。*

换一个视角看，这 10 条里有七条落在用户能摸到的地方，三条是框架与平台契约。这个分布由 dsh 的架构决定：官方架构文档写明一切皆插件，底层由 Cordis 驱动，模型适配器、工具注册表、会话日志乃至 Agent Loop 都可替换，不存在需要打补丁的特权内核；会话日志则是仅追加的持久事实。理解这两点，就能看懂为什么「删一个会话」比看上去难，以及为什么每版都要同步一大串 Cordis 改动。

渠道上也要先分清。实测 npm registry 的 dist-tags：`latest` 与 `next` 都是 `0.4.0-rc.2`，只有 `alpha` 指向 `0.4.1-alpha.2`。想留在稳定线，用 `npm install -g @deepseek-ai/dsh@latest`；想试这 10 条，用 `npx @deepseek-ai/dsh@alpha web`，或者给 alpha 单独准备一份 `DSH_HOME` 与 rc.2 并存。掘金对 alpha.1 的分析指出，它的完整差异基线是 `release/dsh-0.4.0...dsh-v0.4.1-alpha.1`，说明 0.4.0 的发布分支已经切出并冻结，master 继续承载下一轮接口演进，高版本号并不自动包含 rc 线的全部修复。

## 第 2 条与第 10 条：会话删除为什么等到现在

[![一次删除牵动的清理范围与归档差别](/imgs/dsh-041a2-delete-scope.png)](/imgs/dsh-041a2-delete-scope.png)

*图 3　一次会话删除牵动的清理范围，以及归档与删除在官方说明里的差别。*

官方此前只提供归档。归档把会话从侧栏移走，记录还留在磁盘上。第 2 条新增的删除要移除本地记录，并同时清理关联子代理、侧边对话及定时任务。一个会话在运行中可能派生出多层代理、挂着侧边问答、注册了定时触发，仅追加的日志又把每一步都写成事实，所以删掉它等于把一张互相引用的状态网一起拆干净。

这个缺口在社区里被补了很久。npm 与插件站上能查到至少五个 Session Delete 类插件：`@ybbmm/dsh-session-delete` 做了回收站与审计记录，`@angela_lwh/dsh-archive-purge` 处理已归档会话和子代理，`alephzhao-dsh-session-delete` 带占用检测，`Rayzenchen/dsh-delete-session` 补了停止运行中任务再删，`sh-lsy/dsh-session-delete` 做到批量清理、附件引用计数和文件回退。它们兼容范围从 0.3.0-rc.4 一直写到 0.4.1-alpha.1，靠的正是 dsh 留出的插件接缝。

2026 年 12 月 23 日的 Hacker News 讨论《Ask HN: What is your experience with DeepSeek harness?》里，用户 KronisLV 把这件事说得很直接：可以改自己的配置，但「缺少删除会话，只有归档，这种基础功能得自己写」。九天后 alpha.2 把删除做进内核。两件事构成一条清晰的缺口与补位记录，至于官方排期是否受这条讨论影响，没有公开材料可证。

第 10 条 `session/before-append` 属于同一套状态模型。它让插件能在日志写入前校验并拒绝追加，等于给仅追加的日志补了一道写入前闸门。删除管出口，这道事件管入口，会话状态的两端这一次都齐了。

## 第 1 条：图片搜索接上了六天前上线的 API

网页搜索新增以文搜图和以图搜图，并在结果里展示缩略图。这条能力有明确上游：DeepSeek API 更新日志记载，2026 年 12 月 25 日 Search API 支持图片搜索，由自研搜索引擎驱动，可以用文本找图，也可以用一张查询图找相似图，并可附加文字描述和图片区域；结果含图片与文字，按与文本搜索相同费率计费。dseek.app 整理的官方指南列出 `text_to_image` 与 `image_to_image` 两种 type，Search API 标价为每千次成功请求 0.75 美元。六天后，这项能力进入 Harness 的 Web 搜索。第三方观测站 dsh.works 在 12 月 25 日的笔记里专门记了一句「dsh does not use image search yet」，正好标出了这个时间差。

从代码提交还能看到配套工作：图片结果放进 program call 展示、远程图片经执行宿主代理、纯文本模型看不到的图片改用完整附件 ID 标注。这些细节决定了模型看见的图和人看见的缩略图能不能对上。

HN 那次讨论里，用户 Sprakle 用 V4.1 Flash 1214 从照片里识别一列火车，花了 30 分钟、840 万 token 仍答错，并把原因归到搜索引擎和网站拦截。这只能说明识图与检索链路确实是痛点，不能据此推断 alpha.2 是为了那条反馈而做，也没有实测检验新搜索能否解决同类任务。

## 第 3、4、6、7 条：输入输出的四处改动

这四条都是具体手感，各自带着明确边界。

第 3 条把侧栏文件编辑与保存做进界面，限定 UTF-8 编码，非 UTF-8 文件不提供编辑。它和 0.4.1-alpha.1 把普通文本预览切到代码查看器是连着的：先能带行号查找地读，再能就地改。

第 4 条针对长草稿给输入框加了展开与收起，带高度过渡，同时适配移动端键盘。长任务草稿经常包含大段日志、报错或需求，能展开看全再收起，减少了误发和反复滚动。

第 6 条修复 Windows 中文输入法替换选区时误删选区后文字的问题。对在 Windows 上用中文写 prompt 的人，这类 bug 会让输入内容静默丢失。

第 7 条修正归档仍有后台任务的会话时，确认弹窗的界面内容布局显示问题。它和第 2 条落在同一处：会话只要还挂着任务，归档和删除都得先让人看清后果。

## 第 5、8、9 条：框架与平台契约

第 9 条是「其他变更」里分量最重的一条，同步了 Cordis 上游 18 个 PR。官方迁移指南点名了最容易踩的一处：`@deepseek-ai/cordis` 中 `fiber.inject` 改为只读访问器，严格模式下赋值会抛 `TypeError`；首次 `internal/plugin` 通知结束后，原地修改它返回的对象也不再更新服务订阅。写法要从 `fiber.inject = next` 换成 `fiber.setInject(next)`，并传完整依赖声明。排查时可用 `await fiber.settle()` 查看等待状态快照。除此之外还有 `fiber.settle()`、`fiber.snapshot`、`Fiber.then`、`Fiber.await()` 按原始抛出值拒绝并在释放时清除失败、`ctx.get()` 移除 `strict` 参数并与属性访问一致，以及若干类型调整。

另外两条修复也落在集成侧。第 5 条处理 MCP 服务器使用说明超过长度上限导致连接失败的问题，改为截断处理；第 8 条修复 Windows Computer Use 激活最小化窗口或位于其他虚拟桌面的窗口时容易失败的问题。alpha.1 中已修过 Windows 静止窗口误报 `WINDOW_CHANGED` 导致无法按截图坐标点击的问题，两版连起来看，Windows CUA 仍在逐个补真实桌面环境的边界。

## 升级前该知道的三件事

第一，alpha.2 刚发出不到一小时，没有第三方实测。相对 alpha.1，GitHub compare 显示 380 次提交、300 个文件变动，其中大量是 Cordis 同步、测试与 CI 调整，不等于 380 项功能变化。tag 在发布当天上午还重新指向了 vendor alpha.3 的合并提交，说明 alpha 渠道本身仍在移动。官方 SAFETY.zh.md 写明项目是实验性开发者预览，尚未接受安全审计，沙箱和审批不保证隔离，插件可触达宿主文件、进程与凭据。

第二，0.4 系列的兼容性代价还在。社区观测站 dsh.works 对 npm 清单做过统计：0.3.0-rc.5 可安装的 15,402 个插件里，0.4.0-rc.1 因 `engines.dsh` 版本范围拒绝了 3,382 个；另外有 215 个插件因 `timer` 服务改名 `std:timer`，能装上却永远等不到启动；`workspace.json` 从 v2 升到 v3 后 0.3 读不回来，已有会话无法降级打开。这些是第三方按清单与代码做的统计，不是官方数字，alpha.2 也没有撤销这套接口迁移。如果你靠第三方插件维持工作流，升级前逐个核对兼容性比看版本号更可靠。

第三，别把媒体推断当发布事实。36 氪等报道把 0.4 系列解读为「收编 Claude Code 与 Codex 抢 Agent 调度层」，以及给尚未发布的 V4.1 Pro 铺路。前者是对插件与子代理能力的评论，后者至今没有官方公告。把 rc.2 当成新模型预告同样没有稳定依据，这次版本号本身不预告任何模型发布。

日常干活留在 `0.4.0-rc.2`，升级前备份 `$DSH_HOME`（含 API Key）、`workspace.json` 与 `schedule.json`。需要会话删除、图片搜索或想提前适配 Cordis，再用独立环境试 `npx @deepseek-ai/dsh@alpha web`。插件作者对照 `docs/upgrade-guide/v0.4.1-alpha.2/cordis-fiber-inject/guide.zh.md` 逐项检查 `fiber.setInject()` 与 `fiber.settle()`，先从非关键 profile 试起。

## 参考

一手资料：

- [DeepSeek Harness Release v0.4.1-alpha.2](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.1-alpha.2) 与 [v0.4.1-alpha.1](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.1-alpha.1)
- [GitHub compare：dsh-v0.4.1-alpha.1...dsh-v0.4.1-alpha.2](https://github.com/deepseek-ai/deepseek-harness/compare/dsh-v0.4.1-alpha.1...dsh-v0.4.1-alpha.2)
- [README.zh.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/README.zh.md)、[architecture.zh.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.zh.md)、[SAFETY.zh.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/SAFETY.zh.md)
- [升级指南：使用 fiber.setInject() 替换依赖](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/upgrade-guide/v0.4.1-alpha.2/cordis-fiber-inject/guide.zh.md)
- [DeepSeek API Change Log：2026-12-25 Search API 图片搜索](https://api-docs.deepseek.com/updates)、[dseek.app 版本时间线与 Search API 指南](https://dseek.app/news)
- [@deepseek-ai/dsh npm dist-tags](https://www.npmjs.com/package/@deepseek-ai/dsh)

社区与媒体：

- [Ask HN: What is your experience with DeepSeek harness?](https://news.ycombinator.com/item?id=51021542)
- [DeepSeek Harness 0.4.1-alpha.1 发布：五种模式收成一种](https://juejin.cn/post/7725299862879764518)
- [DeepSeek Harness 0.4.1: Five Session Modes Become One](https://hitrevor.com/en/posts/dsh041)
- [dsh.works Notes：0.4.0-rc.1 插件兼容统计、215 个 timer 插件与 Search API 图片搜索观察](https://dsh.works/notes)
- [苦等三个月，DeepSeek Harness 官方 Linux 桌面端终于来了](https://www.36kr.com/p/4132872422811141)
- 社区插件 README：[@ybbmm/dsh-session-delete](https://www.npmjs.com/package/%40ybbmm%2Fdsh-session-delete)、[@angela_lwh/dsh-archive-purge](https://www.npmjs.com/package/%40angela_lwh%2Fdsh-archive-purge)、[alephzhao-dsh-session-delete](https://dshpluginhub.ai/zh/plugins/alephzhao-dsh-session-delete)、[Rayzenchen/dsh-delete-session](https://dshpluginhub.ai/zh/plugins/local-dsh-delete-session)、[sh-lsy/dsh-session-delete](https://www.yhbd.top/plugins/sh-lsy/dsh-session-delete)
