---
title: "River-1-Base 开源：2.66T 参数，权重 5.32TB"
description: "River AI 于 12 月 31 日发布开源权重基座模型 River-1-Base，总参数 2.66T、每 token 激活 52.8B、原生 1M 上下文，并公布训练数据、权重体积、参考调用代码与许可证条件。"
createTime: 2027/01/01 11:11:41
date: 2027-01-01
tags:
  - River-1-Base
  - 开源模型
  - MoE
  - 长上下文
---

# River-1-Base 开源：2.66T 参数，权重 5.32TB

River AI 于 2026 年 12 月 31 日发布 River-1-Base。官方公告称这是一个 2.66T 总参数的开源权重基座模型，每个 token 激活 52.8B 参数，原生支持 1M token 上下文，在 15.42T token 上预训练完成。本文只整理官方公告、Hugging Face 模型卡与许可证里写明的事实。

## 模型规模与训练数据

公告写明，River-1-Base 总参数 2.66T，非嵌入的矩阵乘激活参数 52.8B，稀疏度 50.4 倍。模型共 62 层，没有稠密层，每层都是隐空间 MoE，专家路由 1,536 选 16，另有 2 个共享专家。Hugging Face 的 safetensors 元数据记录总参数为 2,661,500,656,025，几乎全部为 BF16，另有约 1.1 亿个 FP32 参数用于 DS-mHC 控制器、路由偏置等。

训练数据量 15.42T token，算力约 4.88×10²⁴ FLOPs，约合 138 万 GB300 GPU 小时。公告给出的成本口径为按每小时 5.45 美元市场价约 750 万美元。公告称项目由 4 人团队在约 60 天内完成。

模型原生上下文长度 1,048,576 token。全局注意力层不使用旋转位置编码，改用带截断的可缩放 softmax 处理长度缩放。

[![River-1-Base 公告预览图](/imgs/horizon-2027-01-01-river-1-base-river1-og.jpg)](/imgs/horizon-2027-01-01-river-1-base-river1-og.jpg)

*图 1　官方公告的社交预览图，纵轴是私有评测集上的每字节比特数，横轴是 6×N×D 估算的预训练算力。图源：River AI 公告页 river.ai/river-1-base。*

公告的参考文献列了两篇 DeepSeek 的论文：《DeepSeek-V3 Technical Report》（MLA 与无辅助损失负载均衡）与 2026 年 1 月的《Conditional Memory via Scalable Lookup》（提出 Engram，作者含梁文锋等 DeepSeek 成员）。模型里 Engram 表放在第 1、30 层，两张表合计约 2350 亿参数；全局注意力用投影 MLA，路由采用无辅助损失方案，公告称每步依据全局 FP32 负载直方图更新专家偏置。

## 架构与上下文长度的分配

架构上，62 层中 46 层为局部滑动窗口注意力（窗口 2,048，GQA 64 查询头、16 KV 头），16 层为全局投影 MLA（潜在维度 512），每 4 层交替一次并以第 61 层收尾。全局层在 FP8 推理下每 token 缓存 576 字节。残差连接为 4 条并行流，用 20 步 Sinkhorn 投影保持稳定。

[![架构图](/imgs/horizon-2027-01-01-river-1-base-river1-arch.png)](/imgs/horizon-2027-01-01-river-1-base-river1-arch.png)

*图 2　公告附带的架构框图，图中文字为英文。图源：River AI 公告页 river.ai/river-1-base，原文件为 SVG，此处转为 PNG。*

长上下文课程分三段。第一段 14.05T token，上下文 16K，屏蔽 git 历史里的重复样板；第二段 1.19T token，上下文 262K，加入长代码、STEM 与书籍文本；第三段 178B token，在原生 1M 上下文上做线性退火。

[![训练阶段](/imgs/horizon-2027-01-01-river-1-base-fig1-training.svg)](/imgs/horizon-2027-01-01-river-1-base-fig1-training.svg)

*图 3　三段训练的 token 数，横条长度对应各段占 15.42T token 的比例。数据来自官方公告 Long-Context Curriculum 一节。*

## 官方公布的训练效率与下游成绩

训练跑在 2,304 块 NVIDIA GB300 GPU 上，官方公告给出的持续 BF16 等效 MFU 为 57.3%，峰值 57.7%，稳态下 24 小时中位 goodput 为 97.7%。公告还写明，训练过程中检测到 2 次硬件 BF16 位翻转，并通过自动重放该步数值完成修正。

River AI 自测的私有评测集收集了 2,000 份模型截止日期之后才公开的代码与 arXiv 论文，按 UTF-8 每字节比特数计。公告表格里 River-1-Base 为 0.1856，对照为 DeepSeek-V4-Pro-Base 0.2413、Kimi K3.1 0.2071。

下游基准里，公告列出 SWE-bench Verified Func 59.91% 对 44.40%，MATH 82.18% 对 71.24%，GPQA Diamond 57.07% 对 51.52%，LongBench-v2（256K 评估）50.50% 对 47.71%。对照方是预训练 33T token 的 DeepSeek-V4-Pro-Base。这些数字均为 River AI 自行评测，公告的基准表注明使用贪心解码与同一套评测框架。

## 运行要求与参考调用

