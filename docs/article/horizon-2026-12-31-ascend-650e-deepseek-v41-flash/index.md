---
title: "昇腾 Atlas 650E 跑 V4.1-Flash，单卡解码 5078 t/s"
description: "华为计算 12 月 31 日发布 Atlas 650E 的 DeepSeek-V4.1-Flash 推理测试数据，基于 vLLM-Ascend v0.35.0rc 验证性版本，另附 DeepInfer 官方 README 的构建与限制。"
createTime: 2027/01/01 02:09:28
date: 2026-12-31
updateTime: 2027-01-01
tags:
  - DeepSeek
  - 昇腾
  - vLLM-Ascend
  - 推理部署
---

# 昇腾 Atlas 650E 跑 V4.1-Flash，单卡解码 5078 t/s

华为计算在 2026 年 12 月 31 日发布昇腾 Atlas 650E 适配 DeepInfer 算子库、部署 DeepSeek-V4.1-Flash 的测试结果，这是概念验证版本的数据。本文整理公布的架构、条件和测试数字，并附 DeepSeek 开源推理框架 DeepInfer 的官方运行要求。

## 发布口径与测试版本

IT 之家 12 月 31 日的报道称，华为计算官微当日发文，宣布 Atlas 650E 深度适配 DeepInfer 算子库，完成 DeepSeek-V4.1-Flash 模型的部署与推理优化。凤凰网科技转载了同一报道。

报道写明，这轮优化基于 vLLM-Ascend v0.35.0rc 的 POC 版本。POC 即概念验证，华为表示已提供面向测试验证的专属镜像，相关优化将持续合入 vLLM-Ascend 上游主干，随正式版本发布。

测试模型包含 5520 亿主干参数和 1960 亿 Engram 参数，对照版本为 vLLM-Ascend v0.34.0rc。

报道没有给出 650E 的加速卡数量、功耗和每卡显存等硬件规格，给出的是服务器级的 1P1D 与单机 8 卡两种配置。

## 测得的数字与条件

双机 16 卡采用 1P1D 架构，一台服务器负责预填充，另一台负责解码，配合 Engram 权重常驻 HBM 和解码端 W4A4 量化。在每输出一个 Token 的时延（TPOT）不超过 20 毫秒、KV Cache 命中率 100% 的条件下，16K 输入、1K 输出的单卡纯解码吞吐为 5237 tokens/s，128K 输入、1K 输出为 5078 tokens/s。

[![Atlas 650E 双机 1P1D 与 v0.34.0 对照的吞吐柱状图](/imgs/horizon-2026-12-31-ascend-650e-deepseek-v41-flash-atlas650e-compare.jpg)](/imgs/horizon-2026-12-31-ascend-650e-deepseek-v41-flash-atlas650e-compare.jpg)

*图 1　在上代测试版本与 v0.35.0rc POC 之间做的吞吐对照，测试模型为 DeepSeek-V4.1-Flash，TPOT 约束为 20 ms。图来自 IT 之家 12 月 31 日报道的配图，原图为华为计算公布。*

与 vLLM-Ascend v0.34.0rc 相比，128K 上下文场景的纯解码吞吐提升 61.7%，端到端吞吐提升 44.6%。16K 输入场景的增幅更大，纯解码吞吐与端到端吞吐分别提升 81.4% 和 48.0%。

在 128K 输入、1K 输出、缓存复用率 90% 的条件下，端到端吞吐达到每秒 12.50 个请求，满载平均首字时延 5.90 秒，单用户输出速度超过 120 tokens/s。

单机 8 卡也有一组数据。开启 Engram 主机内存卸载与共享后，单机 8 卡可运行完整的 DeepSeek-V4.1-Flash，最高支持 1M 上下文。128K 输入、1K 输出、缓存复用率 90% 时，TPOT 上限为 20 毫秒的整机输出吞吐为 792 tokens/s，上限放宽到 50 毫秒为 1485 tokens/s。

华为表示，所有测试项均未出现请求失败。报道也写明，测试采用模拟的专家负载分布和指定的投机解码采信长度，实际业务性能会随请求分布、专家负载和投机采信率变化。

## 算子和框架层面的改动

针对稀疏混合专家（MoE）模型里专家被高频路由、以及百万级上下文推理的问题，华为在算子和框架调度两个层面做了优化。

- MegaMoE 的路由专家采用原生 W4A4 计算，权重与激活均为 4 位精度，并以算子融合减少数据搬运。
- 原生 FlashMLA 在片上联合处理 FP8 局部滑窗和 FP4 压缩历史信息，减少中间数据回写。
- 高并发场景下，动态专家负载均衡机制追踪专家热度，在线迁移热门专家副本。
- Mooncake V2 把跨机 KV Cache 传输从批次级细化到请求级，单个请求的缓存到达解码端即可参与计算，无需等整批传输完成。

[![Atlas 650E、DeepInfer 与 vLLM-Ascend 三层优化分工示意图](/imgs/horizon-2026-12-31-ascend-650e-deepseek-v41-flash-fig1-stack.svg)](/imgs/horizon-2026-12-31-ascend-650e-deepseek-v41-flash-fig1-stack.svg)

