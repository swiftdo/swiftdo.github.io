---
title: "OpenBMB 的 VoxCPM2：2B 参数，30 种语言，输出 48kHz"
description: "OpenBMB 开源 VoxCPM2，2B 参数的无分词器语音合成模型，支持 30 种语言、音色设计与两种克隆方式，原生输出 48kHz。整理官方架构、四种生成模式、安装命令、显存与已知限制。"
createTime: 2026/12/31 02:10:55
date: 2026-12-30
updateTime: 2026-12-31
tags:
  - VoxCPM
  - 语音合成
  - 开源
---

# OpenBMB 的 VoxCPM2：2B 参数，30 种语言，输出 48kHz

VoxCPM2 是 OpenBMB 开源的文本转语音模型，采用无分词器的扩散自回归架构，直接生成连续语音表征。模型有 2B 参数，基于 MiniCPM-4 基座，支持 30 种语言，原生输出 48kHz 音频。以下按官方仓库 README、技术文档与发布记录，整理它的架构、生成模式、安装命令与官方注明的限制。

## 架构：四阶段管线与 AudioVAE V2

官方架构文档写明，VoxCPM 在连续潜空间里建模语音，生成主干分四个阶段。Local Encoder 把连续音频帧编成小段表征。Text-Semantic LM 以 MiniCPM-4 为基础，联合处理文本 token 与音频嵌入，负责从文本内容规划韵律、节奏和重音。Residual Acoustic LM 融合语义层与声学层信息。Local DiT 是条件流匹配的扩散 Transformer，在每个自回归步生成连续的音频潜变量。潜变量最后由 AudioVAE 解码成波形。

[![VoxCPM2 架构图](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-voxcpm2-model.png)](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-voxcpm2-model.png)

*图 1　VoxCPM2 整体结构示意，含四阶段主干、四种输入组织方式与右侧的 AudioVAE V2 编解码器。图片来自 OpenBMB/VoxCPM 官方 README。*

VoxCPM2 沿用四阶段结构，改了几条内部通路。Residual Acoustic LM 的融合方式由逐元素相加改为拼接后再做可学习投影。Local DiT 的条件输入由单个融合 token 改为多个条件前缀 token。新增一条结构上隔离的参考音频通道，用专用 token 把音色参考与续写上下文分开。AudioVAE V2 采用非对称编解码，编码端在 16kHz 工作，解码端直接输出 48kHz。模型文档写明，解码端为 1920 倍上采样，LM token 速率保持在 6.25Hz。官方文档写明，模型训练数据为 236 万小时，其中 180 万小时为中英文，56 万小时为其他语种。

## 四种生成模式与输入

README 列出音色设计、可控声音克隆、极致克隆三项能力。模型文档按输入方式归纳为四种模式。零样本只给文本。续写克隆给提示音频及对应转写文本，模型接着参考片段续写，与 VoxCPM1.5 的克隆方式相同。参考克隆只给一段短参考音频，不需要转写。组合模式同时使用参考音频与提示音频，前者定音色，后者给上下文。模型文档写明，组合模式的克隆相似度比单用参考音频或单用续写略高。

[![VoxCPM2 四种生成模式的输入组合](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-fig1-modes.svg)](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-fig1-modes.svg)

*图 2　按官方模型文档整理的四种模式输入组合。转写文本只在续写克隆与组合模式中出现。*

音色设计和可控声音克隆都靠文本指令。README 的写法是音色设计把自然语言描述放在 `text` 开头的括号里，描述性别、年龄、音色、情绪、语速等，不需要参考音频。可控声音克隆在参考音频之外，用括号里的指令调整情绪、语速和表现力，同时保留原音色。支持的语言为 30 种，输入文本无需语言标签。README 另列出九种中文方言，包括四川话、粤语、吴语、东北话、河南话与闽南话。

## 安装与最小调用

