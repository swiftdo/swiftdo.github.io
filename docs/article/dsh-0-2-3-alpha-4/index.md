---
title: DeepSeek Harness 0.2.3-alpha.4：工具第一次能跑在别人的机器上
description: 62 条变更里只有 2 条新功能，但其中一条把工具的执行位置变成了按调用可选的参数：函数源码发到远端守护进程，在 node:vm 里跑完多步操作，host 只留状态和渲染。另有一次会拒绝旧守护进程的协议升级。
createTime: 2026/12/05 22:40:00
date: 2026-12-05
tags:
    - DeepSeek
    - DSH
    - Agent
    - 开源
---

# DeepSeek Harness 0.2.3-alpha.4：工具第一次能跑在别人的机器上

2026 年 12 月 5 日 22:16（UTC+8），DeepSeek 放出 `dsh-v0.2.3-alpha.4`，距上一个候选版 `alpha.3` 七天零一小时四十分。

上一篇写的是 0.2.2-rc.3（11 月 14 日）。那之后 20 天里，仓库又发了 6 个版本——0.2.2 走到 rc.5，0.2.3 的 alpha 线从 11 月 22 日开张，alpha.1 和 alpha.2 相隔 7 小时 41 分。节奏一点没变，只是我跟丢了一段。这篇从最新这版接上。

| 项目 | 内容 |
|---|---|
| 版本 | `dsh-v0.2.3-alpha.4`（Pre-release） |
| 发布 | 2026-12-05 22:16（UTC+8），距 alpha.3 七天零一小时四十分 |
| 规模 | 发布说明 62 条（新增 2 / 体验 12 / 修复 26 / 其他 22）；737 个提交 |
| 对比统计 | 300 个文件、+4,604 −740——这是 API 返回上限，真实值更大 |
| 新增包 | 8 个：`packages/experimental/` 从 79 个涨到 87 个 |
| 运行时 | Node `^24.22.3 \|\| >=26.13.1`（Node 25 被排除） |
| 仓库 | MIT，TypeScript，291,173 star / 36,546 fork（12-05 读数） |
| npm | 22:21 上架（比 GitHub 晚 5 分钟），`alpha` 标签指向本版；`latest` 仍是 0.2.2-rc.5 |

## 六十二条，两条是功能

先说账。这一版的发布说明 62 条，由 24 位贡献者署名。但真正写成"新增功能"的只有两条，其余 60 条是体验、修复和"其他变更"。

[![62 条发布说明的构成：新增功能 2 条、体验优化 12 条、问题修复 26 条、其他变更 22 条；737 个提交压缩成 62 条，而仓库里同期多了 8 个包](/imgs/dsh-a4-ledger.svg)](/imgs/dsh-a4-ledger.svg)

这张图的读法是两层压缩。**第一层是提交压成条目**：737 个提交写成 62 条，平均 12 个提交凑一句人话——中间那些改文档、补测试、修 lint 的提交，读者不需要看见。**第二层是条目压成功能**：62 条里只挑 2 条进"新增功能"，因为只有这两条改变了用户能做的事，剩下的是让已有的东西更好用、更不坏。

但包的数量说了另一件事：同期 `packages/experimental/` 多了 8 个新包，而"新增功能"只有 2 条。差在粒度上——一条用户看得见的功能，背后可能是一族包。比如"IM 添加机器人管理，可扫码创建或绑定飞书 / Lark、QQ 机器人"这一句，对应 `im-connector`、`im-connector-lark`、`im-connector-qq` 三个包加一个界面包；"Environment 插件"这一句，对应 `tool-environment` 和 `client-ui-environment`。

所以"62 条只有 2 条是功能"不是在暗示这版水——恰恰相反，**当一份发布说明连 IM 适配器支持合并转发、鼠标点击激活窗口这种细节都写了 62 条时，说明大的功能面已经稳定，剩下的是在缝里抠。**

## 远端执行不是新东西，粒度才是

标题里那句"跑在别人的机器上"需要限定一下，否则不准确。

远端执行早就有了：`packages/ssh` 系列的做法是**给整个 Session 换掉 `ctx.fs` 和 `ctx.subprocess`**，之后这个会话里所有文件与进程操作都走 SSH。能用，但代价是每次操作一次网络往返——遍历一个目录、读十个文件，就是十几次往返。

这一版换的是粒度。`dsh-environment` 把一次工具调用拆成三段：

