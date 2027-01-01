---
title: "Tez 发布：1.75 比特 DeepSeek 变体单台 Spark 可跑"
description: "Zerval Network LLC 发布 Tez：把 DeepSeek-V4.1-Flash-1214 量化到 1.75 比特，单台 DGX Spark 跑 512K 上下文与 4 路并发，靠第二遍循环找回约 37% 的精度损失。"
createTime: 2027/01/02 02:23:02
date: 2027-01-01
updateTime: 2027-01-02
tags:
  - Tez
  - DeepSeek
  - DGX Spark
  - 量化
  - vLLM
---

# Tez 发布：1.75 比特 DeepSeek 变体单台 Spark 可跑

Zerval Network LLC 发布 Tez（项目名 Tezcatlipoca），这是 DeepSeek-V4.1-Flash-1214 的一个 1.75 比特 EXL3 量化变体，目标是让模型在单台 NVIDIA DGX Spark 上以 512K 上下文运行。作者给出 0.2 版的模型卡、技术说明与配套的 vLLM 分支。

## Release 0.2 的改动

模型卡写明这是 0.2 版。权重文件沿用 0.1 版的量化包，新增循环适配器目录 `X2-000075`，serving 分支为 `dsv41-loop-gb10`。发布提交的说明列了四项：

- 循环适配器新增 `low` 部件，即循环核心以下各层的 LoRA，并加入路由专家部件 `xp.safetensors`。
- 为解码规模的调用加入融合 LoRA 内核（fused decode LoRA kernels）。
- 服务端检测到推理段反复输出同一段文本时会将其关闭，让这一轮正常结束。
- 启动器的默认值与 README 更新到 0.2。

README 写明从 0.1 升级只需换新的适配器目录与分支，镜像不必重建，因为插件在启动时挂载。模型卡同时提醒，量化包、drafter 与循环适配器是为彼此配套的，混用其他版本会损失质量或速度。

## 第二遍循环与适配器

按技术说明，第一遍是普通前向计算，第二遍只重跑模型上层的一部分。第二遍的输入由一个小型训练模块取自第一遍前后两个状态，期间启用为这个量化版训练的适配器，最后用对比解码把结果推离单遍结果。

早期适配器只放在模型上部。作者测出量化损伤更多出自更低的层，因此当前适配器也作用于低层与路由专家。`X2-000075` 的 `loop.json` 列出三组：`low` 覆盖第 14 至 23 层，`core` 覆盖第 24 至 35 层，`coda` 覆盖第 36 至 39 层。模型卡写明多数权重在 1.5 到 2 比特之间，受损最重的部分给了更多比特或保持原值。

[![Tez 各版循环适配器覆盖的层号与第二遍重跑区间](/imgs/horizon-2027-01-01-tezcatlipoca-175bit-spark-fig1-layers.svg)](/imgs/horizon-2027-01-01-tezcatlipoca-175bit-spark-fig1-layers.svg)

*图 1　按基线的 40 层编号。0.1 版的 F1 适配器只覆盖第 24 至 39 层，0.2 版的 X2 多出第 14 至 23 层的 low 组；粉色底块是第二遍从第 24 层重跑到第 39 层的范围。数据来自模型 config.json 与各适配器的 loop.json。*

## 官方自测的精度与速度

技术说明写明，以留出文本上离全精度模型的距离计，Tez 找回约 37% 的量化精度损失，是同一量化下原始 LoopCD 方案的约 2.2 倍。把 37% 在 1.75 比特与 4 比特之间线性折算，相当于约 2.6 比特；作者注明这只是粗略估计，并非对真实 2.6 比特量化的实测。额外精度不以权重形式存储，是运行时施加的约 350 MB 训练修正，约花 5% 的速度。

92 道题分三套（LiveCodeBench 53 题、Agentic 19 题、Hard 20 题），同一 harness 与设置下对比四个配置，括号内为输出 token 数：

- 全精度：解出 78 题（863K）。
- 纯量化：解出 74 题（968K）。
- 循环加 A1 适配器：解出 72 题（856K）。
- 循环加 F1 适配器：解出 76 题（845K）。

