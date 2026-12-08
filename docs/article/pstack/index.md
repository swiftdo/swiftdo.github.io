---
title: "pstack：60 个技能在教 agent 少写代码，作者说「要快，先扎进去」"
description: "Lauren Tan 把 Cursor 内部在用的工作流开源成 pstack：60 个技能、22 条剧本、24 条原则。本文拆它的倒金字塔、剧本路由、证据分级与 TLA+ 落点，也写 token 成本和「文字规则靠模型自觉」这些该冷静看的部分。"
createTime: 2026/12/08 15:20:00
date: 2026-12-08
tags:
    - Agent Skills
    - pstack
    - Cursor
    - Claude Code
    - 开源
---

# pstack：60 个技能在教 agent 少写代码，作者说「要快，先扎进去」

凌晨一点，你打开一个 agent 交上来的 PR。八百多行，CI 全绿，描述写得比你自己动手时还周全。往下读三十行，撞见三处它自创的兼容层、两处没人要过的抽象。你合不上，也不甘心关掉，只好让它在列表里躺到周一。

这种关卡 Lauren Tan 不陌生。她的结论不太好听：**问题不在模型不够聪明，在于我们把产量当成了唯一的指标。** 一个 agent 一次交八百行，整条链上就没有任何一层结构在替你挡错——剩下的只有你的一双眼睛，而眼睛是跟不上的。

pstack 是她就这个结论写的补丁集。它在 `cursor/plugins` 仓库的 `pstack/` 目录下，不是独立仓库；`plugin.json` 里版本 `0.15.51`，MIT 许可，版权署名 Lauren Tan。作者自述在 Meta、Netflix、Cursor 写过几百万行代码，同时在 React 核心团队维护 React Compiler。

仓库里数得出来的东西：

| 项目 | 内容 |
|---|---|
| 位置 | `cursor/plugins` 仓库的 `pstack/` 目录 |
| 版本 | `0.15.51`（2026-12-08 读 `plugin.json`） |
| 内容物 | 36 个工作流技能 + 24 条原则 + 22 条剧本 + 2 个子代理 |
| 许可 | MIT，Copyright 2026 Lauren Tan |
| Cursor 安装 | `/add-plugin pstack` |
| Claude Code 安装 | `/plugin marketplace add cursor/plugins` → `/plugin install pstack@cursor-plugins` |
| 跨 harness 代价 | 命令加 `pstack:` 前缀；依赖 Bugbot / Automations 的步骤被标 `Skipped in Claude Code` |

如果你只记一件事：**pstack 不教模型写更多代码，它重新分配「力气该花在哪」——能变成结构和检查的，绝不写成文字；只能靠人眼看的，留到最后。** 下面每一节都是这句话的推论。

## 她反对的不是模型，是「吞吐」

README 里那段话不像产品文案，像一句憋了很久的抱怨：

> there's a growing sense that ai writes too much slop code. i agree. i don't want to ship like a team of twenty slop artists. throughput without quality is not a goal i aspire to. if you want to go fast, go deep first.

最后半句值得停一下。「如果你要快，先扎进去」——这跟 2025 年那批 agent 产品的默认叙事正好反着。那时的叙事是「并行开十个，吞吐翻十倍」，听上去像一门生意；可这笔账经常是亏的：设想一个 agent 出活快三倍，你审它慢五倍，净收益就是负的。吞吐涨了，合并没涨，多出来的东西全堆在审查队列里——那才是大多数团队真正卡住的地方。

所以她的排序是先信任、后并行：

> pstack gives you fearless parallelism. when you can go deep on one agent and trust it to write good, verifiable code, you can truly parallelize with confidence.

这句话把并行从手段挪到了结果的位置。你得先敢信一个，才配开十个。

理解了这层，那些技能名就不像禁欲清单了，每个都对应一种具体的翻车：`/interrogate` 治「模型自己说没问题」，`/benchmark-checklist` 治「快了 30%」这种没有前提的数字，`/no-comments` 治那些替烂代码解释绕路的注释。

## 力气该花在哪：一个倒过来的金字塔

她把这个主张画成了一个倒金字塔。宽度代表该投多少力气，不是重要程度。

[![pstack 的倒金字塔：代码结构最宽在最上，人工审查最窄在最下，宽度代表该投的力气](/imgs/pstack-pyramid.svg)](/imgs/pstack-pyramid.svg)

从上到下四层：**代码结构**（架构、类型与不变量、边界）→ **静态分析**（lint、测试、CI、TLA+ 这类形式验证）→ **文字规则**（注释、规则档、AGENTS.md、技能正文）→ **人工审查**。

判词是「大部分力气放最上面，最少的放最下面」。这条判断站得住，因为 agent 天生走最省事的那条路：**与其事后喊它「记得校验入参」，不如把校验做成它绕不过去的类型。**

