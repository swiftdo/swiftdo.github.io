---
title: "vLLM-Omni 首日支持 MAGI-2：显存省 84 GiB，误差 7.23"
description: "整理 vLLM 12 月 29 日博客与 vllm-omni 官方配方：MAGI-2 在八张 B300 等四种卡上的启动命令、四秒实测耗时与峰值显存，以及 Sol-Attn 的生效边界和官方写明的限制。"
createTime: 2026/12/29 11:21:37
date: 2026-12-29
tags:
  - vLLM-Omni
  - MAGI-2
  - 扩散模型
  - 多模态生成
---

# vLLM-Omni 首日支持 MAGI-2：显存省 84 GiB，误差 7.23

vLLM 团队 12 月 29 日在官方博客公布，vLLM-Omni 实现了对 Sand.ai 扩散模型 MAGI-2 的首日支持。MAGI-2 是 482B 参数的扩散 Transformer，一次生成视频和立体声音频。同日提交的 vllm-omni 官方配方按 GPU 给出启动命令与请求示例。

官方博客列出三类请求：纯文本生成视频与音频、一句提示词加一张首帧图，以及带参考图像、视频和音频的请求。权重在 Hugging Face 的 sand-ai/MAGI-2 仓库。

博客的咖啡店提示词带时间轴：2.4 秒处咖啡师把杯子放到碟子上，5.6 至 7.4 秒镜头转向她并说出「小心，还很烫」，雨声在背景持续。这段 10 秒视频用来测四种路由专家精度下的耗时、显存与画质。

## 模型结构与联合去噪

模型卡描述的结构是 40 层、隐藏宽度 6,144。前两层和后两层是稠密层，中间 36 层是 MoE，四条残差流由 mHC 串接，注意力为 64 个 query 头配 8 个 KV 头。

每个 MoE 层有 16 个路由头，每个头从自己的 256 个专家池里选前 8 个。一个 token 在该层激活 4,096 个路由专家中的 128 个。

[![MAGI-2 联合去噪流程图](/imgs/horizon-2026-12-29-vllm-omni-magi2-recipes-magi2-architecture.png)](/imgs/horizon-2026-12-29-vllm-omni-magi2-recipes-magi2-architecture.png)

*图 1　官方博客的通路图：初始噪声、文本特征和参考潜变量拼成一条序列，40 层 Transformer 在 16 步里去噪，最后分别解码成视频和立体声音频。截图来自 vLLM 官方博客。*

官方博客给出了一段咖啡店视频的 token 数。720p、25 帧每秒的 250 帧画面在潜空间里是 63 个时间片、每片 45×80 个位置，合计 226,800 个视频 token，同时段音频只有 431 个 token。

40 层 Transformer 在 16 步去噪里同步更新视频与音频两条流，两者噪声计划不同，注意力横跨两路。采样用 16 步 Euler，视频 shift 为 7、音频 shift 为 3，不开无分类器引导。输出分别走 Turbo-VAED 和 εar-VAE，最长 30 秒。

## 八张 B300 上的四种精度对比

博客测了四种路由专家配置：原生实现与 FlashInfer 实现各跑 BF16，再给 FlashInfer 换上 MXFP8 和 NVFP4。注意力、共享专家与其他分支保持原精度。测试用八张 B300，输入 1280×720、25 帧每秒、16 步、seed 42，预热后每组跑一次离线请求。

计时不含加载、专家转换、写文件和 MP4 编码，峰值显存取八张卡上 PyTorch 记录到的最高分配。

[![四种路由专家配置的耗时、峰值显存与 RGB 误差](/imgs/horizon-2026-12-29-vllm-omni-magi2-recipes-fig1-precision.svg)](/imgs/horizon-2026-12-29-vllm-omni-magi2-recipes-fig1-precision.svg)

*图 2　官方博客给出的四种路由专家配置数值。表中显存指八卡最高峰值分配，RGB 误差是相对原生 BF16 原始帧的平均绝对误差，刻度 0 至 255。*