*图 2　优化分布在推理框架、算子库和硬件三层：vLLM-Ascend 负责框架与调度，DeepInfer 提供专用算子库，Atlas 650E 是昇腾产品线的硬件层。条目转述自 IT 之家 12 月 31 日报道。*

## DeepInfer 官方 README 的运行要求

DeepInfer 是 DeepSeek 开源的推理框架，README 写明它支撑 DeepSeek 大规模线上服务，开源版提供离线推理所需的核心功能。当前只支持 DeepSeek-V4.1-Flash 一个模型，硬件为 NVIDIA SM100 GPU 和搭配 aarch64 主机的华为昇腾 950 NPU。

README 列出的前置条件为 Linux、GCC 13.0 及以上、Python 3.12。NVIDIA 平台另需 CUDA 13.2 及以上，昇腾平台另需 CANN 9.3。官方要求先建一个空的 Python 3.12 环境并激活。

```bash
# 昇腾平台把 nvidia 换成 ascend
export DEEPINFER_ACCELERATOR=nvidia
./build.sh
```

构建脚本会安装 `requirements-${DEEPINFER_ACCELERATOR}.txt` 中的依赖，再编译内置的第三方依赖和 DeepInfer 本体。

```bash
python examples/offline_inference.py
```

README 写明，首次运行会从 Hugging Face 下载 `deepseek-ai/DeepSeek-V4.1-Flash-1017`。改用 ModelScope 需先 `pip install modelscope` 并设置 `DEEPINFER_USE_MODELSCOPE=1`，使用本地副本则设置 `DEEPINFER_MODEL_DIR`。

## DeepInfer 官方注明的功能与边界

README 列出的特性包括 FlashMLA、DeepGEMM、DeepEP、TileKernels、DeepSelect 等优化内核，注意力 DP 与均衡 CP、MoE EP 加 EPLB 等并行方式，以及基于置信度调度的投机验证。

部分特性由环境变量控制。投机解码默认草稿长度为 5；确定性采样需要同时设置 `DEEPINFER_BATCH_INVARIANT=1`、`DEEPINFER_ENABLE_MTP_VARLEN=0`，并给 SamplingParams 传入固定的 `seq_seed`。解读器 SWA 有界重放需设置 `DEEPINFER_YOCO_PREFILL_TRUNCATION_MODE=compact` 和 `DEEPINFER_YOCO_PREFILL_KEEP_TOKENS=140`，保留的尾部须覆盖 SWA 窗口与最大回溯长度。

README 写明，要组成完整推理服务还缺三项未随本次开源发布的内容：KV 缓存系统；VE、Prefill、Decode 分离（引擎的大部分功能已实现）；跨数据并行副本的负载均衡。

README 附有昇腾 950 NPU 的解码性能曲线。测试条件为 EP64、DP64、384+64 个专家、上下文 131,072、固定 nextn=3 且单 token 接受率 75%，预填充用 8 个 NPU、解码用 64 个 NPU，全部在单个 scale-up 域内。该曲线是 DeepSeek 的昇腾 950 数据，和华为 650E 的测试不是同一组结果。

[![DeepInfer 官方 README 的昇腾 950 解码吞吐与交互性曲线](/imgs/horizon-2026-12-31-ascend-650e-deepseek-v41-flash-deepinfer-decode-ascend.png)](/imgs/horizon-2026-12-31-ascend-650e-deepseek-v41-flash-deepinfer-decode-ascend.png)

*图 3　横轴为单用户生成速度，纵轴为每个 NPU 的输出吞吐，点旁数字为每个数据并行副本的并发请求数。曲线来自 DeepInfer 官方仓库 README，测试硬件为昇腾 950 NPU、64 卡解码。*

许可证方面，DeepInfer 采用 Apache 2.0。README 致谢部分写明，DeepInfer 最初主要基于 vLLM 构建，并参考了 SGLang 和 TensorRT-LLM。vLLM 团队 12 月 14 日的博客同样致谢 DeepSeek 开源 DeepSeek-V4.1-Flash 与 DeepInfer 性能结果，称后者是其比较的参照。

## 参考

- [IT 之家：华为昇腾 Atlas 650E 推理提速：DeepSeek-V4.1-Flash 单卡解码突破 5000 tokens/s，吞吐最高提升 81.4%（2026-12-31）](https://www.ithome.com/1/050/668.htm)
- [凤凰网科技：华为昇腾 650E 推理提速：DeepSeek-V4.1-Flash 单卡解码突破 5000 t/s（2026-12-31）](https://tech.ifeng.com/c/8zJXvvzM5Qg)
- [DeepSeek 官方仓库：deepseek-ai/DeepInfer README](https://github.com/deepseek-ai/DeepInfer)
- [DeepInfer 构建脚本 build.sh](https://github.com/deepseek-ai/DeepInfer/blob/main/build.sh)
- [vLLM 博客：Serving DeepSeek-V4.1-Flash on Atlas 950 SuperPoD with vLLM Ascend（2026-12-14）](https://vllm.ai/blog/2026-12-14-atlas-950-superpod-deepseek-v41-flash)