举个最常见的对照。你把「所有外部数据必须校验」写进 `CLAUDE.md`，第一次它做了，第三次它忘了，第五次它自己发明了一个 `any` 绕过去。你把它换成边界处的一次 schema 解析，函数签名只接受解析后的类型——**它不是变乖了，是没得选了。** 这就是「结构优先于文字」的全部意思：不给模型留犯错的空间，比反复叮嘱有效一百倍。

第二层便宜且见效快，能拦住你想得到的错。第三层最尴尬，是那种「写进规则档里，下次它还是会忘」的东西，所以她的态度是克制：能用 lint 表达的，别去 CLAUDE.md 里加一段。第四层最惨，因为人读 agent 产出的速度永远追不上 agent 产出的速度——那不是纪律问题，是带宽问题。

这个金字塔不是某个技能，而是整套东西的排序原则。它同时解释了两件事：为什么 `/correct` 的修复顺序是「架构 → 类型 → 带修法的 lint 报错 → 测试 → 文档」，以及为什么 24 条原则里有一条直接叫 `principle-encode-lessons-in-structure`——**同一条指示你写第二遍时，就该把它变成检查。**

## 入口只有一个技能，它干的是「选剧本」

pstack 只有一个入口，`/poteto-mode`。它的工作方式朴素到接近无聊：

[![poteto-mode 一次运行：请求 → 选剧本 → 步骤抄进 todo → 调技能与子代理 → 带证据的回复](/imgs/pstack-routing.svg)](/imgs/pstack-routing.svg)

读请求，从 22 条剧本里选一条，**把这条剧本的步骤逐字抄进 todo list**，每步需要时再读对应技能的正文，最后给一条带证据的回复。

「逐字抄」这个细节比看上去重要。它把技能正文里写好的顺序，变成一个你能看见、也能中途打断的待办列表；而不是让模型回去回忆「我该做几步」。你敲完一句话，五六个 todo 项就浮出来——**那一刻你已经知道它打算怎么干，它撒不了谎。**

22 条剧本的粒度也比想象中细：

| 剧本 | 干什么 |
|---|---|
| investigation / bug fix / perf | 只读查清、复现后修、对着基线优化 |
| hillclimb | 围绕单个指标反复假设—测量—保留，一次只收一个胜出的提交 |
| runtime forensics / trace forensics | 从探针，或已经从机器上抓下来的 cpuprofile、heap snapshot 反推 |
| feature / refactoring / prototype / visual parity | 新行为、保行为改结构、一次性原型、像素级对齐 |
| babysit / shipping / autopilot-stack / autopilot-full | 把 PR 或整条栈推到可合并，验完再落 |
| opening a PR | 每条剧本的最后一步都调它 |

`hillclimb` 和 `autopilot-*` 这两条最能说明它的野心。前者是科学方法循环：提假设、量前后、只保留赢的那一次，每个被接受的胜出配一个提交。后者是流水线：一个 PR 一个 owner，独立的 PR 并行跑到合并，每改一次补丁就重验一遍。这已经不是补全工具的思路了。

技能正文里还压着一组不讲情面的硬规矩（`Non-negotiables`）。比如第一条回复必须先复述目标和最小改动；比如派任何子代理，kickoff 的第一行必须是 `Read <path>/worker.md before anything else.`，理由是「操作者的规则只存在于斜杠命令加载的技能里，不这样传不过去」；比如只要你测了一个数字，就得先过 `benchmark-checklist`；比如 PR 状态的问题走 `babysit` 剧本，别用 Cursor 内置那个。

读仓库时还撞见一处很像作者性格的一致性：README 和技能正文全部小写，几乎不用破折号，不拿冒号当连接词。这不是排版洁癖。`poteto-mode` 给回复定的规则就是不写长破折号、不拿冒号当连接；`/unslop` 又有三十多条去 AI 腔的条款。**她把自己写文档的方式，先按自己的规则过了一遍。**

## 一条剧本读起来像手术流程

抽象地讲机制容易虚，直接翻 `bug-fix.md`。开头两句是全套东西里我最愿意转述的：

> Be scientific. Every shipped line traces to runtime evidence.
>
> Belt-and-suspenders that "might help" is a hypothesis, not a fix. It does not ship.

「保险起见加一层」不算修复，算假设，不许上线。换成日常说法：**不许用「加了 try/catch 之后没再复现」结案。** 六步，以及每一步该留下什么：

