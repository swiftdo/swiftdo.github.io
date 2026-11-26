---
title: "71,187 Star 的 64M 模型，C-Eval 只有 24.89"
description: "MiniMind 用 3 块钱、2 小时从零训出 64M 语言模型。但它的 C-Eval 24.89、CMMLU 25.38 都贴在随机猜测线上。拆它的参数预算、6400 词表、九个训练脚本，以及作者自己给成绩标注的「无意义」——7 万 Star 投的大概不是模型。"
createTime: 2026/11/26 15:05:00
date: 2026-11-26
tags:
    - 大模型
    - 开源
    - 训练
    - 强化学习
---

# 71,187 Star 的 64M 模型，C-Eval 只有 24.89

截至 2026-11-26，[jingyaogong/minimind](https://github.com/jingyaogong/minimind) 有 **71,187 Star、9,240 Fork、319 watcher、64 个 open issue**，455 次提交，最后一次 push 在三天前。仓库建于 2024 年 7 月 27 日，Apache-2.0。

同一份 README 里还有另一组数字：

| 基准 | minimind-3（64M） | 随机猜测 | gpt2-medium（360M） |
|---|---|---|---|
| C-Eval | 24.89 | 25.00 | 23.18 |
| CMMLU | 25.38 | 25.00 | 25.00 |
| PIQA | 50.65 | 50.00 | 66.38 |
| OpenBookQA | 23.60 | 25.00 | 30.20 |

C-Eval 四选一，闭着眼睛猜就是 25 分。这个 7 万 Star 的模型考了 24.89。

[![七项基准中五项落在随机线的一个标准误内：C-Eval 24.89、CMMLU 25.38、PIQA 50.65、OpenBookQA 23.60、SIQA 34.19，英文项上 gpt2-medium 明显更高](/imgs/minimind-bench.svg)](/imgs/minimind-bench.svg)

*横轴是准确率，深色圆点是 minimind-3，空心菱形是 gpt2-medium，红色短竖线是各数据集的随机猜测水平，灰线为 ±1 标准误。gpt2 是英文模型，中文两项接近随机并不意外；真正值得注意的是 minimind 的英文四项也只比随机高三分左右，而参数不到六倍的 gpt2 在 PIQA 上能到 66。数据取自 README 的 lm-eval 结果表，本文重绘。*

把这两组数字放在一起，才是这个仓库真正值得写的地方：**它是一个把自己的失败一起开源的项目，而恰恰是这份失败记录，让它比多数「同尺寸 SOTA」更可信。**

## 它卖的不是模型，是一条看得见的路

仓库 38.6 MB，其中绝大部分是图片和一张 6 MB 的演示 GIF。我把主干上的 12 个文件挨个数了一遍，合计 **3,234 行**（2026-11-26 按 GitHub API 统计）：

| 文件 | 行数 | 作用 |
|---|---|---|
| `model/model_minimind.py` | 293 | 模型结构、RoPE/YaRN、MoE、采样 |
| `trainer/train_pretrain.py` | 166 | 预训练 |
| `trainer/train_full_sft.py` | 167 | 监督微调 |
| `trainer/train_tokenizer.py` | 189 | 训练 6400 词表的分词器 |
| `trainer/train_distillation.py` | 243 | 知识蒸馏（白盒 KL / 黑盒 CE） |
| `trainer/train_lora.py` | 181 | LoRA，手写，不依赖 peft |
| `trainer/train_dpo.py` | 221 | DPO |
| `trainer/train_grpo.py` | 322 | GRPO / CISPO |
| `trainer/train_ppo.py` | 443 | PPO（Critic + GAE） |
| `trainer/train_agent.py` | 484 | 多轮工具调用 + Agentic RL |
| `eval_llm.py` / `scripts/web_demo.py` | 100 / 425 | CLI 推理、Streamlit 界面 |

没有 `Trainer` 抽象，没有配置系统，没有插件机制。`train_pretrain.py` 166 行里，`train_epoch` 函数占 50 行，剩下全是命令行参数、断点保存、分布式初始化。这个体量小到可以一个下午读完——这是它作为教材最硬的一项指标。

版本也换过三代：2024 年 8 月起的第一代（26M / 108M）、2025 年 4 月的 v2（26M / 104M / 145M-MoE）、2026 年 4 月的 v3（64M / 198M-A64M）。主线 `minimind-3` 的结构向 Qwen3 生态对齐，方便直接转 `transformers / llama.cpp / ollama / vllm`。

## 64M 是怎么抠出来的

先看参数花在哪：

[![参数构成：8 层 Transformer 58.98M 占 92%，词嵌入 4.92M；若换成 Qwen2 的 151643 词表，仅嵌入层就是 116.5M，是整个模型的 1.8 倍](/imgs/minimind-params.svg)](/imgs/minimind-params.svg)

*按 `MiniMindConfig` 默认值逐项相加：每层注意力 1.77M（8 个查询头、4 组 KV 头、head_dim 96）＋ SwiGLU 前馈 5.60M（中间维 2432）＝ 7.37M，8 层 58.98M，加上 6400×768 的词嵌入 4.92M，合计 63.90M。输出层与词嵌入共享权重（`tie_word_embeddings=True`），不额外计。下方对比条按同一隐藏维度 768 计算各词表的嵌入参数量。本文绘制。*

63.90M，和 README 写的 64M 对得上，也正好是 GPT-3 175B 的 1/2734（README 说 1/2700）。

这张图里最要紧的是下面那一半：**词表大小不是一个细节，它是 64M 能不能成立的前提。** Qwen2 的 151,643 词表在 768 维下光嵌入就要 116.5M——比整个 MiniMind 还大一倍。想借大模型的词表来省掉分词器训练，这条路在 64M 这个尺度上根本不存在。所以它自己训了一个 6,400 词的 BPE，压缩比中文约 1.5~1.7 字符/token、英文约 4~5 字符/token，代价是编解码效率弱于 Qwen/GLM 那套。

结构上的其他取舍也都写明了理由：

- **8 层 × 768 是折中。** README 引 MobileLLM 的结论——参数量固定时深度比宽度重要；但也承认「窄」有下限：`d_model < 512` 时词嵌入过窄的劣势会放大，加到 8 层也补不回来。
- **中间维 2432 不是随手写的**，是 `ceil(768 × π / 64) × 64`，对齐到 64 的倍数，为的是 kernel 好切。
- **MoE 版是 4 专家 top-1**，去掉 shared expert，198M 总参数只激活 64M。作者自己点破一个反直觉：原生 PyTorch 训练下 MoE 反而比同尺寸 dense 慢约 50%，因为 token 要先按专家分桶再 forward，kernel 启停开销很重。

## 「2 小时 3 块钱」到底买了什么

先把它拆开：

[![耗时与成本拆解：预训练 1.21 小时约 1.57 元，微调 1.10 小时约 1.43 元，合计 2.31 小时 3.0 元；工具调用与 RLAIF 另算；MoE 版合计 3.23 小时 4.2 元](/imgs/minimind-cost.svg)](/imgs/minimind-cost.svg)

*单张 3090、mini 数据集、各 1 个 epoch、按 1.3 元/小时租卡价计算的估算值。前两段相加是 2.31 小时、约 3.0 元，这就是「3 块钱 2 小时」的完整口径。表格里只有 mini 数据的数字，10GB/14GB 主线数据的时间没有列。本文重绘。*

这个数字是真的，但它的边界比标题窄得多：

- **只算 mini 数据。** `pretrain_t2t_mini` 1.2 GB + `sft_t2t_mini` 1.6 GB；主线是 10 GB + 14 GB，差了一个量级。
- **只算 1 个 epoch。** 默认 `epochs=2`，脚本里写死的默认值就不是「2 小时」。
- **只算单卡 3090 的租价。** 1.3 元/小时是作者的参考价，你自己的卡是电费，租卡价随行就市。
- **后训练另算。** 工具调用 0.9 小时、RLAIF 1.1 小时；MoE 全流程 3.23 小时、4.2 元。
- **不含数据准备。** 两个数据集加起来 2.8 GB 的下载、解压、格式核对。

更重要的是：2 小时训出来的是「会接话」的模型，不是「会答题」的模型。README 自己贴了一段 Zero 模型的原始输出，我照抄最后一句：

```text
👶: Introduce the history of the United States, please.
🤖️: 您提到的"Introok's the believeations of theument." 这个名字来源于中国古代的"groty of of the change."
```

作者对这段的注释是「事实知识与泛化效果仍较有限，它更适合作为 Zero 训练路线可行性的早期参考」。这句话比任何宣传语都有用——它把「能训出来」和「能用」明确切开了。花 3 块钱买到的是一整条链路跑通的证据，不是一个可用的助手。

## 一条链，九个脚本

[![训练链路：分词器 → 预训练 → 监督微调，旁支为蒸馏/LoRA，后训练为 DPO 与 PPO/GRPO/CISPO，最后是多轮工具调用的 Agentic RL](/imgs/minimind-pipeline.svg)](/imgs/minimind-pipeline.svg)

*方框内是脚本名与该文件行数。实线为必经、虚线为可选。九个脚本合计 2,416 行（含分词器训练），加上模型定义 293 行，覆盖了从词表到 Agentic RL 的全部环节。括号里的奖励数值取自 `train_agent.py` 的 `calculate_rewards`。本文绘制。*

链路本身是教科书顺序，值钱的是每个脚本里那些「只有真跑过才会写」的细节：

**预训练的默认值**：`epochs=2`、`batch_size=32`、`lr=5e-4`、梯度累积 8、`max_seq_len=340`、bf16（显卡不支持时自动回退 fp16）。学习率是余弦退火到初始值的 10%：

```python
angle = math.pi * (current_step - warmup) / max(1, total_steps - warmup)
return lr * (0.1 + 0.45 * (1 + math.cos(angle)))
```

**断点续训不是「存个 state_dict」那么简单。** `SkipBatchSampler` 会按 step 跳过已经训过的 batch，避免恢复后重复喂数据；更细的一处是 `lm_checkpoint` 里这段：

```python
if saved_ws != current_ws:
    ckp_data['step'] = ckp_data['step'] * saved_ws // current_ws
```

GPU 数量从 8 卡换到 4 卡，step 会按 `world_size` 比例换算，学习率调度才不至于错位。这种代码不会出现在论文里，但每个人重训时都会遇到。

**模型文件 293 行里的三处工程判断：**

- 注意力优先走 `F.scaled_dot_product_attention`，不可用时才手写 `softmax`——「从 0 实现」不等于拒绝 PyTorch 的融合算子。
- MoE 的 top-1 路由对梯度做了特殊处理：默认 `norm_topk_prob=True` 时，k=1 的归一化会把权重压成常数 1.0，梯度仍要从 softmax 穿过去；代码里还另外写了一条直通分支 `top1 - top1.detach() + 1.0`，前向取 1.0、反向原样回传，留给关掉归一化的配置。
- 负载均衡 aux loss 系数 5e-4，训练时才加，推理时置零。

所以「从 0」要打个引号：**结构的数学是自己写的，接口借了生态。** 它继承 `PreTrainedModel` 和 `GenerationMixin`，为的是 `.from_pretrained()`、`.generate()`、`save_pretrained` 这些调用不用重写，转换到 HF / ollama / vllm 时也不掉链子。这个取舍是对的——但要知道它省掉的是什么：不是模型原理，是生态胶水。

## 最难得的一节：作者给自己的成绩打「无意义」

回到开头那张表。多数开源模型的 README 第一屏是「超越同尺寸 SOTA」，这一份的评测页写着三层免责：

**第一层，贴出随机线。** 七个任务里五个落在随机猜测的一个标准误内，剩下两个（ARC-Easy 28.49、HellaSwag 28.28）也只比随机高三分。

**第二层，把标准误算给你看。** README 给了每个任务的样本量和标准误：OpenBookQA 500 题 ±1.9、C-Eval ±1.2、PIQA ±1.2、CMMLU ±0.4，并写明「比较两个模型时差值的标准误约为单项的 √2 倍，因此 obqa 上小于约 5 个百分点、ceval / piqa / siqa 上小于约 3 个百分点的差异，都不足以区分两个模型」「本表中同一量级的模型排序不宜过度解读」。

这一句直接把自家排行榜的解释权交出去了。我在别的仓库里几乎没见过。

**第三层，解释分数为什么低，而不是找理由。** 它做了个 `minimind-3-exam`：拿 ceval / mmlu 的 test 子集抽样，只做前缀、后缀这类格式增强，LoRA 对齐一次再合并回基模，**不教答案**。结果 C-Eval 从 24.89 涨到 30.98，七项平均 +2.9。结论是：这类选择题上，小模型的瓶颈未必是知识，可能是输入格式没对齐。

然后是最狠的一句——作者提到自己在有污染的 ceval / cmmlu 子集上跑到过约 97%：

> 但这种结果没有参考意义。

顺手还给出了正确的比较方式：跨 tokenizer 比 PPL 没意义，要看 BPB。

我愿意把这节单独拎出来讲，因为它示范了一件比训练技巧更难的事：**怎么诚实地报告一个不好的结果。** 贴随机线、标标准误、拒绝污染分，这三件事做完，一张「24.89」的表反而比一张「超越 SOTA」的表更有信息量——你知道它测的是什么、误差多大、瓶颈在哪。

## RL 让工具调用从 60% 到 85%，也让聊天变差

后训练部分是仓库里最长的一段（PPO 443 行、Agent 484 行），也是最能看出「超小模型做 RL 有多难」的一段。

README 用 20 道数学工具题对比了两版权重：`full_sft` 做对 **12/20 = 60%**，`agent` 做对 **17/20 = 85%**。提升很实在，题目是 `(20**3)*((198)/11)` 这种必须调计算器的式子。

代价写在紧接着的段落里：

> agent 更适合这类轻 Agent / ToolUse 场景，并不意味着它在通用问答上也同步变强……更容易出现「工具任务做得更好，但开放问答反而更敢编」。

而且作者把退化样本原样贴了出来。GRPO / CISPO 之后模型开始复读「共舞」：

> ……不仅在多个层面上激发着人类的想象与共鸣……在无垠共舞间编织共舞……亟需在每一次共鸣与共进间编织共舞……

还附了 GPT-5.4 对四个模型的盲评打分（68 / 62 / 61 / 21），自家 64M 排第三。这已经超出「诚实」的范畴了，是把失败样本当训练日志在公开。

代码里能看到他们怎么对付这种退化。`train_agent.py` 的 `calculate_rewards` 是一套手写奖励：

| 项 | 取值 | 意图 |
|---|---|---|
| 答案命中率 | `+2.5 × 命中比例` | 主奖励，可验证 |
| 工具数量对齐 | 差值 0 得 +0.5，否则每差一个 −0.5 | 别多调也别漏调 |
| 标签闭合 | 每个不闭合的 `<tool_call>` −0.5 | 格式分 |
| 未完成 | −0.5 | 惩罚半途而废 |
| 重复惩罚 | `−rep_penalty()`，封顶 0.5 | 压 3-gram 复读 |
| 奖励模型 | InternLM2-1.8B-Reward，裁剪到 ±3 | 开放问答的连续分 |
| 总分 | clip 到 [−3, 3] | 防单项爆掉 |

那个重复惩罚函数很能说明问题：它按 3-gram 统计重复率，`min(cap, 重复数 × cap × 2 / 总数)`，直接进奖励。**你看到的「共舞」不是意外，是训练时必须显式扣分才压得住的东西。**

还有一处细节我盯了很久：`safe_math_eval` 用 AST 白名单求值，并且专门防了指数爆炸——`abs(exp) > 1e4`，或结果量级超过 10^100，就抛异常。因为模型真的会生成 `9**9**9`，在评测脚本里算下去会把进程挂死。这种防御只有被咬过才会写。

同时它也承认边界：工具只有 6 个 mock（数学、单位、天气、时间、汇率、翻译），最多 3 轮，训练数据是 qwen3-4b 合成的约 10 万条，「目前还谈不上明确的泛化能力」；工具调用与显式思考同时打开时输出不稳定，原因是缺联合蒸馏样本。

## 冷静看几件事

**「从 0」指代码，不指数据。** SFT 数据里混了大量 qwen3-4b 合成样本、R1-Distill-SFT、COIG、Magpie-Align、Step-3.5-Flash-SFT。模型的知识来自别人的模型，训练代码才是这个项目自己的东西。这不丢人，但别把「从 0 训」理解成「不依赖任何前置模型」。

**64M 有物理上限，不是调参能解决的。** 中文 1.5~1.7 字符/token 的压缩比意味着 6400 词表下常见词也要 1~2 个 token；768 维、8 层能存的事实知识非常有限。C-Eval 贴着随机线不是训练失败，是容量决定的。想清楚这一点，就不会对它有不切实际的期待。

**数字有时效，也有口径。** 1.3 元/小时的 3090 是某个时点的租价；2.31 小时是 mini 数据、1 epoch、单卡。数据量翻 8 倍、epoch 翻倍，成本就跟着翻。README 自己也写了「以上均为估算值，仅用于快速感知训练门槛」。

**维护是单作者主导。** 71k Star、455 次提交、64 个 open issue，核心维护者基本是一个人。RL 各阶段的权重不保证持续发布（README 明说了「并非所有训练阶段或实验分支的权重都会持续维护」）。这不是缺陷，是预期管理——你 star 的是一个持续更新的教程，不是一个有 SLA 的产品。

**别拿它当产品底座。** 事实性差、长文容易退化、工具只有 6 个 mock、并发与吞吐没做过。它的位置是「教学与实验」，不是「客服机器人」。

**许可证是干净的。** Apache-2.0，仓库里有完整的 LICENSE 文件。这件事值得单独提一句——我上一篇写的那个 23 万 Star 项目，README 写 MIT、仓库里却没有 LICENSE 文件。对比之下，一个 64M 的教学项目把授权做对了。

## 判断：谁会真的用它

如果目标是「要一个能上线的中文助手」，MiniMind 明显不够，任何 64M 模型都不够。**它的价值不在能力，在可观测性。**

从 `git clone` 到 loss 开始下降，中间只有三步：装依赖、下 2.8 GB 数据、`cd trainer && python train_pretrain.py`。这二十分钟里你能看到的东西，比读十篇 Scaling Law 的博客都多——学习率怎么退火、梯度裁剪在哪一步生效、loss 曲线在哪个区间开始掉、MoE 的 aux_loss 怎么和主 loss 相加。

它也适合另一类人：要改结构做实验的人。293 行的模型定义，加一个注意力变体、换一种位置编码、试一个新路由，改完直接训，反馈以小时计。这种试错速度在大模型上是买不到的。

而 7 万 Star 里的大部分人，大概既不会训也不会改。他们投的是一种态度：**一个项目愿意把自己的 24.89 分、把「共舞」式的复读、把「97% 但没有参考意义」一起放上来。** 在一个所有人都在报 SOTA 的领域里，这种记录本身就是稀缺品。

三块钱买不到智能，但买得到一次完整的、看得见每一步的训练。对想搞懂大模型的人来说，这笔交易划算得不像话。

## 配图与参考

仓库里没有可用的结构截图（README 的图是作者手绘的 JPG），因此**本文 4 张配图全部为自绘解释图**：评测点图依据 README 的 lm-eval 结果表与标准误表重绘；参数构成按 `model/model_minimind.py` 的 `MiniMindConfig` 默认值逐项计算（63.90M，与官方 64M 相符）；耗时成本按 README 的训练开销表重绘；流程图的行数取自 2026-11-26 的 GitHub API。

- [jingyaogong/minimind](https://github.com/jingyaogong/minimind) · [README](https://github.com/jingyaogong/minimind/blob/master/README.md) · [在线体验](https://www.modelscope.cn/studios/gongjy/MiniMind)
- 模型权重：[HuggingFace Collection](https://huggingface.co/collections/jingyaogong/minimind-66caf8d999f5c7fa64f399e5) · [ModelScope](https://www.modelscope.cn/collections/MiniMind-b72f4cfeb74b47)
- 数据集：[minimind_dataset](https://huggingface.co/datasets/jingyaogong/minimind_dataset/tree/main)（`pretrain_t2t_mini` 1.2 GB、`sft_t2t_mini` 1.6 GB）
- 相关项目：[MiniMind-V（视觉）](https://github.com/jingyaogong/minimind-v) · [MiniMind-O（Omni）](https://github.com/jingyaogong/minimind-o)
- 评测框架：[EleutherAI/lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness)
- 结构取舍参考：MobileLLM, *[arXiv:2402.14905](https://arxiv.org/pdf/2402.14905)*
- 文中 Star、Fork、issue、提交数、文件行数取自 2026-11-26 GitHub API；评测与成本数字取自 README 对应章节，口径已在正文与图注注明
