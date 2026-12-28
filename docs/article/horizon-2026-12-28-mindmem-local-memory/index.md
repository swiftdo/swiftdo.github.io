---
title: "DSH 记忆插件 MindMem：v1.0.0 默认明文存储"
description: "整理 MindMem 官方 README、使用指南与发布记录：这款 DeepSeek Harness 记忆插件把记忆存在本地 SQLite，按工作区隔离，v1.0.0 不含加密。"
createTime: 2026/12/28 21:56:13
date: 2026-12-28
tags:
  - DeepSeek
  - DSH
  - 记忆插件
  - SQLite
---

# DSH 记忆插件 MindMem：v1.0.0 默认明文存储

MindMem 是作者 zhiruiai 为 DeepSeek Harness 写的长期记忆插件。它把项目约定和对话原话存进本机 SQLite，供新会话回查。本文按官方 README、使用指南与发布记录，整理它的功能、安装命令、加密选项与已知限制。

[![MindMem 官方 README 顶部原图：标题为 MindMem，副标题 Long-term memory for DeepSeek Harness，标注 Local-first、Source-linked、Private](/imgs/horizon-2026-12-28-mindmem-local-memory-mindmem-hero.png)](/imgs/horizon-2026-12-28-mindmem-local-memory-mindmem-hero.png)

*图 1　官方仓库 README 的展示图，标注 Local-first、Source-linked、Private 三项特征。图片来自 zhiruiai/dsh-livo-mind-mem-plugin 仓库 main 分支的 docs/mindmem-hero.png，英文文案。*

## 插件做什么

README 把 MindMem 定义为 DeepSeek Harness（下称 DSH）的长期记忆插件。它是独立的 TypeScript 实现，借鉴了 Livo 团队 MindMem 论文的思路。README 写明它没有复现论文训练的专用选择器，回答时沿用 DSH 里已经选好的模型。

[![MindMem 官方 README 架构图：DSH session 经本地 SQLite 保存状态与来源，检索器按范围回查证据交给 DSH 模型回答，底部标注可选的 X25519 与 ML-KEM-768 密钥保护](/imgs/horizon-2026-12-28-mindmem-local-memory-mindmem-architecture.png)](/imgs/horizon-2026-12-28-mindmem-local-memory-mindmem-architecture.png)

*图 2　官方 README 的工作原理示意图，四段依次为 DSH 会话输入、本地 SQLite、证据回查、DSH 模型作答。图片来自同一仓库的 docs/mindmem-architecture.png，图内文字为英文。*

README 列出的行为有以下几项。

- 按工作目录分开存约定。 在同一个记忆库里，前端目录读到的 `pnpm test` 和后端目录读到的 `pytest -q` 互不影响。记忆按用户、工作区和角色划分作用域，Web 与 RPC 在缺少稳定身份时默认按会话隔离。
- 更新与追溯。 当前值改掉后，历史来源另行保存。回查时插件核对更正、撤回与有效期，并保留说话人署名。新增的“流程记忆”默认关闭，连续两次报告成功后由用户决定是否采纳为检查项。
- 原生命令直接读写。 `/mindmem set`、`get`、`forget` 等命令不调用模型，也不执行存下来的命令文本。README 的演示用六次独立的 DSH 启动，模型请求为 0。
- 记忆与向量分开。 基础读写不需要向量数据库，也不需要额外的模型密钥。中文语义检索和原话回查是可选项，需要兼容 OpenAI embeddings 的服务，或者仓库自带的 CPU 嵌入服务。

## 安装与基本用法

官方 README 给出两种路径，另外附了一条在临时环境里试用、不影响现有 DSH 配置的命令。

从插件索引安装正式版。 在 DSH 的“插件”页启用“自定义插件索引”，在“发现”页添加下面的地址，再搜索 MindMem，核对作者 `zhiruiai`、版本 `1.0.0`。索引文件由作者维护在仓库里。

```text
U=https://raw.githubusercontent.com
N=dsh-livo-mind-mem-plugin
IDX=$U/zhiruiai/$N/main
IDX=$IDX/docs/plugin-index.json
echo "$IDX"
```

README 在这一步给的是一条完整的索引网址，仓库是 `zhiruiai/dsh-livo-mind-mem-plugin`，文件在 `docs/plugin-index.json`。上面的五行按公众号代码区行宽拆开，`echo` 拼出的就是原地址。

