---
title: "vLLM-Omni 支持 MAGI-2：NVFP4 省 84 GiB，误差变大"
description: "整理 vLLM 官方博客与仓库文档：vLLM-Omni 首日支持 Sand.ai 的 MAGI-2，8 卡 B300 上专家换 NVFP4 峰值显存降 84.01 GiB，RGB 平均绝对误差从 1.44 升到 7.23。"
createTime: 2026/12/29 02:06:30
date: 2026-12-28
updateTime: 2026-12-29
tags:
  - vLLM-Omni
  - MAGI-2
  - 视频生成
  - 量化
---

# vLLM-Omni 支持 MAGI-2：NVFP4 省 84 GiB，误差变大

vLLM-Omni 团队与 Inferact 在 2026 年 12 月 29 日发布博客，宣布 vLLM-Omni 首日支持 Sand.ai 的 MAGI-2：一个 482B 参数的扩散 Transformer，同时生成视频与立体声音频。旧版仓库同时合入了 MAGI-2 的部署 recipe。本文按官方博客的数据与官方 recipe 的命令，整理它的结构、8 卡 B300 上的量化实测、稀疏注意力结果与启动方式。

[![MAGI-2 架构示意图：视频与音频两条流分别经编码器进入联合去噪的 DiT 与 MoE 层，再经各自的解码器输出](/imgs/horizon-2026-12-28-vllm-omni-magi2-magi2-architecture.png)](/imgs/horizon-2026-12-28-vllm-omni-magi2-magi2-architecture.png)

*图 1　博客图 1，MAGI-2 将视频与音频去噪后分别解码。图片来自 vLLM Blog。*

## 模型结构：联合去噪，输出最长 30 秒

下面七项来自博客的模型配置表：

- 参数与层数：扩散 Transformer 共 482.26B 参数，其中路由专家 463.86B；每次前向激活 26.72B 参数，其中路由部分 14.50B。共 40 层，前后各 2 个 dense 层、中间 36 个 MoE 层。
- 隐藏维度与残差：隐藏宽度 6,144，四条残差流由流形约束超连接（mHC）串起。
- 注意力：分组查询注意力，64 个查询头、8 个 KV 头，每头 128 维。
- MoE 路由：16 个宽度 512 的路由头，每个头在 256 个专家的池子里选 top-8。单个 token 激活该层 4,096 个路由专家中的 128 个，下一 token 可换一批。
- 条件输入：Qwen3.5-27B 的 prompt 特征、Wan2.2 视觉 latent 与 εar-VAE 音频 latent。
- 采样与输出：16 步 Euler，视频 shift 7、音频 shift 3，不用无分类器引导。视频解码器 Turbo-VAED，音频解码器 εar-VAE，目标时长最长 30 秒。

多模态 token 在同一序列里。博客算过：10 秒 720p、25 fps 的咖啡馆 prompt 有 250 帧，对应 63 个时间切片、45×80 的位置，共 226,800 个视频 token；同一条的音频只有 431 个 token。40 层在每个去噪步同时更新两条流，噪声调度不同，注意力跨两流。首帧可以锁定，也可附带参考图片、视频和音频，prompt 按 `ref_1`、`ref_2` 的顺序引用。

8 卡 8 路 Ulysses 下，按路由头切分专家：每个 worker 持有 2 个路由头及其全部 512 个专家。每个 token 的头结果在两次 all-to-all 之间完成打分、top-8 与加权求和，每个方向、每个头只传一个 512 维向量。

[![专家放置示意图：16 个路由头分配到 8 张或 4 张 GPU 上，每张 GPU 持有若干头与对应的专家池](/imgs/horizon-2026-12-28-vllm-omni-magi2-magi2-routing.png)](/imgs/horizon-2026-12-28-vllm-omni-magi2-magi2-routing.png)

*图 2　博客图 2，16 个路由头在 8 卡与 4 卡上的分配，标注的是 BF16 路由权重占用。图片来自 vLLM Blog。*

