---
title: "Grok 5 Beta：1.8 万亿参数、576k 上下文与 5 折定价"
description: "按官方公告、开发者文档与 Artificial Analysis 评测整理 Grok 5 Beta，并与 Claude Opus 5.6 对照定位、规格、成绩、计费与限制。"
createTime: 2027/01/01 08:59:40
date: 2027-01-01
tags:
  - Grok 5
  - Claude Opus 5.6
  - API
---

# Grok 5 Beta：1.8 万亿参数、576k 上下文与 5 折定价

Grok 5 是 SpaceX Super Intelligence 于 2026 年 12 月 31 日发布的 Beta 模型，面向编程、工程与知识工作，官方公布 1.8 万亿参数循环 Transformer 与 576,000 token 上下文，标价为每百万输入 2 美元、输出 6 美元并在 Beta 期间五折。以下事实取自官方公告、双方开发者文档与 Artificial Analysis 独立评测。

[![Grok 5 官方发布封面](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-official-cover.png)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-official-cover.png)

*图 1　SpaceX Super Intelligence 的 Grok 5 公告封面原图。*

## Grok 5 是什么，谁能用上

官方公告写明 Grok 5 以 Beta 形式开放，API 访问仅限被选中的企业团队，没有权限的团队在模型列表中看不到 `grok-5-beta`。个人可在 grok.com 的 Beta 页面提交申请，申请者需愿意分享反馈；企业客户通过各自客户团队申请权限。Agents Window 中的模型选择同样只对具备 Beta 权限的账号开放。

官方没有给出 Beta 结束与全面开放的日期，也没有写明哪些订阅档位在 Beta 后可用。公告写明 100 万 token 长上下文版本将在 Beta 结束后提供，按标准价的三倍计费；Beta 期间 API 定价为标价五折，用量上限大幅提高。

## Grok 5 与 Opus 5.6 的底层定位

[![Grok 5 与 Claude Opus 5.6 的官方规格对照](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-vs-opus-56.svg)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-vs-opus-56.svg)

*图 2　自绘规格对照图，各项数值按双方官方公告与开发者文档填写。*

两者的底层差异首先落在披露范围上。Grok 5 的官方公告公开了训练规模与基础设施：1.8 万亿参数的 looped transformer，在同一次前向计算中重复使用同一组层；100 万亿训练 token；首个采用新 C++ 训练栈，在 22 万块 NVIDIA GB300 NVL72 GPU 上用 11 天完成训练，每块机柜额定功率 136 千瓦，训练时机柜中位功率为额定值的 86%。官方另称新推理引擎每块 GPU 服务的 token 量达到 Grok 4.7 的五倍。

[![1.8 万亿参数与 22 万卡训练配置](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-training.svg)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-training.svg)

*图 3　自绘配置图，数字取自 SpaceX Super Intelligence 的 Grok 5 发布公告。*

Claude Opus 5.6 由 Anthropic 于 2026 年 12 月 21 日发布，官方定位是长时间运行的智能体编码与知识工作，模型 ID 为 `claude-opus-5-6`。其 API 文档给出 1M 上下文、128K 最大输出、自适应思考常开、默认 effort 为 `medium`、知识截止 2026 年 10 月，标价为每百万输入 4 美元、输出 20 美元、缓存读取 0.20 美元，退役日期不早于 2027 年 12 月 21 日。Anthropic 未披露 Opus 5.6 的参数量、是否采用 MoE、层数或训练算力。

部署方式也写到官方文件里。Grok 5 的完整模型卡与安全评估细节标注为「即将发布」；Opus 5.6 的系统卡判定其在无防护条件下跨过 Anthropic 负责任扩展政策的 CB-2 阈值，因此推迟全面发布直到生物防护覆盖达到更高标准，并对部分高风险请求启用分类器与回退到旧模型的机制。Anthropic 把过度谨慎列为 Opus 5.6 最显著的对齐问题，API 文档另要求 30 天数据保留，不满足时返回 400 错误。

按双方官方披露，Grok 5 是公开训练规模与硬件配置、以工程基准和单任务成本为主要展示口径的受邀 Beta 模型；Opus 5.6 是未披露参数与训练细节、以长时智能体作业和分级防护为前提的正式版模型。