[![一次工具调用被拆成三段：函数源码与参数发到远端守护进程，在 worker 线程的全新 node:vm 上下文里跑完多步操作；远端通过 env.origin 回调 host 侧的处理函数；结果回到 host 上由 output.render 生成模型内容](/imgs/dsh-a4-split.svg)](/imgs/dsh-a4-split.svg)

**远端 I/O。** 工具把一个自包含函数的**源码文本**发给远端守护进程，守护进程在一个 worker 线程的全新 `node:vm` 上下文里求值它。函数拿到的是远端机器的 `fs`、`path`、不经 shell 的 `exec`，以及定时器、`Buffer`、`URL` 这类基础设施。关键在于：遍历目录、批量读文件这种多步操作，**整段留在远端跑**，只付一次往返。

**host 状态。** 函数通过 `env.origin` 回调发起端的处理函数。定义时登记的 `handlers` 名字就是可回调的方法名——注意是"定义时"：之后往那个对象上再加名字，不会变成发起端方法，调用也不会被处理。

**格式化。** 工具自己的 `output.render` 仍在 host 上跑，把远端返回的值变成模型能读的内容。

这个拆法解释了一个设计选择：**守护进程没有插件系统，也没有工具专用代码**。每个定义自带自己的函数，所以新增、删除、更新任何 Harness 插件，都不需要在远端机器上装任何东西；守护进程只是一个需要 Node 的打包文件。

### 三种声明，和一条"不回退"的规矩

工具现在要声明自己和执行机器的关系，取值三种：

- `bound`——在选定的目标环境里运行。文件工具 `read` / `write` / `edit`、`run_code` 都是这一类。
- `explicit`——环境由它自己的参数指定，调用本身不接收目标。
- `independent`——效果不依赖任何机器，或者工具自己去找它要读的机器。

规矩很硬：**一次调用指向某个环境，但工具没声明 `bound`，就在策略之前以 `ENVIRONMENT_UNSUPPORTED` 失败，不回退到本地环境。** 这个选择值得记一笔——回退本地看起来"更可用"，实际上会让一次本以为在远端跑的写入落在你自己的机器上。宁可失败。

模型怎么选主机由 `tool-environment` 的风格决定，默认 `switch`：会话记下一个选择，后续所有调用都在那台机器那个目录上跑，恢复和分叉后保留；想换主机的模型要调 `change_host`。这个工具默认**不提供**——`allowHostSwitch` 默认 `false`，得由 Host 插件或用户开。另外两种风格是 `parameter`（给支持环境的工具加一个可选主机参数）和 `prefix`（生成按主机区分的副本，比如 `build_read`）。`prefix` 搭配 PTC 根会在加载时直接失败，因为带前缀的 `run_code` 会失去程序入口的作用。

## 沙箱：默认是"全开"

发布说明写的是"在远端主机上遵循沙箱策略运行"。这句话是真的，但只在你传了策略的时候。

一次运行可以携带 `SandboxExecutionPolicy`，其中的路径是**目标机器上**的绝对路径；不传，缺省是 `danger-full-access`。策略由目标机执行：守护进程报告自己的能力——有没有 `bwrap` 或 `landlock` runner、平台、工作目录——只有当其中一种 runner 可用时，`enforcement` 才是 `full`。

没有任何 runner 的守护进程仍然会执行受限模式的运行，但方式很值得注意：**该次运行的写入受文件围栏约束，而它启动的每个命令都以 `SANDBOX_UNAVAILABLE` 失败并指名模式和平台，而不是不加约束地跑。** 又是同一个取向：能做就做，做不了就报错，不假装。

有一条必须说清楚，否则容易把"沙箱"当隔离用：**`node:vm` 不是安全边界。** 它隔离全局对象，不隔离权限。远程代码以守护进程那个用户的权限运行。真正拦得住越界写入的是文件围栏——它先解析真实路径，`..`、符号链接、硬链接逃出去的目标一样会被 `SANDBOX_DENIED` 拒绝；读取本身不设限。

## 守护进程：一个文件，和一条会咬人的升级规则

这版最容易被忽略、但最可能让老用户卡住的地方，是守护进程的协议换了。

`dsh-environment` 的守护进程是单文件，通过 `./daemon.js` 导出，要求目标机的 Node 落在 `^24.22.3 || >=26.13.1`。SSH 提供方默认把它装到远端 `~/.cache/dsh/environment/daemon-<协议 major>.js`——本版协议 1.0，所以文件名是 `daemon-1.js`。

