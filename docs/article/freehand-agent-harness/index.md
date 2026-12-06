---
title: "Freehand：200 词的提示词，一个 bash，一块让模型自己看账的计量表"
description: "微软研究院开源的 Freehand 只给前沿模型 200 词说明、一个 bash 和一块计量表，11 项设置里全部同时赢分省钱。本文拆它的可编辑上下文、消融数据、弱模型上反而落后的边界，以及「没有沙箱」的真实代价。"
createTime: 2026/12/06 21:20:00
date: 2026-12-06
tags:
  - Agent
  - AI 编程
  - 微软
  - 开源
  - 架构
---

# Freehand：200 词的提示词，一个 bash，一块让模型自己看账的计量表

2026 年 12 月 1 日，微软开源了一个叫 Freehand 的 agent harness，MIT 协议，Python 写的，同时挂上 arXiv 和 PyPI。五天后我打开仓库：2,856 star、214 fork、73 个 open issue，版本号 `0.1.0` 的三个补丁刚发到 `0.1.2`。

一个刚出生的 harness 拿到近三千星，本身不稀奇。稀奇的是它的自我描述：**一段约 200 词的运行说明，一个 `bash` 工具，一份模型自己改的上下文，一块显示上下文、费用和耗时的表。** 别的一概没有——没有 20 个预设工具，没有 plan mode，没有子 agent，默认连自动压缩都关掉了。

它声称在 5 个基准、3 个模型家族、11 项设置里，每一项都同时做到得分最高、成本最低，平均比各自的官方 harness 高 5.1 个百分点、便宜 49%。

这句话如果是宣传，它的价值到此为止。但它后面跟着一篇 31 页、15 张表的论文，论文里有一张消融表：**把 Codex 的提示词和 22 个工具装回同一个循环，分数掉了 2.5–3.8 个点，成本涨了 53–68%。**

那才是这篇东西真正的重量。它不是在说「我的 harness 更好」，是在说「你们写进 harness 的那些预设，本身有价格」。

## 它删掉的四类东西

主流 harness 替模型做的决定，大致能归成四栏。Freehand 把这四栏全部清空：

| 决定 | 常见做法 | Freehand |
|---|---|---|
| 怎么着手任务 | 长系统提示里的规则、工作流、运行时提醒 | 纯描述性的运行说明，不立一条规则 |
| 用什么工具 | 几十个预设计工具 | 一个 `bash`，需要什么自己拼 |
| 命令跑多久 | 固定超时与轮询间隔 | 每条命令自己填超时，可以扔后台 |
| 上下文留什么 | 到阈值自动压缩 | 运行时自己改那份上下文文件 |

量化一下：任务开始前，模型看到的约 0.35K token 和一个工具；一线 harness 的静态前缀是 5.2K–15.1K、工具 20 多个。

[![系统提示和工具定义是每一轮都要重发的固定开销，按 100 轮累计相差约 43 倍（本文绘制）](/imgs/freehand-prefix.svg)](/imgs/freehand-prefix.svg)

*这张图是全文的账本底色。省下的不是 15K 个 token，是 15K 乘以轮数——一段代码任务动不动几十轮，乘完就是几十万。*

值得注意的是它没有走「动态加载工具」那条路。Pi 和后来不少项目做的是把工具集做成按需挂载，Freehand 更彻底：工具集收敛到 1，于是「加载/卸载」这个问题直接消失了。

## 那 200 词到底写了什么

`src/freehand/prompt.md` 全文如下，逐字抄录，一共 202 个词：

```
You are a coding agent. You run inside a minimal framework: one
loop that sends this conversation to you, executes the tools you
call, and appends their results. Nothing else is decided for you.
How you approach the task, how you use your context, and so on are
all yours to manage. We do not restrict how you complete the task;
your goal is to complete it as efficiently and accurately as
possible, giving it your best effort. Tool: bash. Your editable
context is stored in {transcript_path}. The framework writes it
after every turn. You can edit it to remove, shorten or reorganize
anything; if the file changes, your version is what gets sent
next. Good context management should reduce overhead and remove
irrelevant information from the context so you can stay more
focused and do better work. To view an image, add it as
{image_part} to {transcript_path}; you will see it on the next
turn. After each turn the framework appends one line with the turn
number, the current context size, tokens and cost so far, and
elapsed time. When the task is done, reply without calling a tool:
that reply ends the task, so say what was produced and where.
```

