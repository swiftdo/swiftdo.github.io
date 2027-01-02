---
title: "Dyalith v0.5.1：零 CUDA，四张 V100 跑 DeepSeek"
description: "纯 Rust 引擎 Dyalith 1 月 2 日发布 v0.5.1，一连三个版本。官方写明，它用 4 张 32 GiB Volta 显卡不经 CUDA 运行 DeepSeek-V4.1-Flash，解码最高 284.1 tok/s。"
createTime: 2027/01/02 17:23:58
date: 2027-01-02
tags:
  - Dyalith
  - DeepSeek
  - Volta
  - 推理引擎
  - 开源
---

# Dyalith v0.5.1：零 CUDA，四张 V100 跑 DeepSeek

Dyalith 是一个用纯 std Rust 写的推理引擎，通过 Linux 驱动直连 NVIDIA 与 AMD 显卡，不链接 CUDA 或 ROCm。项目在 2027 年 1 月 2 日（UTC）连发 v0.4.0、v0.5.0 和 v0.5.1，GitHub 标记 v0.5.1 为最新版。官方文档写明，它在 4 张 Volta 显卡上以 284.1 tok/s 的解码速度运行 DeepSeek-V4.1-Flash。

## 本次发布的内容

Release 说明写明，v0.5.1 把 @Svette 的三个 Blackwell 拉取请求，#6、#7、#8叠加到 v0.5.0 上，并把工作区版本号从 0.2.0 对齐到 0.5.1。

- 面向 Blackwell sm_120a 新增融合预填充，用 LDSM.16.M88.4 与 64x64x64 IMMA.16832.S8 Tensor Core 做预填充，另加 M=1 的 SwiGLU GEMV、Br=8 的 FlashAttention 和 4 行 DeltaNet。发布说明记录，RTX 5080 运行 Qwen3.5-9B-Q4_K_M 时原始解码为 141.0 tok/s，512 token 预填充为 6,623 tok/s，无损投机解码为 1,010 至 1,165 tok/s。
- 新增 Q8_G32 压缩 KV 缓存，支持 16 GiB GDDR7 上的 128K 上下文；配套一个 2 GiB、按租户隔离的 LRU 前缀缓存（Sm120PrefixCache），以及 OpenAI 兼容的 `tool_calls` SSE 流式输出。
- 新增 10 个 sm_120a SASS 内核（88 个 sm_120a 内核），提供 `--sm120-gqa`（GGUF）与 `--sm120-nvfp4`（W4A16_NVFP4、FP8、BF16 的 SafeTensors）两个入口，`--sm120-native-verify` 在 RTX 5080 上 10/10 通过。
- v0.5.0 带来 AMD CDNA 4 的不经 ROCm 路径：Instinct MI350X 直接经 `/dev/kfd`（ABI 1.23）和 HSA AQL 队列运行 7 个内核，执行前后均无 rocm、hip、hsa、llvm 映射。同版还加入 A100 80 GB、L4 24 GB、RTX A4000 16 GB 的实测计算套件，以及自动识别显卡的 `--probe`、`--verify`、`--serve`。
- v0.4.0 把 NVIDIA 支持扩展到 10 个架构（Maxwell 到 Blackwell，626 个经静态审计的 SASS 内核），并记录 4 卡 V100 运行 DeepSeek-V4.1-Flash 的数据。

[![Dyalith 官方基准插图](/imgs/horizon-2027-01-02-dyalith-v051-official-benchmarks.png)](/imgs/horizon-2027-01-02-dyalith-v051-official-benchmarks.png)

*图 1　Dyalith 官方 README 的基准图（浅色版）。左栏为 DeepSeek-V4.1-Flash 在 4 卡 Volta 上原生 MXFP4 格式的冷预填充，相对 CUDA 基线为 3.4 倍到 5.1 倍；右栏为单张 V100S 上的 2 比特矩阵乘吞吐。*

## DeepSeek-V4.1-Flash 的官方数字

README 与 BENCHMARKS.md 把 DeepSeek-V4.1-Flash 列为基准表的第一个模型，写明其为 476 GiB 的 MoE 模型。官方数据分两种格式：未改动的 Hugging Face 原生 MXFP4 SafeTensors，以及用于对比的 IQ2_XXS GGUF。