| 步骤 | 要求 | 留下什么 |
|---|---|---|
| 1 复现 | 自己在同一套环境里复现，必要时合成触发条件或加探针 | 一段能稳定重现的输出 |
| 2 定位 | 列候选假设，二分排除，每轮取切掉最多问题空间的那一刀 | 存活下来的机制，附运行时证据 |
| 3 定方案 | 跨函数边界就先 `architect`；实现派给子代理 | 一份具体到范围的改动说明 |
| 4 验证 | 在同一套环境上验证原复现通过。「无法判断」和「换了个环境」都不算通过 | 修复前后的输出，逐字贴 |
| 5 落提交 | 让失败的复现排在修复之前进 git 历史 | 一个能自己讲清故事的提交序列 |
| 6 收尾 | 调 `opening a PR` | 一份 PR |

第 5 步值得单独拎出来。它把「先写失败的测试」从个人习惯升级成了**历史顺序**：读提交的人先看到「这样会坏」，再看到「这样修好了」。这比在 PR 描述里写一句「已修复」结实得多，因为前者可复查，后者只是声明。

第 2 步里还有个不起眼但很实用的句子：卡住时加日志、加探针，把程序状态读出来，而不是猜。听起来像废话。可 agent 最常犯的错，就是在没有观测的情况下连着提交三次「试试这个」。

## 最狠的一条规矩：证明到哪一级，就报哪一级

pstack 里最不像提示词工程的部分，是它对待「证明」的方式。`/blast-radius` 的任务不是列一张风险清单，而是找出**这次改动之所以安全的那个关键事实**，然后跑代码把它证明出来。

[![证据五级台阶：只是声称、指出代码行、推演排除、跑脚本证明、在应用里复现](/imgs/pstack-evidence.svg)](/imgs/pstack-evidence.svg)

证明分五级，报告里必须标明停在哪一级。到不了，就写「未证明」。

这三个字是整套东西里最值钱的输出，因为它是唯一一个模型不会顺口说出来的结论。默认情况下，一切都会以「应该没问题」收尾；要求它标注证据等级，等于逼它把自己的不确定摊在桌面上——你一眼就能看出这份「安全」是推演出来的，还是跑出来的。

输出结构也挺克制：改动到底做了什么（包括 diff 没写明的部分）→ 那个关键事实及证明等级 → 每条风险的触发方式、`file:line`、可能性与代价 → **已经排除的风险** → 合并前最值得跑的那一个检查。

最后一项是关键。多数「影响面分析」只告诉你哪儿可能坏，于是你哪儿都不敢动；只有把排除掉的那些也写出来，人才敢合。

## 测试够不到的地方，交给 TLA+ 和一条能重跑的技能

`/create-formal-verification-skill` 治的是一类具体的绝望：并发、重试、状态机、解析器。测试只能覆盖你想得到的顺序，而 bug 长在你没想到的那一种。

它的做法是找出出错代价最高、测试最难覆盖的那段代码，用合适的工具证明**一条性质**，然后在项目里生成一个能重跑的 verify 技能。规矩很硬：

- 每条性质都要在**故意改坏的代码**上失败一次，证明这个检查本身有效；
- 发现代码违反性质时如实报告，不削弱模型，也不擅自改产品代码；
- 事件顺序类问题默认用 TLA+；对所有输入的正确性，用直接跑在代码上的验证器。

配套的 `/statechart` 把模型画成 Mermaid 状态图，规则被违反时给出到达违规状态的最短路径。本机需要 `tla2tools.jar`（TLC v1.7.4）和 Java 21，缺了就停下让你去下，不硬跑。

这一层最容易被当成花架子，可它恰好落在倒金字塔的第二层：**形式验证属于静态分析，属于该投力气的那半边。** 而且它留下的东西比一段说明文字耐用——模型文件、verify 技能、跑得起来的命令。半年后代码改了，`/maintain-formal-verification-skill` 会把模型重新对齐，再判断每个失败到底是「模型过时」还是「代码真有 bug」。

这个区分比它听起来重要。代码变了而模型没变的时候，检查可能照样通过——**它验证的是一份已经不存在的代码。**

## 24 个名字，就是 24 个方向盘

24 条原则分五组（core、architecture、verification、delegation、meta），每条正文只有十几行。它们的主要用法不是让模型自己去读，而是给你一个能随时拧的方向盘：

```text
/principle-fix-root-causes
/principle-attack-the-premise
/principle-subtract-before-you-add
```

模型跑偏时，你不用重讲一遍任务，报一个名字就够。挑三条最能代表这套东西气质的：

- **Attack the Premise.** 两个共享同一前提的修法，都栽在同一个验收上，就别写第三个。把前提写下来，直接验证它。
- **Prove It Works.** 宣布完成之前，对着真实产物验证：跑功能、读真实的值、看 diff。「能编译」不算。
- **Never Block on the Human.** 想问「要不要做 X」而 X 可撤销时，先做，再展示结果，让人事后纠正。确认只留给不可逆的动作。

最后这条和技能正文里的自主性条款是一套的：可逆的事直接做；向共享分支 force-push、部署、删数据、给客户发消息之前必须停。同一段末尾还有一句我很喜欢的：