## AI 研究限制的分歧

双方公开政策差别最集中的一处，是对模型协助 AI 研究的限制。Grok 5 公告写明，模型在安全边界内「不拒绝网络安全、机器学习与游戏开发领域的合法工作」，公告没有列出针对大语言模型预训练或 AI 研发的拦截条款；完整模型卡尚未发布。马斯克在 2026 年 12 月 30 日的 X 帖文中称「Importantly, Grok 5 is NOT nerfed for helping you with your AI/SI work and scores #1 in the world at doing so」，并附 FrontierRSI 基准链接，同时以 Tesla 开放专利、SpaceX 发射竞争星座为例。

「世界第一」这一说法有口径限定：SpaceXSI 公告表列出 FrontierRSI v1.2（满分 150）得分，Grok 5 Beta 为 83.44，高于 GPT-6.3 Astra 的 80.41 与 Claude Opus 5.6 的 63.45，属于厂商公布口径；frontier-rsi.org 上当前公开的 FrontierRSI v1.1 榜单尚无 Grok 5 条目，版本与评分口径不同。

Anthropic 于 2026 年 12 月 18 日发布《Expanding our safeguards on AI research》，写明自下一代 Opus 起阻断大语言模型预训练数据、分词器、模型架构、优化器与扩展方法相关研究，应用内自动回退到更早的 Claude，API 开发者可自行选择是否启用回退；训练端也限制公开模型在预训练研究上的能力提升，内部研究模型不受这些限制。Opus 5.6 的发布公告把这一项列入护栏范围，原文限定为「AI 研究的窄切面，LLM 预训练，不含日常编码或机器学习」，其余护栏覆盖生物、网络安全与密码学。

马斯克举的两个先例有可核对的记录：Tesla 在 2014 年 6 月的公告中承诺对善意使用其技术的第三方不发起专利诉讼，附带善意使用条件；SpaceX 自 2022 年起用 Falcon 9 为 Starlink 的竞争星座 OneWeb 发射卫星，2026 年 12 月 7 日又发射了 32 颗新一代 OneWeb 卫星，属于付费商业发射服务。

## 成绩单：官方基准与独立评测

[![Artificial Analysis Intelligence Index v5.1.1 排名图](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-index.png)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-index.png)

*图 4　Artificial Analysis 官方评测文章的 Intelligence Index v5.1.1 排名截图，该指数由 9 项评测合成。*

Artificial Analysis 于 2026 年 12 月 31 日公布独立评测：Grok 5 的 max 档与 high 档在 Intelligence Index 上同为 60 分，低于 Claude Opus 5.6 的 65 分、Claude Fable 5.2 的 62 分与 GPT-6.3 Astra 的 61 分，与 Gemini 4 Neon 的 xhigh 档 59 分接近；较 Grok 4.7 上升 25 分。low、medium、high 三档得分分别为 48、57 与 60，其中 high 档每任务平均成本 2.98 美元，比 max 档的 6.97 美元低 57%，两者得分相同。

[![Intelligence Index 与单任务成本散点及成本构成图](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-cost.png)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-cost.png)

*图 5　Artificial Analysis 官方评测文章的智能指数对单任务成本与成本拆分截图，横轴为加权平均单任务美元成本（对数刻度）。*

SpaceXSI 公告里的基准表也把 Opus 5.6 放进对照，以下为其中的部分数据，均为厂商公布口径，Grok 5 取 max 档、Opus 5.6 取 max 档：

| 基准 | Grok 5 Beta | Grok 4.7 | Claude Opus 5.6 | GPT-6.3 Astra | Gemini 4 Neon |
| --- | --- | --- | --- | --- | --- |
| AA Intelligence Index v5.1.1 | 60 | 34 | 65 | 61 | 59 |
| CodeBench 4.1 | 67.5% | 48.6% | 63.9% | 67.7% | 65.4% |
| TeslaBench | 85.3% | 68.9% | 82.7% | 82.0% | 81.0% |
| SWE-Marathon v1.2 | 85.0% | — | — | 81.7% | 58.3% |
| Terminal-Bench 4.1 | 67.7% | 25.3% | 73.7% | 66.2% | 65.2% |
| AA-Briefcase v1.1（Elo） | 1822 | 1628 | 1756 | 1747 | 1691 |
| HLE-Diamond | 60.2% | 23.2% | 75.9% | 73.9% | 71.3% |
| DeepCVE | 58.1% | 44.6% | — | — | 50.5% |