发布页 v1.0.0 同时提供插件包和 `.sha256` 校验文件。指南要求先用 `shasum -a 256` 一类命令核对哈希，再在包所在目录用 `dsh plugin` 的 `add` 命令以 `file:` 方式安装。示例用的是 `headless` profile，Web 端换成 `web`。

在临时环境试用。 指南列出的前提是 Node.js 24、Git、DSH 和 pnpm。仓库已经带有编译产物，下面的命令对应 macOS 与 Linux 的 Bash，Windows 版在指南里另用 PowerShell 给出。

```bash
R=https://github.com/zhiruiai
N=dsh-livo-mind-mem-plugin
git clone --depth 1 $R/$N.git
cd $N
export DSH_HOME="$(mktemp -d)"
dsh headless --dump-config \
  >/dev/null
P="$PWD/headless-admin.patch.yml"
dsh plugin --profile headless \
  add "link:$PWD"
dsh headless --patch "$P" \
  "/mindmem set test = npm test"
dsh headless --patch "$P" \
  "/mindmem set test = pnpm test"
dsh headless --patch "$P" \
  "/mindmem get test"
```

前两行把指南里的克隆地址拆成变量 `R` 与仓库名 `N`，`P` 是补丁文件路径的简写。其余拆行处都补了反斜杠，命令与指南一致。

最后一条应输出 `pnpm test`，第二条写入覆盖了第一条。指南的隔离检查是进入 `docs` 目录只重跑 `get`，应返回 `No memory for test`，回到仓库根目录再查原值仍在。关闭终端会结束当前配置选择，临时目录仍然保留。

## 今天是文档更新，v1.0.0 仍是正式版

MindMem 在 12 月 28 日更新了 README 与两张说明图。当天仓库的提交说明包括新增展示图、架构图与双语指南，以及把测评报告里的模型名称改为 qwen 3.5 27B 与 GLM5.3flash。仓库活动记录里，北京时间 13:03 的推送是当天最近一次。

这个仓库的 v0.13.0-rc.9 到 v0.13.0-rc.13 五个预发布标签，Releases Atom 都标着 12 月 28 日 05:06 UTC 附近的更新时间。各标签发布页显示的发布时刻则是 12 月 11 日 17:42 UTC 到 12 月 12 日 01:07 UTC。

这批预发布的说明把它们写成 MIT 许可的 TypeScript 插件，测试和验证在 DSH 0.2.2-rc.1 与 0.2.2-rc.5 上进行。以下数字摘自各版本的发布说明，均为项目方口径。

- 自动化与行为检查。 rc.13 记录 254 项自动化测试通过，两个 DSH 版本在无界面命令行、认证后的 Web/RPC、持久化、撤回与删除等检查中通过 12 组共 104 项。
- 中文场景问答。 同一份 96 场中文场景，rc.13 配本地 Qwen 记录为 76 比 70，rc.10 在中途改为 62 比 63。比较对象是 Mem0 OSS 3.3.1 的原文模式，rc.10 说明里的 62 分低于对方。
- 保留场景。 rc.13 的对照表里，8 场保留场景在真实 DSH 里由 qwen 3.5 27B 作答并开启 Mem0 原生抽取，RC13 答对 4 场，Mem0 答对 7 场。说明原文写明在托管回答准确率上仍有差距。

README 当前把仓库版本标为源码 `1.1.0-rc.17`，需要 Node.js 24 或更高版本。“版本”一项写明插件索引里安装的是 v1.0.0。索引文件里，v1.0.0 与一批 RC 版本标注适用的 DSH 范围是 `>=0.2.2-rc.1 <0.3.0`。

## 加密选项与官方自测数据

README 的隐私提示写明，数据库和备份默认包含明文，正式版 v1.0.0 不带加密功能。本地加密只存在于 Windows x64 的预览构建里，已有库需要显式迁移。

预览构建有三种模式。`off` 默认明文；`local` 用 AES-256 加密数据页，密钥由当前 Windows 用户的 DPAPI 保护；`pq` 在同样的数据页加密之上用 X25519 与 ML-KEM-768 混合保护密钥，并保留离线恢复私钥。