> No is an acceptable answer.

被问「要不要做」、被邀请加需求的时候，可以说不。这句话写在技能正文里，比挂在价值观页面上有用——它是每次运行都会读到的那一页。

## 该冷静的部分

**它是技能包，不是编译器。** 所有「必须贴证据」的规矩，靠的都是模型读了 11 KB 的 `SKILL.md` 并且愿意照做；它跳过了，没有任何东西会变红。真正硬的只有那些落进仓库的产物：verify 技能、TLA+ 模型、`/correct` 让它加的 lint 规则。判断一套技能包靠不靠谱，看它留下了多少能重跑的东西，而不是看它写得多严厉。

**成本不是零。** 一份中文适配版教程估过，`/poteto-mode` 每次运行读入约 2.5 万字符（上游 README 没标这个数，当量级看）。真正的账单在 `arena`、`swarm`、`interrogate`：它们并行开多个模型席位，默认三个，token 按席位数往上翻。所以作者的建议是，小任务直接调单个技能，只有多步、要派子代理、要开 PR 时才动入口。

**60 个技能的发现成本，它自己也认。** 于是有了 `/poteto-help`：你说想干什么，它告诉你用哪个、给你一条能直接发的提示词，答完就收，不替你开工。

**Cursor 味很重。** `/deslop`、`control-ui`、`control-cli` 在另一个插件 `cursor-team-kit` 里；`benny`（Slack 报障 → 复现 → 用真实 UI 证据修）跑在 Cursor Automations 上。Claude Code 有官方转接，可依赖这些功能的步骤只会被标一行 `Skipped in Claude Code` 然后跳过。跨 harness 能用，但谈不上无损。

**没有规划技能，是立场不是漏掉。** README 专门回答过：「i don't believe in planning. the best spec is code.」如果你的团队流程要求先出方案再动手，这套东西会和流程打架——它宁愿先做两个原型，用跑出来的结果定方向。

**数字口径会飘。** 我数出来是 60（36 + 24），同期第三方文章里出现过 59、34 这些数，差别来自统计时点，也来自「原则算不算技能」的算法。这类项目的版本号走得很快，引用之前最好自己数一遍。

**最后一条最难接受：品味没法 fork。** MIT 给了你全部文件，包括那 22 条剧本的每一句话，但没给「什么时候该用哪一条」的判断。作者给的迁移路径不是抄，是 `/automate-me`——从你自己的历史会话里长出一个 `<你的名字>-mode`，底下仍然路由到 pstack。这个设计比「fork 一份改改」诚实得多，也难得多。

## 想试的话，从两条命令开始

Cursor 里：

```bash
/add-plugin pstack
/setup-pstack      # 选预算，确认每个角色用哪个模型
/poteto-mode 导出 CSV 时中文乱码，先复现再修，修完贴修复前后的输出
```

Claude Code 里：

```bash
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
```

命令要加前缀，`/poteto-mode` 会变成 `/pstack:poteto-mode`。第三方 marketplace 默认关自动更新，手动更新用 `claude plugin update pstack@cursor-plugins`。

我不建议一上来就跑入口技能。更划算的第一次是拿一件真事试单点：找一个「只改了一行但不确定影响面」的改动，跑 `/blast-radius`；或者找一个「这段当初为什么这么写」的疑问，跑 `/why`。这两个技能的输出结构很能检验你对这套话术的耐受度——**如果你觉得五级证明和「未证明」是废话，那 pstack 剩下的部分你大概也不会喜欢。** 早一点知道，比装完再失望便宜。

中文读者可以直接看 Mike（OpenFabrica）维护的[适配版教程](https://openfabrica.github.io/pstack-guide/)，60 个技能逐条讲了「做什么、什么时候用、会得到什么」，再用一个虚构的重复退款案例把它们串起来。看之前需要知道两点：那份教程基于 Claude Code 适配版，其中 `/why` 和 `/blast-radius` 的**自动触发**是适配版自己加的改动，上游这两个技能只能手动调用；另外教程里的示例输出是教学示意，不是真实运行记录。

## 参考

- [cursor/plugins · pstack](https://github.com/cursor/plugins/tree/main/pstack)：README、`plugin.json`、`skills/`、`agents/`、`docs/guide/`
- [pstack skill 使用教程（中文适配版）](https://openfabrica.github.io/pstack-guide/)：Mike / OpenFabrica 维护，60 个技能逐条说明
- [认识 pstack](https://pstack.ganhai.cloud/)：非官方中文学习站，含技能与指南译文
- [poteto 的 pstack 技能包：34 个技能各做什么](https://www.raven.tw/blog/poteto-pstack-skills)：转述了作者的倒金字塔示意图
- [Lauren Tan 的 pstack 技能怎麼挑](https://tenten.co/learning/pstack-skills-field-guide)：20 个技能的实测记录