表中 Grok 5 Beta 在 TeslaBench、SWE-Marathon v1.2、AA-Briefcase 与 DeepCVE 上领先，在 AA Intelligence Index、Terminal-Bench 4.1、HLE-Diamond、DeepFinance 与 Harvey LAB 2.0 上低于 Opus 5.6 或 GPT-6.3 Astra。官方「超过所有公开可用模型」的表述限定在 SpaceX 与 Tesla 的真实工程基准；SpaceX GNC Eval 一项，Grok 5 Beta High 得 94.8%（平均输出 122k tokens），Grok 4.7 High 得 33.1%（平均输出 191k tokens）。Grok Bot 的早期结果显示每轮响应快约 25% 至 40%，用户发出消息后首个回复快约 60%。

Artificial Analysis 另测得 Grok 5 在低、高与最高档位比 Grok 4.7 高 20 至 26 分，单任务成本降低 52% 至 89%；缓存输入折扣由 75% 提至 90%。AA-Briefcase v1.1 上 Grok 5 的 max 档得 1822 Elo 排名第一，Grok 4.7 的 xhigh 档为 1628 Elo。Terminal-Bench-Science 0.1 得 79%，官方表记为 78.6%；Terminal-Bench 4.1 得 68%，官方表记为 67.7%；Grok 4.7 的 xhigh 档对应为 13% 与 25%。

[![Terminal-Bench-Science 0.1 与 Terminal-Bench 4.1 得分图](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-terminal.png)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-terminal.png)

*图 6　Artificial Analysis 官方评测文章的终端任务得分截图，两次评测均为 pass@1 并取三次重复平均。*

AA-Omniscience v1.1 的非幻觉率为 94%，对应 6% 的幻觉率；AA-PersonalityBench 上透明度位于第 99 百分位、信息量位于第 82 百分位。Artificial Analysis 记录的上下文窗口为 500K tokens，与官方开发者文档的 576,000 tokens 存在口径差异。

[![AA-PersonalityBench 与 AA-Omniscience 幻觉率图](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-hallucination.png)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-aa-hallucination.png)

*图 7　Artificial Analysis 官方评测文章的人格指数与幻觉率截图，幻觉率越低越好。*

## 计费、上下文与调用方式

[![256k 分界与两段计费口径](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-api-tiers.svg)](/imgs/horizon-2027-01-01-grok-5-beta-grok-5-api-tiers.svg)

*图 8　自绘计费分界图，括号外为标价、括号内为 Beta 五折价，依据官方开发者文档。*

开发者文档的标价按 prompt 长度分两档，Beta 期间全部为标价的 50%：

| prompt 长度 | 输入（标价 / Beta） | 缓存输入（标价 / Beta） | 输出（标价 / Beta） |
| --- | --- | --- | --- |
| 小于 256k tokens | $2.00 / $1.00 | $0.20 / $0.10 | $6.00 / $3.00 |
| 达到或超过 256k tokens | $4.00 / $2.00 | $0.40 / $0.20 | $12.00 / $6.00 |

文档写明，一旦请求的 prompt 达到 256k tokens，该请求的全部 token 都按长上下文档计费。Agents Window 文档补充，计费分界只看输入长度，输入不超过 256k 时整次请求按标准价计费；有 Beta 权限的账号先从每周包含额度池扣减，旧版套餐从月度额度池扣减，超出部分再按上表收费。

文档给出的模型名为 `grok-5-beta`，全球端点为 `https://api.grok.com/v1`，使用 Responses API。模态为文本与图像输入、文本输出，上下文窗口 576,000 tokens（输入与输出合计），默认输出上限 128,000 tokens。推理强度支持 `low`、`medium`（默认）、`high` 与 `max`，工具支持函数调用、Web Search、X Search、代码执行与结构化输出。调用前需团队已获得 Beta 权限并配置 `XAI_API_KEY`：