拆开看，六句话，没有一句是祈使句式的规矩：

1. **「你是一个 coding agent」**——给身份，不给流程。
2. **「一个循环，把这段对话发给你、执行你调用的工具、把结果追回去，别的都不替你做决定」**——把框架的职责声明成事实，而不是写成规范。
3. **「你的可编辑上下文存在 `{transcript_path}`，每轮之后框架会写它」**——全文最重要的一句，下面单开一节。
4. **「要看图，就往那个文件里插一个 image part」**——多模态也收进文件操作，不需要第二个工具。
5. **「每轮之后追加一行：轮次、上下文大小、到目前为止的 token 和费用、已用时间」**——这就是那块表。
6. **「任务做完就不调工具直接回复，那句话结束任务」**——退出条件也不在框架手里。

对比一下主流系统提示的体量，差别不只是长度，是语气的差别：一个是管理者写给员工的作业手册，一个是贴在房间墙上的设备说明书。手册规定了动作顺序，说明书只告诉你开关在哪。

## 一个 bash 就够，因为记忆也是文件

这是我认为 Freehand 最漂亮的一处设计，也是最容易被读成「又一个极简主义」的一处。

`transcript.json` 就是模型看到的那段对话。它是一个普通 JSON 文件，形如 `{"items": [...]}`，每轮结束时框架原子写盘（写临时文件再 `os.replace`），并记下 sha256。下一轮开始前，框架比对这个哈希：**变了，就把文件内容当成模型的新上下文；没变，就用内存里的副本。**

这意味着模型可以用刚才那条 `bash` 去改它自己的记忆——用 `jq` 删掉几段探索、用 `sed` 把报错换成结论、写个 Python 脚本把六页日志压成三行。它改完之后，下一轮发出去的就是它改过的版本。

[![上下文是磁盘上的一个 JSON 文件，用同一把 shell 就能改写它（本文绘制）](/imgs/freehand-transcript.svg)](/imgs/freehand-transcript.svg)

*三段结构值得注意：模型可改的历史、框架本轮追加的尾部、以及那一行账。尾部永远按原样接在后面，所以模型没法把刚发生的事从记录里抹掉。*

工程上真正费心的是三处保护：

- **哈希没变就不读盘**，避免每轮解析几百 KB 的 JSON；
- **编辑被 API 拒绝**（400，或 422 的内容 schema 错）时，回滚到 `transcript.last_good.json`——上一次被 API 接受的那一版——加一条说明，重跑这一轮，而不是照原样重发；
- **编辑和自动压缩撞上时，编辑优先**：压缩前会再读一次文件，哈希变了就按模型版本发，刚生成的摘要直接丢弃。

一轮下来，谁干了什么其实很简单：

[![一轮里框架只有三条确定性动作，其余五次判断都在模型一侧（本文绘制）](/imgs/freehand-loop.svg)](/imgs/freehand-loop.svg)

*框架负责写盘、执行、记账；模型负责读账、选命令、定超时、改上下文、决定停。唯一被写死的数字是超时的默认值 120 秒和输出的 4 万字符截断——都是安全阀，不是策略。*

每轮追加的那行账长这样：

```
[harness] turn 7 | context 12,345 / 200,000 tokens
        | total in 88,000 (cached 40,000) out 3,200
        | $0.42 | 2.3 min elapsed
```

到这里可以说本文的核心判断了：**「只给一个工具」和「让模型自己管上下文」不是两个设计，是同一个设计的两个面。** 因为记忆被放在文件系统上，改记忆就不需要新工具——它就是 `bash`。反过来，如果上下文是框架内存里的一个数组，你就必须再开一个 `edit_context` 工具，工具集立刻变成 2 个，前缀立刻变长。

Freehand 选的那条路，把「上下文里放什么」从框架的算法问题，变成了模型的写作问题。

而那块表是这套设计的前提，不是装饰。模型要决定「现在该不该删掉前面那段」，它得先知道自己多大、多少钱、还剩多少时间。没有账，自管理就是瞎管——这一点下一节的消融数据直接印证。

## 账：省在哪

后面两张表用缩写，先对一下：**TB 4** = Terminal-Bench 4，**TB-Science** = Terminal-Bench Science，**ALE** = Agents' Last Exam，**Astra** = GPT-6-astra，**Opus 5.5** = Claude Opus 5.5，**Gemini 4C** = Gemini 4 Carbon。