官方 README 与安装文档写明的前置条件：Python 建议 3.10 到 3.12，FAQ 写明测试最多的是 3.10 到 3.11；PyTorch 2.5.0 及以上；CUDA 12.0 及以上为可选项，只用于 NVIDIA GPU 加速，CPU 与 Apple Silicon 的 MPS 不需要 CUDA；模型权重需要数 GB 磁盘空间。

安装方式是从 PyPI 安装 `voxcpm` 包，首次运行会自动下载模型权重。访问 Hugging Face 困难时，可设置 `HF_ENDPOINT` 镜像地址。可选的时间戳功能是单独的 extra，会额外安装 stable-ts。

```sh
pip install voxcpm
```

装好后，官方安装文档用一条导入 `VoxCPM` 并打印 `VoxCPM is ready` 的单行 Python 命令验证安装。这条命令共 63 个字符，放进代码块会折行，完整原文见参考里的安装文档。

最小用法是官方快速开始里的 Python API 示例，代码块只把变量名 `model` 缩写为 `m` 并调整了换行，参数与原文一致。默认从 Hugging Face 加载 `openbmb/VoxCPM2`，生成结果写入 `demo.wav`。`load_denoiser=False` 关闭可选降噪器，文档说明它只在需要增强提示或参考音频时用到。

```python
from voxcpm import VoxCPM
import soundfile as sf
m = VoxCPM.from_pretrained(
    "openbmb/VoxCPM2",
    load_denoiser=False,
)
wav = m.generate(
    text="Hello, this is VoxCPM2.",
    cfg_value=2.0,
    inference_timesteps=10,
)
sf.write(
    "demo.wav", wav,
    m.tts_model.sample_rate,
)
```

命令行接口默认同样加载 VoxCPM2。`voxcpm design` 是直接合成，音色描述写在文本开头的括号里；`voxcpm clone` 用 `--reference-audio` 参数指定参考音频，做参考克隆。快速开始文档写明的验证方式是看是否产出 `demo.wav`。

```sh
voxcpm design \
  --text "Hello from VoxCPM!" \
  --output out.wav
```

运行设备默认按 cuda、mps、cpu 的顺序自动选择，也可以显式指定 `cpu`、`mps`、`cuda` 或 `cuda:0`。文档说明显式指定的后端不可用时会直接报错，不会自动回退。`optimize=True` 会启用 torch.compile，主要对 CUDA 有用。CPU、MPS 等环境可能要用 `optimize=False` 或命令行的 `--no-optimize`。

官方另列出两条部署路径。Nano-vLLM-VoxCPM 面向高吞吐服务，支持并发请求与异步 API。vLLM-Omni 提供 OpenAI 兼容的 `/v1/audio/speech` 接口，README 给出的启动方式为 `vllm serve openbmb/VoxCPM2`，加 `--omni` 开启全模态服务，再用 `--port 8000` 指定端口。

## 官方公布的规格与自测数据

README 与 FAQ 给出三代模型的对照。VoxCPM2 的显存约 8 GB，单张 RTX 4090 上标准推理的 RTF 约 0.30，Nano-vLLM-VoxCPM 约 0.13。FAQ 注明这些 RTF 都在 `inference_timesteps=10`、开启 torch.compile、并发为 1 的条件下测得。

[![VoxCPM 三代模型的官方规格对照](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-fig2-specs.svg)](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-fig2-specs.svg)

*图 3　仓库 README 与官方 FAQ 列出的三代规格。RTF 越低表示生成越快。*

README 的 Seed-TTS-eval 表格记录，VoxCPM2 英文测试集 WER 为 1.84%、说话人相似度 75.3%，中文测试集 CER 为 0.97%、相似度 79.5%，困难集 CER 为 8.13%、相似度 75.3%。

音色设计方面，InstructTTSEval 中文 APS 为 85.2，英文 APS 为 84.2、DSD 为 83.2、RP 为 71.4。README 另列一项内部评测，30 种语言各 500 条，用 Gemini 3.1 Flash Lite 的语音识别接口转录后计算错误率，平均为 1.68%。

## 官方注明的限制与已知问题

