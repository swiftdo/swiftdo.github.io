---
title: "跑分反超 Qwen4-35B-A3B！刚开源的 Agnes 3.1 Flash 到底强在哪？普通电脑能跑吗？"
description: "12 月 31 日开源的 Agnes 3.1 Flash 用循环层与主机内存查表推高编程跑分，但非幻觉率只有 28.02%，BF16 原版仍需约 84 GB 显存。"
createTime: 2026/12/31 23:30:00
date: 2026-12-31
tags:
  - Agnes
  - Qwen4
  - 本地部署
  - 开源模型
---

# 跑分反超 Qwen4-35B-A3B！刚开源的 Agnes 3.1 Flash 到底强在哪？普通电脑能跑吗？

最近本地部署圈最火的模型，几乎清一色都在聊 Qwen4-35B-A3B。

就在今天（2026 年 12 月 31 日），新加坡公司 Sapiens AI 旗下的 Agnes AI 开源了 **Agnes 3.1 Flash**。同样是 Apache 2.0 协议，它在 DeepSWE 1.1、HLE-Diamond 等榜单上把 Qwen4-35B-A3B 甩开了一截，在 DeepSWE 1.1 和 Terminal-Bench 4.1 上也高于 Claude Opus 4.8。

它到底是什么来头？比 Qwen4 强在哪？普通玩家的机器跑得动吗？

## 01 / 它到底是什么？

一句话总结：Agnes 3.1 Flash 是 Qwen4-35B-A3B 的循环扩参版。

先看基础配置，两者几乎是一个模子刻出来的：

- 开源协议：Apache 2.0，可商用、可修改。
- 模型规格：42B 总参数、4.4B 激活参数的 MoE 主干。
- 外挂记忆：20B 主机内存 N-gram 嵌入表，不占显存，放在 CPU 内存里。
- 基础能力：100 万 Token 上下文、图像与视频理解、原生工具调用。

有技术媒体称，抽取它的路由权重与 Qwen4-35B-A3B 逐层比对，余弦相似度达到 0.998 至 1.0。这个数字尚未见官方确认，模型卡也没有说明模型血缘。

改动集中在深度上。官方模型卡写明，第 16 至 27 层共用一组 4 层权重，连续执行三遍，每遍输出乘 1/3 阻尼，把计算深度拉到 48 层（语言模型约 42B 总参数），再配合高强度强化学习继续训练。

[![40 层底座到 48 层的循环块改法](/imgs/agnes-31-flash-loop-depth.svg)](/imgs/agnes-31-flash-loop-depth.svg)

*图 1　蓝色三段共用一组 4 层权重，每遍输出乘 1/3；灰色是常规层。底座仍是每 4 层一组、3 个线性注意力加 1 个稀疏注意力，配合 256 选 8 的 MoE。架构依据 Agnes 3.1 Flash 模型卡。*

它从 Qwen4 的底座出发，用加深度和强化学习换出了更高的推理上限。

## 02 / 跑分对比：赢在哪？输在哪？

下面这组数字取自 Agnes 3.1 Flash 官方模型卡的 2026 年 12 月 31 日评测快照。Agnes 用自家脚手架跑（temperature 1.0、top_p 0.95、top_k 20、reasoning effort xhigh），对手分数来自 Artificial Analysis 等公开榜单与模型卡，工具和提示词并不统一。

[![Agnes 3.1 Flash 官方 11 项基准对比图](/imgs/agnes-31-flash-official-benchmarks.png)](/imgs/agnes-31-flash-official-benchmarks.png)

*图 2　官方评测图共 11 组柱状图，蓝色为 Agnes 3.1 Flash，NIR 表示该模型未报分。各子图纵轴起点不同，AA-Omni Net score 一组带正负号，读图时先看纵轴刻度。图片转自官方模型卡所附 SVG。*

### 1. 代码与 Agent 能力：大幅反超

- DeepSWE 1.1（软件工程）：Agnes 3.1 Flash 73.5%，Qwen4-35B-A3B 61.8%，Claude Opus 4.8 59.0%。
- Terminal-Bench 4.1（终端实操）：Agnes 3.1 Flash 27.9%，Qwen4-35B-A3B 21.7%，Claude Opus 4.8 21.7%。Qwen4 自家模型卡给的是 21.2%，与 Agnes 表里的 21.7% 口径不同。

### 2. 高难推理：直接翻倍

- HLE-Diamond：Agnes 3.1 Flash 23.8%，Qwen4-35B-A3B 11.1%。
- 输的一面也在同一张表里。GPQA-Diamond 它只有 85.86%，低于 Qwen4-35B-A3B 的 86.9% 和 Claude Opus 4.8 的 92.0%。MMMU-Pro（Standard）74.05%，低于 Qwen4 的 76%。τ³-Banking 28.90%，在 4 个有成绩的模型里排第 4。赢面集中在软件工程和 HLE，没有覆盖全榜单。

### 3. 两个必须看清的代价

- 非幻觉率暴跌。AA-Omniscience v1.1 的 300 题公开集里，Qwen4-35B-A3B 非幻觉率 80.00%，Agnes 3.1 Flash 只有 28.02%。它的准确率 39.33% 高于 Qwen4 的 18.33%，但净分（准确率减幻觉率）是 −4.33，低于 Qwen4 的 +2.00。面对知识盲区时，它更容易一本正经地编 API 或参数。这往往是针对性 RL 刷榜过拟合的典型副作用。
- 脚手架差异。Agent 编程跑分极度依赖评测脚手架。Agnes 目前的成绩全部是官方自家脚手架自测，官方也注明对手分数来自不同环境与预算，跨模型对比只能作参考，尚无第三方独立复测。