[![Tez 在 92 道题上四个配置的解出题数与输出 token](/imgs/horizon-2027-01-01-tezcatlipoca-175bit-spark-fig2-tasks.svg)](/imgs/horizon-2027-01-01-tezcatlipoca-175bit-spark-fig2-tasks.svg)

*图 2　条形长度对应解出题数，行尾是输出 token 数。循环两列用的是 0.1 版的 A1 与 F1 适配器。数据来自模型卡与技术说明。*

技术说明写明表中循环两列用的是 0.1 版的 F1 与 A1，用 0.2 的 X2 适配器的那轮评测尚未跑完。模型卡提示，同一配置反复跑，总数浮动 2 到 3 题。技术说明另记：纯量化在 agentic 测试的 10 次里有 7 次陷入重复输出 token，加适配器后的 10 次未复现，作者注明样本很小；超长 agent 会话里仍会出现推理反复输出一段文本，服务端会检测并结束它。

速度数字都出自作者的 Spark。模型卡记循环版单流约 35 tok/s，四流合计约 57 tok/s，读 4.6 万 token 的提示约 505 tok/s，启动服务 18 到 24 分钟。技术说明的对比是单遍约 40 tok/s、读同一提示约 68 秒，循环版约 91 秒。四流约 57 tok/s 与单流约 35 tok/s 这两个数在模型卡与 NVIDIA 开发者论坛帖中一致。

[![Tez 单流速度、长提示读取耗时与模型文件体积](/imgs/horizon-2027-01-01-tezcatlipoca-175bit-spark-fig3-speed.svg)](/imgs/horizon-2027-01-01-tezcatlipoca-175bit-spark-fig3-speed.svg)

*图 3　灰色为单遍，蓝色为循环版，均为 Zerval 自测。下方是模型文件的磁盘占用，三段合计约 340 GB；Engram 表不加载进内存。数据来自模型卡与技术说明。*

## 官方写明的前置条件

- 一台 DGX Spark（GB10，128 GB 统一内存），装 Docker 与 NVIDIA 运行时。模型卡写明服务占用 121 GB 中的约 110 GB，这台 Spark 不能同时做别的事。
- 启动服务的用户需免密 `sudo`：启动器加载时会清页面缓存，并调整 `vm.extfrag_threshold`、THP 整理与磁盘预读。
- 磁盘：模型卡写约 320 GB 给权重与 Engram 表（122 GB 加 190 GB），冷专家存储另需约 28 GB。Engram 表不载入内存，运行时从磁盘按行读取，宜放快速 NVMe。
- 目录：`/models/dsv41-1.75-vllm/` 放量化包与 Engram 表，`/models/adapter/checkpoints/X2-000075/` 放循环适配器。
- 模型卡写明不能用普通 transformers、vLLM 或 exllamav3 加载，需作者提供的 vLLM 分支。

## 安装与启动命令

`gb10/README.md` 把流程分四步：构建镜像、摆放模型、生成冷专家存储、启动。镜像在 Spark 本机编译，README 要求在不跑 GPU 容器时构建，编译内存上限 88 GB，并要完整克隆，浅克隆缺少上游提交会失败。下面的克隆命令用 `G`、`R` 两个变量代替网址与目录，与 README 原文等价。

```bash
G=https://github.com/Zerval-Network-LLC
R=~/src/vllm-gb10-looper
git clone -b dsv41-loop-gb10 \
  $G/vllm-gb10-looper $R
$R/gb10/build/install.sh
```

这一步产出 `dsv41-serve:v5` 镜像，含为 sm_121 编译的 vLLM wheel、补丁系列、exllamav3 1.6.0 与插件入口。模型摆好后，用同一镜像运行 `make_cold.py`，参数依次是模型目录、每层留在磁盘的专家数 96、输出目录 `cold96d` 与 `--counts` 用量表。耗时几分钟，写出约 28 GB，需在服务停止时执行。下面的 `D`、`M`、`C`、`S` 是四个路径或镜像名的缩写，参数与 README 相同。

```bash
D=dsv41-serve:v5
M=/models/dsv41-1.75-vllm
C=/make_cold.py
S=$PWD/gb10/tools/cold/make_cold.py
docker run --rm --network none \
  -v /models:/models \
  -v $S:$C:ro \
  --entrypoint python3 $D \
  $C $M 96 $M/cold96d \
  --counts $M/route_counts.json
```