论文给的累计输入 token 对比（同一模型、同一任务）：

| 基准 | 一线 harness | Freehand | 降幅 |
|---|---|---|---|
| OSWorld 2.1（Astra） | 12.66M | 1.11M | −91% |
| ALE（Astra） | 2.70M | 0.59M | −78% |
| TB 4（Astra） | 3.32M | 0.99M | −70% |
| TB-Science（Opus 5.5） | 24.54M | 8.92M | −64% |

分数和成本逐项是这样的（每格是「得分 · 每任务成本」）：

| 基准 | 模型 | Freehand | 第一方 harness |
|---|---|---|---|
| TB 4 | Astra | **57.1%** · $3.12 | Codex 54.6% · $5.88 |
| | Opus 5.5 | **61.9%** · $3.38 | Claude Code 54.9% · $4.91 |
| | Gemini 4C | **57.1%** · $8.76 | Gemini CLI 49.5% · $13.72 |
| TB-Science | Astra | **63.8%** · $7.71 | Codex 58.1% · $12.99 |
| | Opus 5.5 | **55.2%** · $8.16 | Claude Code 54.3% · $12.86 |
| ALE | Astra | **67.5%** · $1.92 | Codex 63.6% · $4.45 |
| | Opus 5.5 | **66.5%** · $1.16 | Claude Code 62.2% · $2.29 |
| OSWorld 2.1 | Astra | **76.2%** · $3.96 | Codex 68.3% · $14.94 |
| | Opus 5.5 | **80.1%** · $2.09 | Claude Code 74.9% · $7.49 |
| AutomationBench | Astra | **49.5%** · $0.56 | Codex 44.8% · $0.89 |
| | Opus 5.5 | **54.4%** · $0.19 | Claude Code 47.9% · $0.27 |

这里有个口径细节，写清楚免得混用：**10 项（Astra + Opus）的均值是 63.2% 对 58.4%，差 4.9 个点；成本 $3.23 对 $6.70，低 52%。** 把 Gemini 那项算进 11 项，均值变成 62.7% 对 57.6%，差 5.1 个点，成本低 49%。README 标题上并排的「5.1 个点 / 49%」和配图里的「$3.23 / −49%」其实来自两个不同的聚合范围，不是算错，但读者容易把它当成同一组数。

耗时也是同一方向：10 项均值 31.7 分钟对 33.0 分钟，受控并行重跑时其它 harness 慢 17–62%。

## 消融：拆开看，到底哪一部分在起作用

榜单只能说明「这套组合赢了」。要回答「靠的是什么」，得看它自己拆自己：

[![把提示词和工具装回同一个循环，分数下降、成本上升（本文绘制）](/imgs/freehand-ablation.svg)](/imgs/freehand-ablation.svg)

*两个面板的共同方向很清楚：向右是更贵，向下是更差。最有信息量的是最左边那对点——同样的分数，成本差 19%。*

| 变体 | ALE 分数 · 成本 | TB 4 分数 · 成本 |
|---|---|---|
| 完整 Freehand | 67.5% ± 0.4 · $1.92 | 57.1% ± 3.0 · $3.12 |
| 去掉自管理（改回阈值压缩） | 67.7% ± 1.0 · $2.28 | 56.8% ± 2.1 · $3.35 |
| 加回 Codex 提示词与工具 | 63.7% · $3.23 | 54.6% · $4.78 |
| mini-swe-agent（单 bash，30 秒超时） | — | 53.7% · $4.21 |

三个结论，逐条说：

**第一，分数主要来自「策略自由」，不是来自「工具更好」。** 把 Codex 的提示词和工具装回去，ALE 掉 3.8 个点、成本涨 68%，TB 4 掉 2.5 个点、涨 53%。注意这是同一套循环、同一套接口，只换了提示词和工具——变量的确是「预设本身」。

**第二，成本主要来自「前缀不重发」。** 恢复专用工具后，ALE 的累计输入 token 从 0.59M 回到 1.33M。

**第三，上下文自管理主要省的是长视野的钱，不涨分。** 换成阈值压缩后，ALE 成本 +19%、TB 4 +7%，分数在统计噪声内不变。这一条最反直觉，也最诚实：**模型自己编辑历史，买到的不是能力，是账单。**