- IQ2_XXS GGUF 在代码生成任务下解码 284.1 tok/s，热态 115.4 tok/s，对应预填充 3,834 tok/s（20.9 秒），VRAM 专家命中率 95% 到 99%。
- IQ2_XXS 配合 10.5M TurboQuant KV 缓存时，300K 与 829K 上下文的现场记录为解码 188.6 与 102.2 tok/s，预填充 3,580 与 3,326 tok/s，峰值 4,460 tok/s。
- 原生 MXFP4 的 248K、488K、813K 冷预填充记录为 2,537、2,987、3,647 tok/s。官方写明 813K 处峰值 5,224 tok/s 时功耗为 741 W，相对 CUDA 为 3.4 倍到 5.1 倍；1M FP4 KV 的解码峰值为 142.3 tok/s。
- BENCHMARKS.md 的 LRU 缩放表里，10.5M TurboQuant 在 TP=4 热态下解码 79.20 tok/s，TP=3 热态 48.56 tok/s，TP=2 与 TP=1 冷态为 19.67 与 13.50 tok/s；原生 MXFP4 在 4 卡热态下为 31.38 tok/s。

[![BENCHMARKS.md 中 V4.1-Flash 的解码数字](/imgs/horizon-2027-01-02-dyalith-v051-fig1-decode.svg)](/imgs/horizon-2027-01-02-dyalith-v051-fig1-decode.svg)

*图 2　深色条为 BENCHMARKS.md 的 v0.5.1 面板中 IQ2_XXS 与 10.5M TurboQuant 的解码数字，浅色条为同一文件 Notes 表中 10.5M TurboQuant 在 1 至 4 卡上的 serve LRU 解码数字，单位为 tok/s。*

README 的现状说明写道，17 个架构里有 7 个在实体 GPU 上跑过。DeepSeek-V4.1-Flash 的完整服务属 Volta sm_70 一项，RTX 5080、GTX 1070 等其余实测卡型的完整 LLM 结果对应 Qwen、Llama 等模型。A100、RTX A4000、L4 与 MI350X 目前只有 HAL、DMA 与计算套件结果，官方写明这些卡的完整 LLM 吞吐尚未进入基准表。

[![Dyalith 官方执行路径插图](/imgs/horizon-2027-01-02-dyalith-v051-official-architecture.png)](/imgs/horizon-2027-01-02-dyalith-v051-official-architecture.png)

*图 3　Dyalith 官方 README 的执行路径图（浅色版）。图中列出 28 个 crate 分成 8 层、818 个经审计内核，该数字是插图绘制时的口径；v0.5.1 的文字说明为 841 个内核、17 个架构。*

## 固定显卡要求与运行前提

官方基准页写明，所有 4 卡 Volta 行都来自同一台混合配置机器：2 张 V100S 加 2 张 PG500，每张 32 GiB HBM2，走 PCIe 且没有 NVLink。1 卡到 3 卡的数据取同一批 32 GiB 级别显卡的子集。

- 参考主机为双路 Xeon Gold 6240R、640 GiB DDR4-2400 ECC 内存和 2 块 NVMe 组成的 RAID0。官方记录的显存占用为每卡 32,007 / 32,768 MiB，NUMA 绑定的 2 MiB 大页占 259.7 GiB，Engram 常驻内存 189.17 GiB，热启动耗时 169 到 180 秒。
- README 写明软件走 Linux 的 `ioctl`、MMIO doorbell 与 HSA AQL 数据包，直接访问 `/dev/nvidiactl`、`/dev/nvidia*`、`/dev/nvidia-uvm` 与 `/dev/kfd`；可执行文件只链接 libc、libm 与 libgcc_s，不依赖 libcuda、libcublas、ptxas、rocm、hip、hsa 或 llvm。
- 仓库 `contrib/` 目录提供 4 卡 V100 的服务器预设 `maya-preset-4x-v100.json`。预设把模型目录指向 DeepSeek-V4.1-Flash-1214，写明 `num_layers` 为 40，`gpus` 为 0 到 3，监听 `127.0.0.1:8091`，`kv_mode` 为 streaming，`kv_format` 为 turboquant，`max_context` 为 262144，并发槽位 2，默认 `temperature` 为 0.0。同一目录还有 systemd 用户单元 `volta-tc-server.service`，以 `--serve --config` 启动服务。

## 安装与最小用法

README 没有列发布包或安装脚本，给出的方式是把仓库克隆下来，用 Cargo 从源码构建。官方没有写明最低 Rust 版本，Cargo.toml 标注的 edition 为 2021。

```bash
git clone https://github.com/dyalith/dyalith
cd dyalith
RUSTFLAGS="-D warnings" \
cargo test --workspace
```