- FlashInfer NVFP4 峰值显存 89.41 GiB，比 FlashInfer BF16 的 173.42 GiB 少 84.01 GiB，降幅 48.4%。耗时从 113.36 秒变为 111.58 秒，官方说每个配置只计时一次，不把 1.78 秒当作可重复的加速。
- 原生 BF16 是 116.05 秒、166.98 GiB，FlashInfer BF16 是 113.36 秒、173.42 GiB，FlashInfer MXFP8 是 114.15 秒、114.73 GiB。MXFP8 与 NVFP4 分别是 8 位和 4 位的权重与激活，只作用于路由专家。
- 画质一栏，官方注明两套 BF16 实现也会产生不同的像素。RGB 平均绝对误差在 FlashInfer BF16 为 1.44，MXFP8 为 2.37，NVFP4 为 7.23。官方没有给音频质量和口型同步打分。

## 注意力后端与权重预取

官方还测了 Sol-Attn。它把序列分成 64 token 的块，每个头估计哪些键块值得做完整注意力，其余块用键的均值与值的和代替。含音频、文本和参考 token 的块在两个方向上都保持稠密，包括跨越视频与音频边界的块。

单独看一次注意力调用，93,795 token 的合成输入上，Sol-Attn 在 RTX PRO 6000 从 98.55 毫秒降到 27.78 毫秒，在 RTX 5090 从 105.20 毫秒降到 31.83 毫秒。

[![五种 NVIDIA 卡上 Dense 与 Sol-Attn 的服务耗时](/imgs/horizon-2026-12-29-vllm-omni-magi2-recipes-fig2-solatten.svg)](/imgs/horizon-2026-12-29-vllm-omni-magi2-recipes-fig2-solatten.svg)

*图 3　官方配方的服务耗时：八张同型号卡、4 秒、720p、25 帧每秒、16 步、seed 42、开发版权重，预热后每格单次请求，含生成与保存 MP4。比值是 Dense 除以 Sol-Attn，小于 1 表示变慢。B300 只测了 Dense。*

四种卡上 Sol-Attn 的结果并不一致。RTX PRO 6000 上三种输入都快，几何平均服务端耗时从 162.74 秒降到 106.47 秒，约 1.53 倍。H100、H200 和 B200 上文本与首帧图变快，混合参考反而变慢，B200 的混合参考从 54.48 秒升到 79.76 秒。

官方对混合参考变慢的解释与序列长度有关。混合请求从 93,795 token 增至 123,145 token，额外的参考块仍需稠密处理，Sol-Attn 的收益来自视频 token。官方还注明 RTX 5090 和 B300 上只做了算子级测试，B300 的所有视频实测都用稠密注意力。

权重加载路径也有一组分卡实测。B200 上把常驻层从 8 增到 22，每步每卡的权重传输量从 70.52 GiB 降到 39.80 GiB，40 层单步耗时只少 16.9 毫秒，每个请求的初始拷贝反而多了 608.7 毫秒。

H100、H200 与 RTX PRO 6000 只把 8 层留在显存，另外 32 层在每次去噪步骤从主机内存流式读入。四张 B300 的 28 层常驻流水里，92 次能对上的拷贝全部赶在消费层开始前完成。

H100 开启 Sol-Attn 后，四秒片段的 4,096 次预取有 256 次没赶上，累计等待平均每卡 180 毫秒。

## 准备权重与启动服务

官方配方的准备步骤要把五个组件下载到同一目录，约需 955 GiB。Transformer 仓库的 41 个分片存在根目录，要落到 base/ 下，最后把父目录 /models/MAGI-2 交给服务端。

另外四个目录分别放 Turbo 视频解码器 turbo_vae、Qwen3.5-27B 文本编码器 text_encoder、Wan2.2_VAE.pth 的 vae，以及 ear_vae_44k.pyt 的 ear_vae。

```bash
pip install huggingface_hub
MB=/models/MAGI-2
# base：sand-ai/MAGI-2
hf download sand-ai/MAGI-2 \
  --local-dir $MB/base
# turbo_vae
T=sand-ai/MAGI-2-TurboVAED
L="--local-dir $MB/turbo_vae"
hf download $T $L
# text_encoder：Qwen/Qwen3.5-27B
T=Qwen/Qwen3.5-27B
L="--local-dir $MB/text_encoder"
hf download $T $L
# vae：Wan-AI/Wan2.2-TI2V-5B
WV=Wan-AI/Wan2.2-TI2V-5B
hf download $WV \
  Wan2.2_VAE.pth --local-dir $MB/vae
# ear_vae：earlab/EAR_VAE
F=pretrained_weight/ear_vae_44k.pyt
E=earlab/EAR_VAE
hf download $E $F \
  --local-dir $MB/ear_vae
```