而 alpha.3 装的是另一套东西：单一整数协议（3），落在 `daemon.js`。本版遇到它不会自动替换，而是报 `ENVIRONMENT_DAEMON_UPGRADE_REQUIRED`，写明双方的版本与协议、缺失的能力、守护进程的绝对路径，以及该升级哪一侧。默认路径已经不指向那个文件，所以只有手动设过 `daemonPath` 的人才会撞上——但撞上之后不会静默，也不会降级，直到你升掉那一侧。

[![守护进程的准备流程：SSH stdin 送打包文件，远端校验摘要后在目录锁内用硬链接或原子替换发布；首行写明版本、协议、能力与 Node 范围，提供方不执行内容就校验整文件 SHA-256](/imgs/dsh-a4-daemon.svg)](/imgs/dsh-a4-daemon.svg)

安装过程本身是这版少见的、可以直接当范本读的一段。打包文件通过 SSH stdin 送过去，远端 Node 在私有随机临时文件里校验摘要，取得目录锁后再检查目标；发布用排他硬链接创建不存在的文件，或原子替换它检查过的那个文件。**全程不需要 `scp`、SFTP、`cat` 或 `mv`。** 准备过程的健壮性靠的是这些原语，不是靠"服务器上什么都有"。

复用规则也不粗暴：协议 major 相同、能力覆盖所需能力，就直接复用，**不管它来自哪个发布版本**——同一个目标机可以服务同一 major 的多个 Harness 发布，回退后的 Harness 也能继续工作。patch 不同、minor 更新、版本完全相同，文件都保持原样；只有版本相同而字节不同（本地构建）才替换。

顺带一提，`glob` 和 `grep` 在远端也要用 ripgrep，所以提供方会在守护进程旁装一份固定版本的 `rg-<版本>-<平台>-<架构>`，校验 tarball 的 `sha512` 和文件的 SHA-256，单次响应超过 64 MiB 直接拒绝。**"远端执行"不是一句 ssh 就能落地的事，它把远端的依赖管理也一起接了过来。**

## 会话续跑：日志分不清"关机"和"崩溃"，所以另立一个标志

另一条新功能是 `session-auto-resume`，可选 bundle，装了但**默认关闭**。

它要解决的问题很朴素：Host 重启或崩溃时，正在跑的回合没了。下次启动能不能接着干？

难点不在"接着干"，在"该不该接着干"。会话日志本该给出答案，但它不能：**Host 正常关闭时会并发释放插件，存储可能先关闭，于是日志经常缺一条 `turn/end`。** 也就是说，从日志看，正常关机和中途崩溃长得一模一样。

所以这个插件不靠日志判断，另立一个存储域里的 `settled` 标志：启动时写 `false`，`settleMs`（默认 60 秒）内没有新的恢复，才写 `true`。上一次进程活得够久，说明它是正常退出，按 `policy` 处理（默认 `resume`，直接继续）；上一次进程在稳定之前就退出了，那是崩溃循环，按 `unsettledPolicy` 处理（默认 `ask`，列出来等你决定）。

[![续跑的三次判断：会话被标记后，Host 重启；启动时先看稳定标志区分正常退出与崩溃循环，再按 policy / unsettledPolicy 决定继续还是询问，决定后走 resolveAgent 关闭被中断的回合并发送继续消息](/imgs/dsh-a4-resume.svg)](/imgs/dsh-a4-resume.svg)

恢复动作的细节比"继续"两个字多：通过 `sessionController.resolveAgent()` 在没有发起者的情况下恢复，会话保留其 preset；agent-loop 的恢复会**关闭被中断的回合，并为每个未完成的工具调用写入错误结果**——这样模型看到的是"这些调用失败了"，而不是一段悬空的历史。然后发一条来源为 `session-auto-resume` 的用户消息，约 80 个输入 token，大意是：Host 在你工作时重启了；继续之前先核对被中断调用的结果，别急着重做；当时在跑的子代理也被中断了，不会自己回复，还需要它们的结果就重新委派。

几件它明确不做的事，比做的更该知道：

