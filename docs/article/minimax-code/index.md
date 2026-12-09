---
title: "MiniMax Code 省下 57% 的 token，只对 Claude Code 成立"
description: "同一批 230 道题、同一个模型，MiniMax Code 比 Claude Code 少用 57% 的 token。换成 Codex 只省 3%，换成 pi 反而更贵。报告真正扎实的是 token 账，「解放注意力」那部分是按速率折算的，没做过真人计时。"
createTime: 2026/12/09 12:10:00
date: 2026-12-09
updateTime: 2026-12-09
pageClass: article-prompts
tags:
    - 大模型
    - 开源
    - Coding Agent
    - 评测
---

# MiniMax Code 省下 57% 的 token，只对 Claude Code 成立

12 月 8 日，MiniMax 把自家的编码 Agent 开源了，MIT 协议，附一份 51 页技术报告。

被引用最多的数字是 57%。同样的 230 道题、同一个 M4 模型，它比 Claude Code 少用 **57.1%** 的 token，得分低 0.59 分。

数字没错。问题在于分母只有一个。

[![八款 harness 的单任务 token 条形图，Claude Code 明显离群](/imgs/mmcode-denominator.svg)](/imgs/mmcode-denominator.svg)

*图 1　230 道任务、同一 M4 检查点，单任务候选 Token。虚线是七款的中位数 23.72M，数据取自技术报告表 15。*

Claude Code 每任务 48.23M token。其余七款落在 17.35M 到 25.70M 之间，MiniMax Code 的 20.68M 排第二，仅次于 pi。

「省一半」的前提，是拿 Claude Code 当对照。换一个人比，数字就变。

- 对 Codex，少 **3.0%**
- 对 oh-my-pi，少 13.2%
- 对 pi，多 19%，代价是分数高 3.4 分

反过来看更清楚。Claude Code 比七款的中位数多花 103%，是这批产品里唯一的离群值。同一组数据有两种说法：MiniMax 省了一半，或者 Claude Code 贵了一倍。官方选了前一种。这不算造假，但读的人得知道自己站在哪个方向。

## 换一层框架，比换一代模型更影响账单

57% 不是孤例。2026 年下半年，另外三个团队的测试指向同一个方向。

AWS 的 Strands 团队跑了 94,000 次任务。在 Anthropic 系列模型上，最省的那套每任务 0.74 美元，最贵的 1.57 美元，准确率几乎没差。

Artificial Analysis 的实验更小：13 个 harness，一个 GLM-5.3-Flash，成本从 0.381 到 0.906 美元。

阿里的最直观。同一个 Claude 模型审 200 个真实 PR，自家工具花 35.2 万 token，精确率 37.8%；Claude Code 直接审花 206 万 token，精确率 15.9%。

[![四组实验的成本倍数与分数倍数对比，成本条总是更长](/imgs/mmcode-field.svg)](/imgs/mmcode-field.svg)

*图 2　四组实验口径不同，绝对数不能横向比。能比的是每行两根条的长度关系：成本差总是大于分数差。*

这四组数据不能互相印证，评测集不一样，也没有一组是第三方复跑的。但它们指向同一件事：模型不动，只换外面那层执行框架，成本能差 2 到 5 倍，分数差不到 2 分。

57% 是这种现象里的极端值。比数字更值得记的是时间：半年内，几个互不认识的团队先后把它测了出来。

## 省下来的到底是什么

报告里有个数字能说明开销：162 个工具全部内联进请求，光工具定义就吃掉 46,168 个 token。任务还没开始，六成输入已经是工具说明书。

MiniMax 砍这笔开销，靠三个动作。

超过 27.5k token 或 64 个工具，就改成按需加载，模型用 `tool_search` 现查现用。这一项单独让输入 token 减半，加权成本降 44%。

模型可以写一段 JavaScript，在沙箱里并发调工具，大输出就地过滤、聚合，只把结果带回上下文。几十次往返压成一次。在 GDPval 的 63 个任务上，token 降 44%，请求减 36%。

会话中途装了新工具，不去动请求开头，只在末尾追加一行通知。动开头会让整段历史的缓存作废，一轮就多花 12 万加权 token。

这些机制不绑模型。报告在 M4、M3.1-Flash、DeepSeek-V4.1-Flash 上跑过同样的对照，效率提升都在 1.8 倍到 3.5 倍之间。

不管你用哪家的 CLI，都可以翻一遍自己的请求日志。如果每一轮都在重发相同的系统提示和工具定义，你就在付这笔钱。

还有一个容易误解的地方：省 token 不等于省时间。有一个编码任务，请求从 134 次降到 64 次、token 少了 37%，耗时却从 17.6 分钟涨到 19.5 分钟。省下的成本没有变成更快的交付。

## 这些数字有多可信

四个月里，「我的框架更好」被宣布了四次。

[![四个月里四次「第一」的时间线](/imgs/mmcode-throne.svg)](/imgs/mmcode-throne.svg)

*图 3　四次宣称里只有两次给出了与对照的分差：0.59 和 0.30。另两次只报了绝对通过数，没有可比的分差。*

9 月 18 日，MiniMax Code v0.3.2 配 Kimi K3，在 FrontierHarness 上 30 题过 23。同期 LobeHub 用同一个底座，过 21，称自己 13 款里第一。Pydantic 的 Pax 在 SWE81 上 58.5 对 OpenCode 58.2，官方公告写「只是略胜」。