启动、查看状态与停止的命令如下。

```bash
cd gb10/launch
./serve.sh spark-single-nvme
./dsv41_tp1.sh status
./dsv41_tp1.sh logs 100
./dsv41_tp1.sh down
```

`spark-single-nvme` 是默认配置，对应只有一块 NVMe 的 Spark。README 写明 API 兼容 OpenAI，端口 8000，模型名 `dsv41-loop`，启动约 20 分钟。配置里 `MAX_SEQS=4`、`MAX_LEN=524288`、KV 缓存 3 GiB。模型卡还写明服务带投机解码，用基线自带的 MTP 块作 drafter、每次 5 个草稿 token；一个提示最多 4 张图，客户端不传采样参数时默认 `top_p` 0.95。

## 官方注明的限制与许可

- 权重是 DealignAI 与 Lyber AI 修改的 `DeepSeek-V4.1-Flash-1214-UNCENSORED` 的量化版，后者又是 DeepSeek `V4.1-Flash-1214` 的修改版。模型卡写明两份许可证同时适用：DealignAI 社区模型许可证 v0.3 对应 `LICENSE`，DeepSeek 基线的 MIT 许可证对应 `LICENSE.upstream`。模型卡还注明，这项工作未获 DealignAI、Lyber AI 或 DeepSeek 的认可。
- 许可证 v0.3 在第 3 节保留托管推理权，可在自有或租用的机器、云上内部运行，但不授权向他人提供 Hosted Model Service，原文点名 API、聊天机器人、批量推理、公开演示与模型路由等，不论收费与否。第 4 节允许用模型产出交付给客户的成品并收费。第 5 节要求在再分发时附上许可证、发布记录与上游许可证，并标明修改出自谁。
- 服务端许可：vLLM 为 Apache-2.0，补丁与构建脚本取自 Apache-2.0 的 `dgx-spark-deepseek-v41` v2.0，exllamav3 为 MIT，本分支新增部分为 Apache-2.0。技术说明写明暂不并入 vLLM 上游，理由是改动太针对这块硬件与这个模型。
- 性能边界：启动后头 30 到 60 分钟，长提示最多慢 20%。可选方案里，第二块 NVMe 放冷专家存储，第二台机器的内存镜像则只在另一请求读长提示时让生成快约 5% 到 10%。
- 作者记录的后续工作：用更多数据训练适配器、为投机解码重训 draft head、提升开启循环时的生成速度、降低从 NVMe 加载专家的成本、补充更难推理任务的评测。

## 参考

- [Tezcatlipoca 技术说明（writeup）](https://jakefox.de/writeups/tezcatlipoca)
- [Hugging Face 模型卡：Zerval-Network-LLC DeepSeek-V4.1-Flash-1214-uncensored-GB10-1.75](https://huggingface.co/Zerval-Network-LLC/DeepSeek-V4.1-Flash-1214-uncensored-GB10-1.75)
- [DealignAI 社区模型许可证 v0.3 LICENSE 文件](https://huggingface.co/Zerval-Network-LLC/DeepSeek-V4.1-Flash-1214-uncensored-GB10-1.75/blob/main/LICENSE)
- [vllm-gb10-looper 分支 dsv41-loop-gb10](https://github.com/Zerval-Network-LLC/vllm-gb10-looper/tree/dsv41-loop-gb10)
- [gb10/README.md：构建、冷专家与启动说明](https://github.com/Zerval-Network-LLC/vllm-gb10-looper/blob/dsv41-loop-gb10/gb10/README.md)
- [Release 0.2 提交说明（2027-01-01 15:03 UTC）](https://github.com/Zerval-Network-LLC/vllm-gb10-looper/commits/dsv41-loop-gb10)
- [NVIDIA 开发者论坛发布帖（2027-01-01 15:46 UTC）](https://forums.developer.nvidia.com/t/tez-looped-deepseek-v4-1-flash-1214-on-a-single-dgx-spark-with-effective-2-6-bits/394645)
- [Hugging Face 文件列表（loop-adapter/X2-000075/loop.json 等）](https://huggingface.co/Zerval-Network-LLC/DeepSeek-V4.1-Flash-1214-uncensored-GB10-1.75/tree/main/loop-adapter/X2-000075)