这五行 hf download 对应官方配方 README 的五行命令，仓库名与参数没有改动，只把长行折开并用变量存放仓库名与目标目录。模型卡写明，权重许可证为 MAGI Model Community License Agreement v1.0。

运行需要同一台机器上的八张同型号 GPU，官方说服务端一次处理一个请求。Docker 路线需要 Linux 与 NVIDIA Container Toolkit，官方命令在容器里打开一个 bash 会话，并把主机上的模型目录以只读方式挂进去。

```bash
docker run --rm -it --gpus all \
  --network host --shm-size=64g \
  --ulimit memlock=-1:-1 \
  --mount "type=bind,\
src=/models/MAGI-2,\
dst=/models/MAGI-2,readonly" \
  --entrypoint /bin/bash \
  vllm/vllm-omni:magi-2
```

上面把官方那行 --mount 按逗号折成三行，引号内的字符串拼接后与原文一致。官方也给了源码安装路线：在一个包含 Magi2VideoPipeline 的 checkout 上，按 CUDA 安装指南装对应版本的 vLLM。

用 FlashInfer 前要先在服务端环境里跑检查，看 prepare_multi_head_latent_moe_weights 的签名是否有 quantization 参数，返回 True 才继续，否则从源码装 FlashInfer。原生 BF16 可跳过这一步。

启动命令按卡型不同。B300 用原生 BF16，40 层全部常驻；B200 也让 40 层常驻，专家格式是 FlashInfer BF16。

H100、H200 用 FlashInfer FP8，RTX PRO 6000 用 FlashInfer NVFP4。这三者只把 8 层常驻在每张卡，其余 32 层分布式逐层卸载，并打开 enforce-eager。

以 B300 为例，官方命令如下。

```bash
# 先执行官方这行环境变量
VLLM_WORKER_MULTIPROC_METHOD=spawn
S="vllm serve /models/MAGI-2 --omni"
S="$S --model-class-name"
S="$S Magi2VideoPipeline"
S="$S --host 127.0.0.1 --port 8000"
S="$S --num-gpus 8"
S="$S --tensor-parallel-size 1"
S="$S --text-encoder-tp-size 8"
S="$S --ulysses-degree 8"
S="$S --ulysses-a2a-backend auto"
S="$S --vae-patch-parallel-size 8"
S="$S --vae-parallel-mode tile"
S="$S --vae-use-tiling"
S="$S --dtype bfloat16"
S="$S --enforce-eager"
S="$S --max-num-seqs 1"
S="$S --init-timeout 2400"
S="$S --stage-init-timeout 1800"
$S
```

注释下一行是官方命令开头的环境变量，之后各步把官方 B300 命令拼进变量 S，最后一行展开执行，参数与取值逐项相同。官方注明 B300 用的是原生 BF16 与稠密注意力，命令里保留了 max-num-seqs 为 1。

RTX PRO 6000 与 H100 的启动命令在开头还多了 VLLM_OMNI_DLO_DP_WAVE_TIMEOUT=1800 这个环境变量，并加上量化与卸载相关开关，完整写法以官方配方页为准。服务起来后，在另一终端确认健康检查返回 200。

```bash
C="curl --noproxy 127.0.0.1"
U=http://127.0.0.1:8000/health
$C -fsS -o /dev/null \
  -w '%{http_code}\n' $U
```

## 提交请求与取回视频

同步接口是 POST /v1/videos/sync，直接把生成的 MP4 放在响应里返回，一次请求生成一段视频。异步接口是 POST /v1/videos，先拿 job ID，再轮询 GET /v1/videos/{id}，状态为 completed 后下载，排队或进行中就等几秒再查。

官方请求示例还给出 DELETE /v1/videos/{id} 取消排队中或运行中的任务，以及用 ffprobe 核对帧数与音轨的命令。下面按官方异步示例提交一次文本请求，提示词放进变量 P。