README 记载的预期结果是 541 个工作区单元测试通过。通用版可执行文件可用下列命令构建，官方称默认包含全部 17 个架构，带服务端与审计功能。第二条命令分三行写，与 README 中单行的 `RUSTFLAGS="-D warnings" cargo build --release --bin dyalith` 等价。

```bash
export RUSTFLAGS="-D warnings"
cargo build --release --bin dyalith
./target/release/dyalith --probe
./target/release/dyalith --verify
```

`--probe` 与 `--verify` 会自动识别已安装的 NVIDIA 或 AMD 显卡，并运行对应的硬件检查。按需精简时，官方给出两种单厂商构建。Volta 构建的 feature 为 `nvidia-sm70`，AMD 构建的 feature 为 `amd-cdna,verify`，两者都以 `--no-default-features` 开头，对应 README 记录的 8.2 MiB 与 914 KiB。

服务模式按 README 用 `--serve --config` 加载配置文件启动，4 卡 V100 的配置可取自 `contrib/maya-preset-4x-v100.json` 中的 `model_dir`、`gpus`、`kv_format`、`max_context` 等字段。README 说明 `--serve` 启动 OpenAI/SSE 兼容接口与内嵌 WebUI，并自动选择后端。

## 官方注明的状态与限制

README 的硬件状态说明写道，17 个架构里有 10 个只通过离线静态审计，尚未在实体卡上执行，包括 Maxwell、Tesla P100、Turing 与多款 AMD 显卡。官方邀请持有这些卡的 Linux 用户运行 `--verify` 并提交输出。

模型范围方面，DeepSeek-V4.1-Flash 的完整服务只在 Volta sm_70 一项下有数据。v0.5.1 的 Blackwell 与 Pascal 吞吐数字对应 Qwen3.5、Llama-3 8B 等模型，A100、RTX A4000、L4 与 MI350X 目前只有 HAL、DMA 与计算套件结果，完整 LLM 吞吐尚未进入基准表。

精度方面，官方把 MXFP4 的 0 ULP 表述为与 CPU 的 MoE 结果一致。基准表还记录 63 项质量测试 62 项通过（98.4%），写明与 CUDA 基线持平；该测试位于 Volta 遥测小节，表内未逐字注明所跑模型。

读数口径上，README 的速览表把 DeepSeek-V4.1-Flash 的解码写成区间 102.2 至 284.1 tok/s。BENCHMARKS.md 的 Notes 写明，829K 上下文下的 102.2 tok/s 和 300K 下的 188.6 tok/s 是 10.5M TurboQuant KV 的现场记录，284.1 tok/s 是 IQ2_XXS GGUF 的代码生成数字。另有 1 至 3 卡的预填充数据，官方标明将在 v0.5.2 重新测完。

许可方面，仓库名为“MIT + No Claude or OpenAI License”。LICENSE 把 Anthropic 与 OpenAI 及其关联方列为排除对象，不授予它们任何使用、复制、训练、评估或蒸馏该作品的权利，也不得向其再许可；对其他用户按 MIT 条款授权。

部署默认值方面，SECURITY.md 写明服务默认绑定 `127.0.0.1`。文档要求除非前置 TLS 与强 `--api-key`，否则保持只监听本机，并且不要提交含真实 `api_key` 的配置文件。官方同时提示，项目直接操作内核设备节点并输出原始机器码。

以上数字均来自项目方 README、BENCHMARKS.md 与 Release 说明，本文未在本地硬件上复现。

## 参考

- [GitHub 仓库 dyalith/dyalith 与 README](https://github.com/dyalith/dyalith)
- [Release v0.5.1](https://github.com/dyalith/dyalith/releases/tag/v0.5.1)
- [Release v0.5.0](https://github.com/dyalith/dyalith/releases/tag/v0.5.0)
- [Release notes（Atom）](https://github.com/dyalith/dyalith/releases.atom)
- [官方基准页 dyalith.ai/benchmarks 与 BENCHMARKS.md](https://dyalith.ai/benchmarks)
- [4 卡 V100 服务器预设 maya-preset-4x-v100.json](https://github.com/dyalith/dyalith/blob/main/contrib/maya-preset-4x-v100.json)
- [LICENSE（MIT-NoClaude-OpenAI-1.0）](https://github.com/dyalith/dyalith/blob/main/LICENSE)
- [SECURITY.md](https://github.com/dyalith/dyalith/blob/main/SECURITY.md)