0.3 分和 0.59 分是什么量级？单次运行的评测里，这点差距就是噪声。Pydantic 自己也是这么说的。

于是「最好的 harness」被宣布了四次，每次的领先都小于评测误差。在这个量级上，「哪个更聪明」已经测不出来了。

报告自己也承认这一点。三层效率套了同一道门禁：任何优化都要在配对自助法下证明质量没更差，否则省下来的不算效率。

但按报告自己第 8.2 节列的局限核对，只有第一层过了这道门。

[![三层效率的证据矩阵](/imgs/mmcode-evidence.svg)](/imgs/mmcode-evidence.svg)

*图 4　判定标准取自报告 2.4 节的发布门禁。Token 层有 42 题主套件、16 题阈值套件、5 轮重复、预先注册的 −5 与 −3 分裕度。*

Token 层有对照、有预注册裕度、有置信区间，工具定义占 60% 输入这件事也可验证。这是整份报告里最扎实的部分。

注意力层只有一半。对照做了，但「人的注意力」是按速率换算的：阅读 300 tok/min、输入 30 tok/min、切换算 5 秒。报告明说没做真人计时。

杠杆层还停留在模型上。「封装一个新能力的盈亏平衡点降低 23 倍」来自一个公式，不是观测。报告自己写，这一层没做配对反事实估计。

所以那份报告能信的是 token 账。关于解放注意力的部分是有依据的推演，不是测量结果。传播的时候，这一层被省掉了。

## 开源的是什么，装上是什么样

先说能不能用。一条命令安装，要求 Node 22.19 以上：

```
curl -fsSL https://filecdn.minimax.chat/public/install.sh | bash
```

装完有三个入口，共用一套会话：`mcode` 是终端界面，`mcode exec` 用于 CI 和脚本，`mcode acp` 接 Zed、JetBrains 这类支持 ACP 的编辑器。模型可以用 MiniMax 账号，也可以 BYOK 接 OpenAI、Anthropic、Gemini 三种协议的原生端点，不锁生态。会话数据默认放在 `~/.minimax`。

几个已知的坑。Windows 上从源码构建要把仓库放在本地 NTFS 卷、避开云同步目录，仓库专门写了个预检脚本来拦。Computer Use 在 macOS 和 Windows 上都有没修完的 issue。官方没出 Linux 桌面版。

边界也写在文档里。仓库的 AGENTS.md 第一句：

> This repository is the reviewed public projection of an internal monorepo, not an ordinary workspace.

桌面端界面、云端执行器、内部 Git 历史都不在里面。PR 只收仓库协作者，外部只能开 Issue。文件要登记在 `release/public-source.json`，新增文件不登记就过不了检查。提交记录是版本同步，不是日常开发：

```
feat: sync MiniMax Code 0.8.5
TUI, Bunny coordinator, ACP,
and runtime fixes (#652)
```

有个细节几乎没人提。9 月 18 日 MiniMax 第一次开源 CLI（v0.4.12），公告里给的评测是：

> MiniMax Code v0.3.2 paired with Kimi K3 passed 23 of 30 tasks.

Kimi K3 是月之暗面的模型。三个月前它交的是一份没有对照的成绩单，三个月后换成了「别人的框架套在我的模型上不如我」。

这个转向不奇怪，是标准的商业节奏。它也让「只接 Issue 不接 PR」变得好理解：开源在这里是发布动作，不是协作方式。

## 要不要换

看你现在用什么。

用 Claude Code 又在意成本的，换过来最划算，token 大概减半。代价是重学一套终端快捷键，还有 Windows 上那些没修完的毛病。

用 Codex、OpenCode 或 oh-my-pi 的，先别动。3% 到 17% 的差距，抵不过重学一套工具的成本。等差到两倍再说。

用 pi 的更没必要换。它每任务 17.35M，比 MiniMax Code 还省 16%，只差 3.4 分。任务容错高的话，pi 更划算。

如果你只想知道自己的账能不能省，别急着换工具。翻一遍请求日志，算算系统提示和工具定义占了多少输入 token。这个数和用什么产品无关，但它决定了换工具到底能省多少。

57% 是真的。分母只有一个，也是真的。

## 参考

- [MiniMax-AI/minimax-code](https://github.com/MiniMax-AI/minimax-code)（MIT；2026-12-09 抓取：2,469 Star / 327 Fork / 209 open issues），技术报告见 `docs/MiniMax_Code_Technical_Report_ZH.pdf`
- [MiniMax Code Is Open Source: Inside the Harness Behind a Coding Agent](https://agent.minimax.io/docs/techblog/minimax-code-harness)（含 9 月 18 日首次开源与 Kimi K3 评测的原文）
- [Artificial Analysis Harness Comparisons 解读](https://hiapi.ai/zh/blog/coding-agent-harness-comparison)
- [同一个模型，两张账单：harness 终于被量出来的一周](https://clauday.com/zh/article/48b07792-809e-4b63-b3dd-4befeafc9194)（Strands 94,000 次试跑、阿里 Open Code Review、LobeHub）
- [把编码智能体拆成插件：Pax 用 58.5 分和 9.21 美元](https://www.rudeng.top/detail/794.html)（Pydantic 的官方口径与「只是略胜」自述）
- 站内相关：[pi 与 DeepSeek Harness 的对比](/article/pi-vs-deepseek-harness/)