README 的风险与局限性一节写明以下内容。声音克隆能生成高度逼真的合成语音，官方禁止用于冒充他人、欺诈或传播虚假信息，并建议明确标注 AI 生成内容。

音色设计与可控声音克隆的结果可能因生成次数而异。官方建议尝试 1 到 3 次以获得想要的音色或风格，并写明正在改进可控性的一致性。语言覆盖为官方支持的 30 种，列表之外的语言可以自行测试或用自有数据微调。模型权重与代码采用 Apache-2.0 许可，用于生产部署时官方建议按具体场景做测试与安全评估。

FAQ 还有几条运行层面的说明。VoxCPM 使用扩散架构生成连续音频潜变量，官方写明它与标准 LLM 推理框架 vLLM、lmdeploy 不兼容，高吞吐部署使用 NanoVLLM-VoxCPM。

开启 torch.compile 时使用 CUDA Graphs，不能与多线程推理同时使用，否则会在后台线程里触发断言错误，可关闭 optimize 或改用 NanoVLLM-VoxCPM。在 Apple Silicon 上，MPS 后端可用不代表每条推理路径都能跑通，遇到运行错误可显式切回 CPU。

Windows 上 Triton 支持有限，官方建议按 PyTorch 版本配对安装 triton-windows，仍不行就用 `optimize=False`。使用参考音频做克隆时，torchaudio 新版本默认依赖 torchcodec，需要系统里装有 FFmpeg 4 到 7 版本。Python 3.14 及以上可能因依赖不兼容安装失败。官方 FAQ 标注，WSL2 下使用 AMD ROCm 是社区报告路径，不属于主要测试环境。

## 版本与最近发布

[![VoxCPM 1.0 到 2.0.3 的发布节点](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-fig3-timeline.svg)](/imgs/horizon-2026-12-30-voxcpm2-multilingual-tts-fig3-timeline.svg)

*图 4　PyPI 上传时间与 GitHub Releases Atom 记录。截至本文整理时，最新一条发布为 v2.0.3。*

GitHub Releases Atom 最新一条为 v2.0.3，时间 2026-05-11T11:59:20Z；PyPI 上 `voxcpm` 最新版本同为 2.0.3，Python 要求 `>=3.10`。

v2.0.3 的发布说明列出这些内容。新增 `voxcpm validate` 命令，在微调前检查 JSONL 训练清单的格式、音频是否存在与可读、采样率等。流式 VAE 解码改用带状态的 StreamingVAEDecoder，去掉重复的重叠解码。问题修复包括 CUDA Graph 动态形状累积与 MPS 音质等。加载旧版 LoRA 权重改用 `weights_only=True`。文档里补充了 vLLM-Omni 部署方式，并把 Python 版本要求写成 `>=3.10,<3.13`。仓库 main 分支的 commits Atom 最新提交时间为 2026-11-09T07:36:57Z。README 的新闻栏把 VoxCPM2 的发布记在 2026 年 4 月。Hugging Face 上 `openbmb/VoxCPM2` 模型卡的最近修改时间为 2026-11-09。

## 参考

- [OpenBMB/VoxCPM 仓库与 README](https://github.com/OpenBMB/VoxCPM)
- [VoxCPM2 模型卡（Hugging Face）](https://huggingface.co/openbmb/VoxCPM2)
- [VoxCPM 2.0.3 发布说明](https://github.com/OpenBMB/VoxCPM/releases/tag/2.0.3)
- [官方文档：Quick Start](https://voxcpm.readthedocs.io/en/latest/quickstart.html)
- [官方文档：Installation](https://voxcpm.readthedocs.io/en/latest/installation.html)
- [官方文档：VoxCPM 2](https://voxcpm.readthedocs.io/en/latest/models/voxcpm2.html)
- [官方文档：FAQ & Troubleshooting](https://voxcpm.readthedocs.io/en/latest/faq.html)
- [官方文档：Version History](https://voxcpm.readthedocs.io/en/latest/models/version_history.html)
- [voxcpm（PyPI）](https://pypi.org/project/voxcpm/)