```bash
curl https://api.grok.com/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -d '{
    "model": "grok-5-beta",
    "input": "What is the answer to life, the universe, and everything?"
  }'
```

Agents Window 文档列出了 Grok 5 Beta 可用的十类 Agent 工具，包括文件搜索与读写、网页、终端命令、浏览器、图像生成与规则读取；该界面把常规上下文记为 256k，最大 576k，并写明 `max` 档需要更大的上下文窗口。模型总表当前仍把 Grok 4.7 列为代码、聊天与常规文本任务的默认选择。对照之下，Opus 5.6 的 1M 上下文、128K 最大输出与 Batch API 五折已正式可用，但默认需要 30 天数据保留。

## 官方注明的限制与安全评估

开发者文档列出四条使用细节：`max_output_tokens` 计入推理与工具调用，不只统计可见答案，该上限对使用服务端工具或文件附件的请求不生效；`POST /v1/responses` 默认返回 `reasoning.encrypted_content`，多轮对话须把返回的 reasoning items 原样放回下一轮 `input`；单请求不支持批量采样，`n > 1` 返回 400 错误；未启用 Web Search 或 X Search 时模型不了解训练数据之后的事件。

模型总表还写明，`grok-4.20` 及更新模型（含 Grok 5 家族）不支持 `logprobs` 与 `top_logprobs`，设置后会被静默忽略；图像输入单张不超过 25 MiB，支持 JPEG、PNG、WebP 与 ICO，宽高至少 8 像素且总像素不少于 512，图片 URL 须为公网可达的 https 链接并在 5 秒内下载完成；Batch API 是否可用需逐模型页确认。

安全章节给出的官方自评结果与 Grok 4.7 对比包括：BioUseBench 双重用途拒绝率 92.9% 对 91.4%，LatchBio BioSecBench Redteam 拒绝率 90.6% 对 79.7%，长时越狱有害顺从率 0.00% 对 0.65%，自伤有害顺从率 0.80% 对 1.05%，儿童安全有害顺从率 0.00% 对 0.00%，CathedralBench 困难子集 pass@1 为 54.2% 对 29.0%。官方写明 Beta 前曾由独立外部评估者参与部分高风险领域测试，更详细的评估将在后续的 Grok 5 模型卡公布；截至公告发布时模型卡尚未发布。Opus 5.6 的 API 迁移文档另列出破坏性变更，包括默认编辑较早轮次返回 400、不支持扩展批处理输出，以及思考块不能延续到其他模型。

## 参考

- [Introducing Grok 5，SpaceX Super Intelligence 官方公告](https://spacexsi.com/news/grok-5)
- [Grok 5 Beta，官方开发者文档](https://docs.grok.com/developers/grok-5-beta)
- [Grok models & pricing，官方模型总表](https://docs.grok.com/developers/models)
- [Grok 5 Beta，Agents Window 模型页](https://docs.grok.com/build/agents-window/models/grok-5-beta)
- [Grok 5 scores 60 on the Artificial Analysis Intelligence Index，Artificial Analysis 评测文章](https://artificialanalysis.ai/articles/grok-5)
- [Grok 5，Artificial Analysis 模型页](https://artificialanalysis.ai/models/grok-5)
- [Claude Opus 5.6，Anthropic 官方模型文档](https://platform.claude.com/docs/en/models/opus-5-6/overview)
- [What's new in Claude Opus 5.6，Anthropic 官方迁移说明](https://platform.claude.com/docs/en/models/opus-5-6/whats-new-opus-5-6)
- [Grok 5 Is Not Nerfed For AI Work，OfficeChai 转引马斯克 X 原帖英文原文](https://officechai.com/ai/grok-5-is-not-nerfed-for-ai-work-unlike-other-frontier-models-says-elon-musk)
- [All Our Patent Are Belong To You，Tesla 官方公告](https://www.tesla.com/pl_PL/blog/all-our-patent-are-belong-you)
- [Europe's Eutelsat deploys new OneWeb satellites，Reuters 发射记录](https://uk.news.yahoo.com/eutelsat-sends-first-batch-upgraded-161051498.html)