## 8 卡 B300 量化实测：显存降 84.01 GiB，误差上升

官方在 8 张 B300 上用同一段 10 秒咖啡馆 prompt 对比四种路由专家精度：1280×720、25 fps、16 步、seed 42，相同的编码 prompt、开发权重与 dense 注意力。注意力、共享专家与其他分支保持原精度。每种配置只计时一次。

[![四种专家精度在 8 卡 B300 上的峰值显存、耗时与相对误差条形图](/imgs/horizon-2026-12-28-vllm-omni-magi2-fig1-precision.svg)](/imgs/horizon-2026-12-28-vllm-omni-magi2-fig1-precision.svg)

*图 3　博客表格里的峰值显存、耗时与 RGB 平均绝对误差。显存是 8 张卡中单卡最高分配；误差是相对 Native BF16 原始视频帧的 0–255 平均绝对误差。*

- Native BF16：116.05 秒，峰值 166.98 GiB，作为误差参考。
- FlashInfer BF16：113.36 秒，峰值 173.42 GiB，RGB 误差 1.44。即使同为 BF16，两种实现的像素也不同。
- FlashInfer MXFP8：114.15 秒，峰值 114.73 GiB，RGB 误差 2.37。
- FlashInfer NVFP4：111.58 秒，峰值 89.41 GiB，RGB 误差 7.23。

按博客口径，NVFP4 把单卡最高分配从 173.42 GiB 降到 89.41 GiB，减少 48.4%；耗时方面三种 FlashInfer 运行相差不到 3 秒，作者明说不把 1.78 秒当作可复现的加速。两者产生的像素差异明显：FlashInfer BF16 到 NVFP4 的 RGB 误差从 1.44 升到 7.23。作者注明没有给音频质量与口型同步打分，时间也不含模型加载、专家转换、写盘与 MP4 编码。

[![咖啡馆场景的生成视频静帧，FlashInfer BF16 配置下的 10 秒 prompt 画面](/imgs/horizon-2026-12-28-vllm-omni-magi2-magi2-cafe-bf16.jpg)](/imgs/horizon-2026-12-28-vllm-omni-magi2-magi2-cafe-bf16.jpg)

*图 4　博客演示视频的封面帧，咖啡馆 prompt 在 FlashInfer BF16 配置下的输出。图片来自 vLLM Blog。*

## Sol-Attn 只对 RTX PRO 6000 全面更快

量化专家后，注意力仍是 226,800 个视频 token 的全量两两计算。Sol-Attn 把序列切成 64 token 的块，用查询块均值估计每个键块是否需要逐 token 注意力：当前块、相邻块与超过阈值的块全量算，其余用键均值与值求和近似；含音频、文本或参考输入的块保持 dense。

单算子计时里，93,795 个 token 的合成输入让 Sol-Attn 在 RTX PRO 6000 上比 dense FlashAttention-2 快 3.55 倍，RTX 5090 上快 3.31 倍。到了 8 卡端到端服务，三个 4 秒 720p 请求的结果如下。

[![Sol-Attn 与 Dense 在 RTX PRO 6000、H100、H200、B200 四套 8 卡系统上的服务端耗时比](/imgs/horizon-2026-12-28-vllm-omni-magi2-fig2-attn.svg)](/imgs/horizon-2026-12-28-vllm-omni-magi2-fig2-attn.svg)

*图 5　博客表格的耗时比，大于 1 表示 Sol-Attn 更快。每组每个后端一次请求，使用开发权重；不同系统可能在不同机器上跑。*

- RTX PRO 6000：纯文本 128.97 秒降到 79.32 秒，首帧 145.56 秒降到 84.33 秒，混合参考 229.60 秒降到 180.46 秒，三个输入都更快，几何平均服务端时间少 34.6%。输出的 102 帧 SSIM 分别为 0.677、0.799、0.899。
- H100、H200、B200 上混合参考都变慢，B200 从 54.48 秒变成 79.76 秒。作者说这三种卡在混合参考下保留 dense 注意力。
- SSIM 不含音量与音画对齐；作者在纯文本对比里也说明树影构图不同、Sol-Attn 那段的音频更安静。