- **`resume` 下停止 Host 不等于停止工作。** 下次启动会继续。要每次重启都确认，把策略设成 `ask`。
- **subagent 会话从不标记。** 由父 agent 决定要不要重新委派。
- **稳定之后崩溃算稳定。** 进程跑过 `settleMs` 再崩，会被当成正常退出。
- **一个主目录只能有一个 Host。** 共享同一 DSH 主目录的两个进程共享标记和稳定标志；恢复另一个进程正在跑的会话会以 `session/writer-held` 失败。
- **崩溃前一刻才开始的回合可能没标记**，不会被继续，也不重试。

还有一个坑：如果你装过树外的 `@turtle1999/session-auto-resume`，**必须先关掉**。两者注册同一个 `sessionAutoResume` 服务、打开同一个 `session_auto_resume` 存储域。这类冲突在插件生态里会越来越常见，这一版至少把它写进了文档。

## 那 22 条"其他变更"才是骨架

62 条里最长的一节叫"其他变更"，22 条，几乎没有一条是用户能直接看见的。但这一版真正的重量在这里。

**会话存储被拆成了三层。** 新增 `dsh-session-data`（数据结构、`SessionDataService`、内存实现、分叉构造与错误码）和 `dsh-session-data-persisted`（持久化 provider），`Session` / `SessionStore` 迁到 store 包并建在数据服务之上。依赖只有一个方向：store → data → definitions。`Session.create` 之类的接口被弃用，遗留构造器被移除，自定义配置与扩展要按升级指南改。

拆的理由写得比功能还清楚：旧类同时拥有持久日志、折叠消息面、还维护两份手写的增量缓存；数据和请求态都没有独立的存在形态，于是"没有任何东西能把可写数据交给 agent 工厂，也没有哪个测试能在不启动 store 的情况下验证数据行为"。拆完之后 `evaluateState(definition)` 成了通用的状态计算——给一个 `{ key, init, apply }`，数据对象对自己的已提交事件做增量折叠，首次全量，之后只推进新增。同一个定义在同一会话上求值两次，第二次只付增量。

**`ctx.emit()` 的语义变了。** 现在会执行全部监听器，再把同步错误聚合成 `AggregateError` 抛出；异步拒绝记到各自监听器的日志；已被移除的监听器不再参与分发。以前一个监听器抛错会挡住后面的监听器，现在不会了——但这改变了错误处理的写法，相关插件要按升级指南检查。

**`environmentMode` 改名成 `environment`**，就是前面那三种取值。**pi-ai 升到 1.8.0**，主适配器和 OAR 运行时一起，Gemini 支持 `xhigh` 推理等级，DeepSeek 账号与 API 的模型选择器不再列出 Off 档。**目录选择器抽出可复用的 Slot Factory**（`directory.browser`）。**React 模块加载方式可替换**。**构建支持 TypeScript 6 / 7 / tsrs 切换**，当前仍是 6。

还有一条容易被当成工具链细节的：新增了 `dsh-upgrade-plugin` 技能，用来**修复升级后因兼容性要求无法加载的已装插件**。一个仓库愿意专门写一个技能来修自己升级弄坏的插件，本身就是个信号——这版的迁移面不小。

## 一条没被强调的默认值

挂在"其他变更"里的这一句，我认为是整份说明里影响面最广的一条：

> 会话日志不再随模型请求发往未经明确允许的第三方网关；默认仅允许发往 DeepSeek 域名。

这已经不是功能，是**出网策略**。它保护的是数据——会话日志里有什么，用过的人清楚。它也意味着：如果你在用中转、代理或自建网关把请求转给 DeepSeek，这条默认值会挡住日志外发。

同一天相邻的几条修复正好说明中转是被认真支持的场景——"修复 pi-ai 路由可能将网关转发的上游错误误判为不可重试的问题；失败分类现在依据实际 HTTP 响应，限流时也会遵循服务端给出的等待时间"。**一边认真修网关的错误分类，一边默认不让日志流向网关**，这两件事不矛盾：转发请求是一回事，把会话日志一起送出去是另一回事。

用第三方网关的人，升级后建议先确认自己那条链路还通、日志行为是否符合预期。发布说明没有给出改法，这本身也说明它默认不鼓励你打开。

## 冷静看

**先说证据等级。**