它用得多不多也有数据。论文统计了编辑行为在各基准上的出现率：

| 基准 | 任务规模 | 编辑过上下文的任务占比 |
|---|---|---|
| AutomationBench | 约 14 轮 | 0.2% |
| Terminal-Bench Science | 长视野 | 58.6%–64.3% |
| OSWorld 2.1（GUI） | 长视野 + 截图 | 77.8%–91.7% |

短任务里它几乎不动手——0.2% 意味着模型自己判断「这点上下文不值得整理」。这是「放手」和「放任」的区别：不是让模型随便折腾，而是让它在有账可看的情况下自己决定什么时候值得折腾。

两个案例把这件事说透了：

- **microarch-modeling**（TB-Science）：Codex 的上下文单调涨到 241.6K；Freehand 中途六次重置子任务，峰值只有 48.7K，成本 $8.60 对 $25.13，低 66%。
- **ctr-optimization**（TB 4）：Freehand 给一次编译设了 24 分钟的超时，等它跑完，全程 42 次调用、$2.28；mini-swe-agent 因为硬编码 30 秒超时，只能反复轮询，334 次轮询、403 次调用、$70.77。同一个 bash，差 12 倍。

那个 30 秒超时不是孤例：论文说它在 TB 4 的 63 个任务里有 38 个（60%）被打断。**「只有一个工具」本身不值钱——mini-swe-agent 也只有一个，但它的超时是写死的。值钱的是把「等多久」也交出去。**

还有一处意外发现值得单独提。论文试过只把 Codex 的系统提示换进来、循环和接口都不动：结果在一个良性的结构生物学任务 zdock 上，**10 次运行全部在首轮被误拒**；未修改的 Freehand 是 10 次全部通过。那条提示里并没有生物安全条款。也就是说，重型提示词的作用不止是效率——它会移动模型的拒绝边界。写进 prompt 的每一句流程和合规话术，都在改变模型对这个任务的判断。

## 冷静：这几个数字撑不起的结论

论文的说服力比多数厂商榜强，因为它做了几件对的事：跑在 Harbor 上、用仓库里的官方 adapter、同一批机器同一 API 端点、关掉流式与 `prompt_cache_key`（避免缓存命中差异）、成本一律按统一的平价 $10/$1/$50 计。这些是可比性设计，不是营销。

但它仍然是自测，而且有几条边界必须自己拎清楚。

**方差。** TB 4 每项 5 轮，标准差 ±3.0；ALE ±0.4。这意味着单看 TB 4 上 2.5 个点的差距，不能下结论。真正撑住论文的是「11 项同时分数更高且成本更低」这个联合事实——噪声很难同时往一个方向偏 11 次。

**成本口径。** 平价 $10/$1/$50 是统一的假设价，不是你的真实账单；缓存命中率、峰谷价、批量折扣都会改变绝对数字。DeepSeek V4.1 Flash 是自托管，没有公开牌价，论文索性不比它的成本。

**任务类型。** 五个基准全是「一个任务、一次交付、有验证器」。没有跨天的项目、没有多人协作、没有 code review、没有「半年后还要维护这段代码」。真实工作里，模型自己删掉上下文的风险恰恰出现在这些场景：它删掉的可能是你今天下午还要用的约束。

**弱模型反转，这是最重要的边界。** 同一份 Table 4，把模型换成弱一档，符号就翻过来了：

[![同一档能力下 Freehand 反而落后 5 到 7 个点（本文绘制）](/imgs/freehand-crossover.svg)](/imgs/freehand-crossover.svg)

*只有 TB 4 一个基准，不能外推到别的基准；但方向足够明确：放手是不是划算，取决于谁在接手。*

GPT-6 Sol 上是 Codex 领先 5.7 个点，Claude Sonnet 5.5 上是 Claude Code 领先 6.7 个点，DeepSeek V4.1 Flash 上是 DeepSeek Harness 领先 5.1 个点。Freehand 自己在 README 里写得很直白：这是给前沿模型用的，用弱模型时该模型的第一方 harness 可能更合适。

这条给「苦涩的教训」补了个前提。教训说的是通用方法最终会赢过人为知识——但「最终」的前提是算力与能力足够。不够的时候，写进去的知识仍然是净收益。**所以这不是「谁更先进」的问题，是「你的模型配不配得上这份自由」的问题。**