离线延迟方面，InferRSI 对三个 10 秒 720p 工作负载各跑三次取中位数均值：8 张 B300 上从 131.12 秒降到 120.57 秒（8.0%），4 张 B300 上从 306.87 秒降到 246.03 秒（19.8%）。该口径不含 MP4 编码、写盘与 HTTP；4 卡结果同时改了权重放置与解码布局，博客写明不能只归因于一个因素。博客还展示了 H100 上的层复制停顿：开启 Sol-Attn 后 4 秒片段的 4,096 次预取里有 256 次（6.25%）没赶上，但服务端时间仍从 62.16 秒降到 39.81 秒。

## 启动前的准备与最小调用

官方 recipe 要求先把五个组件放进同一个模型目录：完整 checkpoint 约 955 GiB，包含 41 个 shard 的 transformer、Turbo 视频解码器、Qwen3.5-27B 文本编码器、Wan2.2 VAE 与音频 VAE。下面的下载命令摘自 recipes 的 README，其余三个组件用相同写法。

```bash
pip install huggingface_hub
M=/models/MAGI-2
hf download sand-ai/MAGI-2 \
  --local-dir $M/base
hf download Qwen/Qwen3.5-27B \
  --local-dir $M/text_encoder
```

官方博客给的入口是一个 Docker 容器：需要 Linux 与 NVIDIA Container Toolkit。前三行把官方那条较长的 `--mount` 参数拼进变量 `MO`，值与原命令相同，`docker run` 只打开 shell，不启动服务。

```bash
M=/models/MAGI-2
T=type=bind
MO="$T,src=$M,dst=$M,readonly"
docker run --rm -it --gpus all \
  --network host --shm-size=64g \
  --ulimit memlock=-1:-1 \
  --mount "$MO" \
  --entrypoint /bin/bash \
  vllm/vllm-omni:magi-2
```

源码安装对应发布 wheel 版本 vLLM 0.34.0；仓库的 CUDA 安装文档注明，当前 checkout 指向 vLLM 0.36.0，该组合尚未用 vLLM-Omni 验证。

```bash
uv pip install vllm==0.34.0 \
  --torch-backend=cu130
uv pip install vllm-omni==0.34.0
uv pip check
```

vLLM-Omni 官方仓库 recipes 目录里，这组 recipe 的索引提交时间是 2026-12-28 16:38 UTC（北京时间 12 月 29 日 00:38）。官方仓库的 README 写明 vLLM-Omni 使用 Apache 2.0 许可证。

## 官方注明的运行要求与限制

官方 recipe 按 GPU 分别给出启动命令。下面摘 B300 一页，把三条超过行宽的选项拆成两行续写，`bash` 拼接后参数与原命令一致。服务器一次只处理一个请求。

```bash
VLLM_WORKER_MULTIPROC_METHOD=spawn \
vllm serve /models/MAGI-2 --omni \
--model-class-name \
Magi2VideoPipeline \
--host 127.0.0.1 --port 8000 \
--num-gpus 8 \
--tensor-parallel-size 1 \
--text-encoder-tp-size 8 \
--ulysses-degree 8 \
--ulysses-a2a-backend auto \
--vae-patch-parallel-size 8 \
--vae-parallel-mode tile \
--vae-use-tiling --dtype bfloat16 \
--enforce-eager --max-num-seqs 1 \
--init-timeout 2400 \
--stage-init-timeout 1800
```

服务起来之后，用 curl 7.76 或更新版本向 `/v1/videos` 发文本请求，或访问 `/v1/videos/sync` 同步拿回 MP4。下面的同步请求改自博客的咖啡馆示例，prompt 换成一句更短的铃声描述。