- 版本、62 条明细、24 位贡献者、包目录 79→87：来自 GitHub Release 与 contents API 逐个对比 alpha.3 / alpha.4 的 `packages/experimental/`。
- 737 个提交、300 个文件、+4,604 −740：来自 compare API；**300 是返回上限，行数只覆盖这 300 个文件**，真实改动更大，这个数字只能当量级看。
- 三段拆分、worker 线程、帧格式、沙箱执行、协议与安装流程：来自仓库内的设计说明（`.agents/notes/implemented/architecture/2026-11-04-environment.zh.md`、`2026-11-26-environment-runner-selects-handle.zh.md`、`2026-12-01-session-data-service.zh.md`）与各包 README。**这是官方自述，不是第三方复现。**
- 续跑的标记、`settled` 标志、策略与已知限制：来自 `session-auto-resume` 包的 README。
- npm 时间戳、`latest` / `alpha` 标签、engines：12 月 5 日直接读 registry。会变。

**四个判断。**

1. **普通本机用户，收益主要在修复里。** 26 条修复中真正会咬到人的是：回复里 `$` 金额被误排成公式、未闭合 `$$` 污染后续正文；复制助手回复会把"运行中"状态行一起复制走；弱网断线后 Web 客户端卡在重连；iPhone Safari 侧栏终端里中文输入法的空格和标点送不到终端；macOS 窗口未激活时第一次点击只激活窗口。这些不需要任何新功能，升级即得。
2. **想用远端执行的人，这版是起点，但要接受三个前提。** 一是实验性，得显式组合，默认不挂载；二是远端机器必须装 Node `^24.22.3 || >=26.13.1`——**Node 25 被这个范围整个排除**，本地和远端都一样；三是它不是安全边界，`node:vm` 只隔离全局对象，远程代码以守护进程用户权限运行，默认策略是 `danger-full-access`。
3. **插件作者这版有真活。** `Session.create` 弃用、构造方式改为从数据开始、`ctx.emit()` 语义变化、`environmentMode` 改名、目录选择器换 Slot Factory——五处都可能让已装插件加载失败。仓库专门加了 `dsh-upgrade-plugin` 技能，说明它预期到这批坏插件。
4. **想试，别用 `npx @deepseek-ai/dsh`。** `latest` 和 `next` 都还停在 **0.2.2-rc.5**（11 月 18 日，17 天前），默认命令装到的是 0.2.2 线的最后一个候选版，连 0.2.3 都不是。这条版本挂在 `alpha` 标签下：`npx @deepseek-ai/dsh@alpha web`，或者写死 `@0.2.3-alpha.4`。另外 GitHub 发布到 npm 上架之间隔了 5 分钟（22:16 与 22:21）——**发布说明一上线就照着装，有五分钟是装不到的。**

最后是形态。

[![116 天里 50 个 npm 版本，0 个正式版；0.2.2 走到 rc.5 后，0.2.3 的 alpha 线在 11 月 22 日开张，alpha.1 与 alpha.2 相隔 7 小时 41 分](/imgs/dsh-a4-rhythm.svg)](/imgs/dsh-a4-rhythm.svg)

从 8 月 10 日第一个版本算起，116 天、50 个 npm 版本、0 个正式版。这个仓库从不掩饰自己在 alpha 里试东西——前几版更多是把能力一块块接进来（语音、Office 预览、IM），这一版改的是一条边界：**工具在哪个机器上跑。**

判断标准还是那句：别看版本号，看你关心的那条修没修、你要的那个能力有没有默认打开。这一版值得升级的理由，大多数人会在那 26 条修复里找到，而不是在两个新插件里。

## 参考

- [Release v0.2.3-alpha.4 — deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.4)
- [v0.2.3-alpha.3...v0.2.3-alpha.4 完整对比](https://github.com/deepseek-ai/deepseek-harness/compare/dsh-v0.2.3-alpha.3...dsh-v0.2.3-alpha.4)
- [执行环境设计说明（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.4/.agents/notes/implemented/architecture/2026-11-04-environment.zh.md)
- [会话数据服务设计说明（中文）](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.4/.agents/notes/implemented/architecture/2026-12-01-session-data-service.zh.md)
- [环境注册表包文档](https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.2.3-alpha.4/packages/experimental/environment)
- [工具环境包文档](https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.2.3-alpha.4/packages/experimental/tool-environment)
- [会话续跑包文档](https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.2.3-alpha.4/packages/experimental/session-auto-resume)
- [@deepseek-ai/dsh — npm](https://www.npmjs.com/package/@deepseek-ai/dsh)