## 03 / 可部署条件：普通电脑到底能不能跑？

网上流传的说法是“等量化出来，8GB 显存也能跑”。先把物理账算清楚，不画大饼。

### 先看现状（今天能跑吗？）

官方只放出了 BF16 原版权重，支持 vLLM 插件与 Transformers，还没有 GGUF 量化版，也没适配 llama.cpp 和 Ollama。

不算 KV Cache，光权重就要吃掉约 **84 GB 显存**加约 41 GB 主机内存，硬盘至少留 130 GB。官方建议 2×80GB 或 1×180GB 显卡。模型卡给出的启动命令需要 vLLM 0.36 nightly 与随仓库分发的插件：

```shell
export PYTHONPATH="$PWD/vllm_plugin${PYTHONPATH:+:$PYTHONPATH}"
CUDA_VISIBLE_DEVICES=0,1 vllm serve "$PWD" \
  --served-model-name agnes-3.1-flash \
  --tensor-parallel-size 2 \
  --max-model-len 8192 \
  --trust-remote-code \
  --host 127.0.0.1 --port 8000
```

[![BF16 原版权重的三处存放与 4-bit 推算体积](/imgs/agnes-31-flash-memory-budget.svg)](/imgs/agnes-31-flash-memory-budget.svg)

*图 3　上方三张卡是官方给的 BF16 开销，下方横条按 4 px 对应 1 GB 画出 4-bit 推算值。蓝色是 4-bit，灰色是 BF16。主干权重与 n-gram 表分属显存和主机内存，不能相加当单一显存需求。*

### 再看未来（等 4-bit / GGUF 量化落地后）

为了兼容 vLLM，循环层的三次执行被展开写死在权重文件里。按参数量推算：

- 主干权重：42B 压到 4-bit 仍需约 21 GB。即便未来推理引擎做权重去重，还原成 35B 独立参数，也要约 18 GB。
- 外挂记忆：主机内存还要装下 N-gram 嵌入表，4-bit 约 11.5 GB，保留原精度则需约 41 GB。Unsloth 在 Qwen4 上的实测显示，这张表的精度会明显影响输出分布，未必能压到很低精度。

[![Unsloth 官方 Qwen4 GGUF 精度保留曲线](/imgs/agnes-31-flash-qwen4-quants.png)](/imgs/agnes-31-flash-qwen4-quants.png)

*图 4　截取自 Unsloth 官方文档四组精度对照中的两组（MMLU-Pro 与 MATH-500）。虚线是 BF16 基线，蓝点是各档 Dynamic GGUF，竖线是 95% 置信区间；横轴为主模型与 engram 表两个文件的合计下载体积。*

结合这套账本，不同硬件的真实体验非常清晰：

- 8GB 显存普通电脑：装不下主体权重，只能把大量专家层卸载到内存让 CPU 算。速度会死死卡在内存带宽上，属于能出字、但谈不上流畅写代码。
- 真正的甜点配置：24GB 显存加 64GB 大内存主机，或者 32GB、48GB 及以上统一内存的设备（如大内存 Mac）。这才是能把这套架构跑顺的真实门槛。

## 04 / 一点预测：从 Agnes 看 2027 本地大模型

抛开刷榜争议，Agnes 3.1 Flash 释放了三个明确的行业信号，值得本地 AI 玩家提前关注：

1. 强底座加循环扩参加垂直 RL，会成为主流打法。从零预训练一个顶级模型太贵了。直接基于 Qwen4 这类优秀底座，用 Looped Transformer 在潜空间拉长思考深度，再针对编程、数学做定向 RL，成本极低、提分极快。接下来半年，社区里会出现大量这类专精型魔改底座。
2. 本地部署的瓶颈，正从纯拼显存转向拼内存容量与带宽。随着主机内存 N-gram 表（存算分离）加混合注意力成为标配，未来本地跑强模型，不再需要把所有参数硬塞进昂贵的显存里。大内存加高带宽，尤其是大统一内存架构，性价比会越来越突出。
3. 2027 上半年，消费级甜点硬件的编程体验会再上一个台阶。8GB 显存通吃顶级模型短期内依然是营销话术。但只要推理引擎补齐循环层权重去重、N-gram 异步预取和动态量化生态，2027 年上半年，在 24GB 显存或 48GB 统一内存的个人设备上，跑出接近顶级闭源模型日常写代码水准的开源模型，已经是大概率事件。

> 当下最务实的建议：Agnes 3.1 Flash 先观望，等社区 GGUF 量化和第三方实测出来再说。现在想在本地稳稳干活，非幻觉率 80%、量化生态成熟的 **Qwen4-35B-A3B** 依然是最稳的首选。

## 参考

- [Agnes 3.1 Flash 官方模型卡](https://huggingface.co/Agnes-AI/Agnes-3.1-Flash)
- [Agnes 3.1 Flash 官方评测数据（JSON）](https://huggingface.co/Agnes-AI/Agnes-3.1-Flash/blob/main/assets/benchmarks.json)
- [Agnes 3.1 Flash 官方基准对比图（SVG）](https://huggingface.co/Agnes-AI/Agnes-3.1-Flash/blob/main/assets/agnes-3.1-flash_benchmarks.svg)
- [Qwen4-35B-A3B 官方模型卡](https://huggingface.co/Qwen/Qwen4-35B-A3B)
- [Unsloth：Qwen4 35B-A3B 本地运行文档](https://unsloth.ai/docs/models/qwen4)
- [Unsloth：Dynamic 3.5 GGUF 说明](https://www.unsloth.ai/docs/zh/ji-chu-zhi-shi/dynamic-3.0-ggufs/unsloth-dong-tai-3.5-gguf)