```bash
B=http://127.0.0.1:8000
U=$B/v1/videos/sync
S=num_inference_steps=16
curl --fail-with-body -sS $U \
  -H 'Accept: video/mp4' \
  -F prompt='A brass bell rings.' \
  -F seconds=5 -F size=1280x720 \
  -F fps=25 -F seed=42 -F $S \
  -o bell.mp4
ffprobe -v error -show_entries \
  stream=codec_type,width,height \
  -of json bell.mp4
```

- 异步接口：`POST /v1/videos` 返回带 `id` 的 job JSON；`GET /v1/videos/{id}` 查状态，`completed` 后用 `GET /v1/videos/{id}/content` 下载。5 秒请求在 25 fps 下返回 126 帧。同步与异步都支持首帧锁定与混合参考，上限是额外 50 张参考图、10 个视频与 10 段独立音频，同类素材合计不超过 60 秒。
- 测试过的 GPU 组合：recipes 的 CUDA 页给出了 H100、H200、RTX PRO 6000、B200、B300 各一页。博客只验证了 8 卡：H100/H200 用 FlashInfer FP8 并常驻 8 层，RTX PRO 6000 用 NVFP4 常驻 8 层，B200 用 FlashInfer BF16 全常驻，B300 用原生 BF16 全常驻。更长片段和更多参考输入会推高峰值显存。
- FlashInfer 的前提：需要带 CuTe DSL 与 `multi_head_latent_moe` 的构建，用 eager 模式、Ulysses 8、DiT TP1 与固定 BF16 源权重，关闭确定性模式、HSDP、LoRA 与 BF16 checkpoint 的 mmap 缓存，切换格式要重启服务。8 卡时每个 worker 在主机内存要暂存约 108 GiB 的 BF16 专家，父进程加缓冲还要留余量。
- 其它精度与特性都会改变输出：NVFP4、FP8、MXFP8、Cache-DiT 与窗口注意力都是如此。Sol-Attn 需要 0.5.0 与 CuTe DSL，不能和 Ring、AllGather-KV 或确定性模式同时开启。张量并行、Ring、HSDP、LoRA 等先在更小模型或单个算子上测过。
- 非 NVIDIA 平台：博客写 Intel XPU 与 Moore Threads MUSA 做过带音频的整模型文生视频，Ascend 的原生注意力、分组 MoE 与 rank-local offload 可用，910B/950DT 的 HTTP recipe 仍待端到端验证；MUSA 8 卡 MTT S5000 的 10 秒 BF16 测试用了每 worker 72 GiB 的 pinned host cache，不用该缓存的版本未验证。

## 参考

- [vLLM Blog：MAGI-2 on vLLM-Omni: Day-0 Support for OpenSource Largest MoE Diffusion Model（2026-12-29）](https://vllm.ai/blog/2026-12-29-magi2-day0)
- [博客源文件 _posts/2026-12-29-magi2-day0.md](https://github.com/vllm-project/vllm-project.github.io/blob/main/_posts/2026-12-29-magi2-day0.md)
- [vLLM-Omni 仓库 README（Apache 2.0）](https://github.com/vllm-project/vllm-omni)
- [recipes/SandAI/MAGI-2/README.md（权重准备）](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/README.md)
- [recipes/SandAI/MAGI-2/MAGI-2-CUDA.md（CUDA 推荐配置与实测）](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/MAGI-2-CUDA.md)
- [recipes/SandAI/MAGI-2/MAGI-2-B300.md（B300 启动命令）](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/MAGI-2-B300.md)
- [recipes/SandAI/MAGI-2/MAGI-2-requests.md（请求示例）](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/MAGI-2-requests.md)
- [vLLM-Omni CUDA 安装文档](https://github.com/vllm-project/vllm-omni/blob/main/docs/getting_started/installation/gpu/cuda.inc.md)
- [sand-ai/MAGI-2 模型页](https://huggingface.co/sand-ai/MAGI-2)