**最后是没有沙箱。** Freehand 的安全模型是一句话：边界你在外面划，边界之内一切由模型决定。具体代价有六条，都写在 `docs/security.md` 里，没有一条是修辞：

- 命令以你的身份运行，能读你的 SSH key、用你的云凭据、访问你的网络，**执行前不询问**；
- 唯一的拦截点是 `pre_bash` 钩子，要自己写；
- 仓库内容算不可信输入，`AGENTS.md` 和项目技能只在信任过的目录里加载，但模型照样会读它要读的文件，提示注入后能做任何命令能做的事；
- 会话记录是纯文本，里面可能有命令打印出来的密钥；
- `/undo` 是便利，不是备份：`.gitignore` 里的文件、超过 1 MB 的文件、`node_modules` 之类目录、工作目录以外的改动，都不在覆盖范围；
- 浏览器界面监听 127.0.0.1，带着那个地址的人就能以你的身份跑命令。

再叠加产品状态：Alpha、桌面安装包未签名（macOS 要手动 `xattr -cr`）、只支持 macOS 和 Linux、原生 Windows 还没到。想要审批流和审计轨迹的人，这一版直接不适用。

## 该不该用

三个问题问完，基本就定了。

**你的模型在前沿档吗？** 是，这套设计才成立；不是，先用该模型自己的 harness，等它换代。

**你的任务长到需要管上下文吗？** 都是十几轮的小活，那块表和自管理几乎不触发（AutomationBench 只有 0.2%），你付出的只是「没有确认提示」的风险。

**你能给它一个容器吗？** 能，边界问题就解决了；不能，这个 alpha 阶段的东西不适合直接跑在你日常的机器上。

抛开用不用，有三件事值得借走，跟换不换 harness 无关：

1. **把静态前缀当乘法看。** 每次加一个工具、加一段提示词，都乘以轮数。评估一个 harness 时，「系统提示多少 token」比「支持多少工具」更该进表格。
2. **把记忆做成文件，而不是接口。** 记忆一旦是可读写的文件，模型就能用最通用的工具去整理它，你也不用为「改上下文」发明第 21 个工具。
3. **给模型看账。** 想让它做资源决策，就得先让它看见资源。上下文大小、缓存命中、当前花费、已用时间——这四样是决策输入，不是给用户看的仪表盘。

## 接上一篇的判断

11 月我在这站上写过一篇 [Pi 与 DeepSeek Harness 的对比](/article/pi-vs-deepseek-harness/)，结尾给的预测是：下一阶段 harness 的差异不在「支持多少工具」，在「多快能把无关工具摘出上下文」。

Freehand 把这道题答得更狠：不用摘，因为只剩一个。真正要摘的不是工具，是历史。于是问题变成新的一个——**谁来决定摘、依据什么决定。**

它的答案是把这两件事都交出去：模型决定，依据是那块表。这个答案目前只有一种条件下被验证成立：前沿模型、单次交付、有验证器、跑在容器里。条件之外，官方自己承认会输。

值得留意的是它验证问题的方式：不是再造一个更聪明的壳，而是把壳的设计假设逐条拆成可消融的变量，然后给出「装回去会怎样」的数字。这个做法比结论更值得学——**当你不知道某个预设该不该留时，把它拆掉跑一遍，比争论它有没有用便宜得多。**

## 参考

- [microsoft/FreeHand](https://github.com/microsoft/FreeHand)
- [Freehand: The Bitter Lesson Comes to Agent Harnesses（arXiv:2612.02442）](https://arxiv.org/abs/2612.02442)
- [项目主页](https://microsoft.github.io/FreeHand/)
- [运行时说明：`src/freehand/prompt.md`](https://github.com/microsoft/FreeHand/blob/main/src/freehand/prompt.md)
- [配置与可选的自动压缩：docs/config.md](https://github.com/microsoft/FreeHand/blob/main/docs/config.md)
- [安全模型：docs/security.md](https://github.com/microsoft/FreeHand/blob/main/docs/security.md)
- [基准复现方式：docs/benchmarks.md](https://github.com/microsoft/FreeHand/blob/main/docs/benchmarks.md)
- [在容器里运行：docs/container.md](https://github.com/microsoft/FreeHand/blob/main/docs/container.md)
- [更新日志](https://github.com/microsoft/FreeHand/blob/main/CHANGELOG.md)