模型卡写明这是预训练基座检查点，不是指令微调或对话模型，需要用原始文档或代码的续写提示，并按评测协议显式传入 `[BOS]` token（ID 128000），因为 tokenizer_config.json 把 add_bos_token 设为 false。参考实现基于 PyTorch 与 transformers，模型卡注明在 torch 2.13、transformers 5.11、safetensors 0.7、accelerate 1.13 下验证过。

权重存放在 Hugging Face 的 riverai-org/River-1-Base，共 254 个 safetensors 分片，模型卡标注合计 5.32 TB（4,957.64 GiB）。按 Hugging Face 文件清单，其中两个分片是约 218.6 GiB 的 Engram 表，其余路由专家分片多为 24 GiB。模型卡给出的最小加载与续写代码如下。

```python
import torch
import transformers as tf

repo = "riverai-org/River-1-Base"
cnf = {"trust_remote_code": True}
AT = tf.AutoTokenizer
ATK = tf.AutoModelForCausalLM
take = AT.from_pretrained
tok = take(repo, **cnf)
cfg = dict(cnf, dtype="auto",
           device_map="auto")
load = ATK.from_pretrained
model = load(repo, **cfg)

prompt = "def fibonacci(n: int)"
prompt += " -> int:\n"
ids = tok.encode(prompt,
    add_special_tokens=False)
ids = [tok.bos_token_id] + ids
dev = model.token_embed.device
if dev.type == "meta":
    dev = "cpu"
tensor = torch.tensor
x = tensor([ids], device=dev)
with torch.inference_mode():
    out = model.generate(
        x, max_new_tokens=64,
        do_sample=False)
print(tok.decode(out[0]))
```

上面的仓库 ID、提示词与调用参数取自模型卡，为保持行宽做了改写：按 `transformers` 模块取类，类名与方法先赋给短变量，参数放进 `cnf` 与 `cfg` 两个字典，调用用括号折行，语义与原代码一致。模型卡同时说明，`device_map="auto"` 只适用于较小测试配置或显存合计足够的多卡主机；要服务完整的 2.66T 模型，需在 device_map 里把第 1 层与第 30 层的 Engram 表放到 `"cpu"`。

模型卡还给出关闭低精度开关的调用 `model.set_eval_numerics(False)`，关闭后量化投影改用 BF16 计算，DS-mHC 控制器、第 0 层路由、路由偏置与输出 logits 仍保持 FP32。

## 官方注明的运行限制与许可证

模型卡 Serving Notes 一节列出几项硬限制。Engram 两张表合计 437.1 GiB，设计为常驻主机内存，由 NVLink-C2C 流式读取。其余权重按 NVFP4/MXFP8 打包后约 1.71 TiB，分布在 EP16 上。每个约 24.0 GiB 的路由专家投影分片是单个张量。模型卡写明，分布式部署应按专家或张量维度切分，不能只依赖单机的 `device_map="auto"`。

数值契约方面，评测时的选择性低精度前向依赖仓库里的 `tanh_bf16.npz` 文件。模型卡注明，在精确数值模式下缺少该文件会报错，除非传入 `allow_approx_tanh=True` 或关闭数值开关。

许可证为 River Open Model License Agreement，生效日期 2026 年 12 月 31 日。公告称允许任意规模的商业使用、研究、微调、强化学习、蒸馏与再分发。协议第 10 条要求：如果用它训练、微调或改进的 AI 模型对外发布或分发，模型名称中须包含“River”。协议还附有 River 的可接受使用政策。

公告写明两项仍待后续处理的取舍。第一，复活之后前 20 层仍有 25.5% 的 SwiGLU 单元处于休眠，第 20 至 61 层则低于 2.2%。第二，训练预算集中在代码、STEM 与长文档，闭卷常识和非英语网页回忆落后于 DeepSeek-V4-Pro-Base，公告点名 SimpleQA 与 TriviaQA。公告同时说明，模型定位偏重代码、数学、科学推理与长上下文。

[![休眠比例](/imgs/horizon-2027-01-01-river-1-base-fig2-dormancy.svg)](/imgs/horizon-2027-01-01-river-1-base-fig2-dormancy.svg)

*图 4　公告记录的 SwiGLU 休眠比例：训练早期 18.0%，四次神经元复活后整体 8.8%，前 20 层仍有 25.5%。数据来自官方公告 Limitations and Trade-offs 一节。*

截至 2027 年 1 月 1 日上午，官方文档站 docs.river.ai 的推理模型列表，以及 river.ai 的更新日志中，都尚未列出 River-1-Base。官方更新日志最新一条的日期是 2026 年 10 月 27 日。公告另介绍一个 Python 客户端 river-client，供在 River API 上做后训练，quickstart 文档列为 `pip install river-client`，PyPI 当前版本为 0.28.0，要求 Python 3.12 及以上。

## 参考

- [River AI 官方公告：Introducing River-1-Base](https://river.ai/river-1-base)
- [Hugging Face 模型卡：riverai-org/River-1-Base](https://huggingface.co/riverai-org/River-1-Base)
- [River Open Model License Agreement](https://huggingface.co/riverai-org/River-1-Base/blob/main/LICENSE)
- [River 官方文档：Models and pricing](https://docs.river.ai/guides/inference-models/)
- [River 官方文档：Quickstart](https://docs.river.ai/quickstart/)
- [River 官方更新日志](https://river.ai/changelog)