[![三种版本各自的数据库形态：v1.0.0 与源码候选版 rc.13 为明文 SQLite，Windows x64 加密预览构建分 off、local、pq 三种模式](/imgs/horizon-2026-12-28-mindmem-local-memory-fig1-modes.svg)](/imgs/horizon-2026-12-28-mindmem-local-memory-fig1-modes.svg)

*图 3　据 README“配置与隐私”、隐私与加密文档与平台说明整理。插件索引安装的 v1.0.0 不含加密选项。*

加密文档的本地候选版环境是 Windows x64、Node.js 24 和 DSH 0.2.2-rc.5，并注明已有明文库需要显式迁移。加密测试记录给出以下自测数字，均为项目方口径。README 末尾的问答与检索对照同样来自项目方。

- 单进程轮换模式下，后量子模式开库 P95 为 34.35 毫秒，比本机加密的 32.03 毫秒多 2.31 毫秒；双进程同时启动时增量为 0.98 毫秒。
- 叠加八个 Web 会话持续读写时，两种加密模式的开库 P95 相差约 0.10 毫秒；合并三轮常驻 Web 数据后，端到端读写 P95 比旧包高 5 到 8 毫秒。
- README 列出的问答对照使用每批 24 题、两批共 48 题：qwen 3.5 27B 作答时 MindMem 首答正确 21 题，Mem0 Top 5 为 12 题；GLM5.3flash 作答时分别是 38 题和 35 题。README 注明样本较小，结论只适用于本轮设置。
- PerLTQA 的 8,593 道中文公开题上，MindMem RC8 有 5,566 次的标注原文排在第一，Mem0 原文模式为 4,330 次。README 注明这项测试衡量检索，开发时看过题目，多人对话的前两条命中率仍落后。

## 官方注明的许可证与操作限制

- 许可证。 从 `0.13.0-rc.46` 起采用源码可用许可 MITNC-1.0，全文写在仓库 LICENSE 文件里。第 2 条把 Anthropic 及其关联方列为排除对象，包括由其运营的抓取、训练与评测系统。README 写明此前已发布的 MIT 版本保留原有许可，不受此次变更影响。
- 删除范围。 README 警告，默认执行 `/mindmem forget test` 会删除该字段和同源字段，还会清空当前用户、当前角色截至删除时的全部对话引文与经历，其他话题也在内。保留独立原话的选项仅限源码候选版 `1.1.0-rc.17`。
- 数据流向。 插件沿用 DSH 的模型，远程回答模型可能收到问题和原话，向量服务可能收到候选记录。README 写明全本地运行要选用本地模型，并关闭向量检索或改用本地向量服务。
- 存储位置。 默认数据库为当前 profile 下的 `mind-mem/memory.sqlite`，可在配置里改用其他路径。加密功能只在 Windows x64 预览构建提供，恢复私钥与备份需要分开保管。
- 来源口径。 README 与发布页没有说明与 DeepSeek 官方存在关联，索引文件描述写明由作者维护。存储、加密与测评数字均来自项目方文档。

## 参考

- [MindMem 仓库 README（zhiruiai/dsh-livo-mind-mem-plugin）](https://github.com/zhiruiai/dsh-livo-mind-mem-plugin)
- [MindMem 使用指南 docs/guide.md](https://github.com/zhiruiai/dsh-livo-mind-mem-plugin/blob/main/docs/guide.md)
- [数据库加密与恢复 docs/privacy-encryption.md](https://github.com/zhiruiai/dsh-livo-mind-mem-plugin/blob/main/docs/privacy-encryption.md)
- [加密测试记录 docs/encryption-results.md](https://github.com/zhiruiai/dsh-livo-mind-mem-plugin/blob/main/docs/encryption-results.md)
- [MindMem LICENSE（MITNC-1.0）](https://github.com/zhiruiai/dsh-livo-mind-mem-plugin/blob/main/LICENSE)
- [Releases Atom（v0.13.0-rc.9 至 rc.13 标着 2026-12-28 的更新时间）](https://github.com/zhiruiai/dsh-livo-mind-mem-plugin/releases.atom)
- [MindMem v1.0.0 发布页（2026-12-21）](https://github.com/zhiruiai/dsh-livo-mind-mem-plugin/releases/tag/v1.0.0)
- [DeepSeek Harness 官方仓库](https://github.com/deepseek-ai/deepseek-harness)