```bash
U=http://127.0.0.1:8000/v1/videos
P='Wind moves the branches'
P="$P in a blue forest."
P="$P Leaves rustle and"
P="$P a bird calls."
C="curl -sS --noproxy 127.0.0.1"
C="$C --fail-with-body -X POST $U"
$C -F "prompt=$P" -F seconds=4 \
  -F size=1280x720 -F fps=25 \
  -F num_inference_steps=16 \
  -F seed=42 -o t2va.job.json
```

这是官方异步示例的等价写法，提示词原文与参数保持不变。返回的 JSON 里有 id 字段，后续查询与下载都用它。官方说四秒请求在 25 帧每秒下应得 102 帧、时长 4.08 秒，MP4 含 1280×720 画面与 44.1 kHz 立体声音频。

首帧锁定与混合参考两种用法也在官方文档里。只传一张图并省略 reference_groups 时默认锁住第一帧，要拿它做风格参考则把 first_frame 设为 false 并把图放进 reference_groups。混合参考时，提示词按出现顺序写 ref_1、ref_2 等，每个索引只用一次。

## 官方写明的输入上限与运行限制

- 提示词最多 16,384 个文本 token，一次请求只能有一条非空提示词。参考图最多 50 张，另加可选的首帧图，单张上传上限 30 MiB，格式为 JPEG、PNG 或 WebP。参考视频最多 10 段，每段 2 至 30 秒、合计不超过 60 秒，格式为 MP4 或 MOV。独立音频最多 10 段，每段 2 至 30 秒、合计不超过 60 秒，格式为 WAV 或 MP3。混合上传一次最多 12 个文件。
- 分辨率每请求在 540p 与 720p 之间选，帧率可选 12.5 或 25 帧每秒。默认 1280×720、25 帧每秒、10 秒，最长 30 秒。解码器在 25 帧每秒下会重复最后一帧，5 秒是 126 帧、10 秒是 250 帧；12.5 帧每秒不重复，5 秒是 65 帧。音频采样数向上取整到每声道 1,024 的倍数。
- 服务端同一时间只处理一个请求。官方配方的四秒实测是单次请求、开发版权重，耗时不含服务器启动、预热和下载时间。FlashInfer 路线要求 enforce-eager、Ulysses 为 8、DiT TP 为 1、固定 BF16 源权重，切换专家格式要重启服务。
- FlashInfer 还会先在主机内存为每个 worker 暂存约 108 GiB 的 BF16 专家权重再打包，八卡合计 864 GiB。官方博客提到张量并行、Ring 注意力、AllGather-KV、高级 Ulysses、HSDP 与 LoRA 最初只在更小的模型或单个算子上验证。
- 部分组合有互斥条件。HSDP 需要预切分的带专家 checkpoint，合并 LoRA 不支持路由专家适配器。Sol-Attn 还需要 Sol-Attn 0.5.0 与 CuTe DSL，且不能和确定性模式、窗口注意力同时开启。
- 官方写明 NVFP4、Sol-Attn、Cache-DiT 与窗口注意力都会改变输出。硬件方面，Intel XPU 与摩尔线程 MUSA 跑过完整模型的文生视频。华为昇腾目前支持原生注意力、分组 MoE 与逐 rank 卸载，但官方说 910B 与 950DT 那条带八路文本编码与视频解码的 HTTP 配方仍待端到端验证。

## 参考

- [vLLM Blog：MAGI-2 on vLLM-Omni: Day-0 Support for OpenSource Largest MoE Diffusion Model](https://vllm.ai/blog/2026-12-29-magi2-day0)
- [vllm-omni 官方配方：recipes/SandAI/MAGI-2/README.md](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/README.md)
- [vllm-omni 官方配方：MAGI-2-CUDA.md](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/MAGI-2-CUDA.md)
- [vllm-omni 官方配方：MAGI-2-B300.md](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/MAGI-2-B300.md)
- [vllm-omni 官方配方：MAGI-2-requests.md](https://github.com/vllm-project/vllm-omni/blob/main/recipes/SandAI/MAGI-2/MAGI-2-requests.md)
- [Hugging Face：sand-ai/MAGI-2 模型卡](https://huggingface.co/sand-ai/MAGI-2)
