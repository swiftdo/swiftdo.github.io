---
title: "DeepSeek-V4.1-Flash-1214：官方称并行工具调用缩短任务耗时"
description: "整理 DeepSeek 官方公告、模型卡与 API 文档：1214 版本的五项基准分数、自动电脑操作与调用框架，deepseek-flash 的调用方式、价格、并发限制，以及模型卡给出的本地推理要求。"
createTime: 2026/12/28 14:04:44
date: 2026-12-28
tags:
  - DeepSeek
  - 大模型发布
  - API
---

# DeepSeek-V4.1-Flash-1214：官方称并行工具调用缩短任务耗时

DeepSeek-V4.1-Flash-1214 是 DeepSeek 在 2026 年 12 月 14 日发布的 Flash 系列更新版，官方网页端、App 与 API 已同步切换，模型权重以 MIT 许可证开放下载。本文按官方公告、模型卡和 API 文档，整理这次更新的内容、调用方式、价格与官方写明的限制。

## 1214 版本改了什么

官方新闻公告写明，DeepSeek V4.1 Flash 通过英伟达 GPU 和昇腾 950DT 联合训练，最新版本迭代至 V4.1-Flash-1214，API 调用方式保持不变。更新日志列出三块内容。

- 性能与耗时。相比 1017 版本，新模型在总输出长度相近的情况下借助并行工具调用，减少了等待工具返回的次数与时间，缩短端到端任务耗时。公告称整体性能已媲美参数规模为其数倍的其他开源模型，同时写明仍与海外顶尖模型存在差距。
- 自动电脑操作。强化了 CUA（Computer Use Agent）能力，在 Agent 框架内授予权限并给出指令后，模型可读取屏幕信息并操作电脑完成任务。
- 自我改进能力。公告称增强了对算子编写、框架设计等模型自我训练所需能力的训练，并为此构造了 Internal-RSI-Infra-Bench 与 Internal-Ascend-Kernel-Bench 两个内部评测集。前者覆盖分布式并行与通信、强化学习基础设施、Agent Harness 开发、容错存储和集群故障排查，后者评测在昇腾 950DT 上编写算子。公告没有列出这两个评测集的具体分数。

## 官方公布的基准测试成绩

更新日志把五项分数与 1017 版本并列列出。模型卡进一步给出与上一代的对照。

- Terminal-Bench 4.1：61.1，上一代 1017 为 39.2。
- Terminal-Bench Science 0.1：46.5，上一代 11.3。
- SWE-sweep：13.1，上一代 4.9。
- OSWorld V2.1：83.3，上一代 74.9。
- THU-ResearchMath：65.7，上一代 42.7。

官方说明，1214 版本的 coding agent 分数通过 Claude Code 框架测试得到；OSWorld V2.1 的分数在官方无网子集（82 题）上评测，以避免模型联网检索答案；THU-ResearchMath 是清华大学的 65 道研究级数学题私有测试集。

[![DeepSeek-V4.1-Flash-1214 与 1017 两代在 DeepSWE v1.1 和 Terminal-Bench 4.1 上的成绩与任务用时对照图](/imgs/horizon-2026-12-28-deepseek-v41-flash-1214-dsv41-pareto-zh.png)](/imgs/horizon-2026-12-28-deepseek-v41-flash-1214-dsv41-pareto-zh.png)

*图 1　DeepSeek 官方新闻页发布的性能与任务用时图，覆盖 DeepSWE v1.1 和 Terminal-Bench 4.1 两组测试。图中每个模型各画 Low、High、Max 三个点，纵轴为任务解决率，横轴为任务用时。*

## 调用方式与适用框架

官方文档写明，API 中继续使用模型名 `deepseek-flash` 即可访问这一版本，调用方式与价格保持不变。旧的 `deepseek-v4-flash` 与 `deepseek-v4-flash-vision-exp` 名称仍可调用，但对应模型已下线，请求由 DeepSeek-V4.1-Flash-1214 提供服务并按 Flash 价格计费。模型在 API 中的版本标识为 DeepSeek-V4.1-Flash-1214，上下文长度 1M，最大输出长度 384K。

公告列出的支持 CUA 能力的框架有 DeepSeek Harness（需升级至 0.3.0-rc2 版本）、Codex、Claude Code 与 OpenCode，并写明已适配 DSH CUA、Trycua、Codex CUA 等后端组合。

官方文档首页给出的最小调用请求如下，需要先在终端把 `DEEPSEEK_API_KEY` 设为申请的 API key：

```bash
export KEY="你的 API key"
H="Content-Type: application/json"
A="Authorization: Bearer $KEY"
D='{"model": "deepseek-flash",
  "stream": false,
  "thinking": {"type": "enabled"},
  "messages": [{"role": "user",
    "content": "Hello!"}]}'
curl https://api.deepseek.com/\
chat/completions \
  -H "$H" -H "$A" \
  -d "$D"
```

上面的请求体来自官方文档首页的 curl 样例，为满足行宽把 JSON 拆成了多行变量，字段不变；连上后的响应是 JSON，正文位于 `choices[0].message.content`。该模型还支持 JSON Output、Tool Calls、Responses API 与 Anthropic API 兼容格式。

## 价格、并发限制与自测要求

官方「模型 & 价格」页显示，`deepseek-flash` 支持非思考模式与默认的思考模式，图像理解可用，FIM 补全只在非思考模式下支持。计费按输入和输出 token 总量计算，价格分空闲与高峰两档，见下图。

[![deepseek-flash 官方三档计费项与空闲高峰两档价格表](/imgs/horizon-2026-12-28-deepseek-v41-flash-1214-fig1-price.svg)](/imgs/horizon-2026-12-28-deepseek-v41-flash-1214-fig1-price.svg)

*图 2　DeepSeek 官方文档「模型 & 价格」页所列 deepseek-flash 的单价，单位为元每百万 tokens。高峰时段为北京时间周一至周五 9:00-12:00、14:00-18:00（不含法定节假日），其余时段为空闲价。*

- 并发限制：每个账号 `deepseek-flash` 并发上限 2500，按账号计、与 API Key 数量无关，超出时返回 HTTP 429。官方称可提交工单申请扩容，扩容不额外收费。官方限速页写明的排队规则如下：请求发出后到模型响应完成前记为一个并发；请求等待期间，非流式请求持续返回空行，流式请求返回 `: keep-alive` 注释；若 10 分钟后仍未开始推理，服务器将关闭连接。官方还写明可将 `user_id` 参数放入请求，用于内容安全、KVCache 与调度的隔离，UTF-8 编码后不得超过 512 字节。

## 开源权重与本地推理

模型卡写明仓库与权重采用 MIT 许可证。Hugging Face 仓库文件列表显示权重分 48 个 safetensors 分片，量化配置中权重为 fp8、专家为 fp4。模型卡说明，`encoding/` 目录提供多轮对话、工具调用、思考模式、图片输入等场景的提示词编码参考实现，另提供 Rust 库 deepseek-recipe 作为生产用编码工具。官方推荐的采样参数为 `temperature` 1.0、`top_p` 1.0、上下文窗口 1M tokens、`max_tokens` 不少于 256K。

本地推理部分，模型卡指向 `inference/` 目录，并附上安装与转换命令：

```bash
python -m pip install \
  -r requirements.txt
python convert.py \
  --hf-ckpt-path "$HF_CKPT" \
  --save-path "$SAVE_PATH" \
  --model-parallel 8 \
  --expert-dtype fp4 \
  --tokenizer-path "$HF_CKPT"
```

代码块里 `HF_CKPT` 指下载后的 Hugging Face 权重目录，`SAVE_PATH` 为转换后分片的保存目录，对应官方说明中的 `HF_CKPT_PATH` 变量。`requirements.txt` 列出的依赖包括 torch 2.10.0 及以上、transformers、tokenizers、safetensors 0.7.0 及以上、numpy、sympy、Pillow、tilelang 0.1.12 与 tqdm。官方说明，转换脚本按张量并行度每卡生成一个 checkpoint 分片，默认 `MP=8`，示例与交互式对话通过 `torchrun` 启动多个进程运行。

官方同时写明这项实现的边界：定位是可读的参考实现，不是生产级服务引擎；生成部分是普通的自回归采样；自测命令 `python model.py` 使用未初始化权重，只检查张量形状与算子通路，不校验数值结果。

## 第三方平台上的调用量

OpenRouter 的公开排行页（访问时最新数据日期为 2026 年 12 月 27 日）显示，周 token 用量排名前三的模型中有两个来自 DeepSeek：DeepSeek V4.1 Flash 1214 以 118T tokens 居首，较上周增长 7%；DeepSeek V4.1 Flash 1017 以 29.1T tokens 排第二，下降 42%；DeepSeek V4.1 Flash 以 10.4T tokens 排第四。媒体据此测算的三款合计占平台周调用量 56.25%，这一比例来自媒体测算，OpenRouter 排行页本身只列出模型各自用量。

## 参考

- [DeepSeek 官方新闻公告：DeepSeek-V4.1-Flash-1214 发布](https://api-docs.deepseek.com/zh-cn/news/news261214/)
- [DeepSeek API 文档：更新日志](https://api-docs.deepseek.com/zh-cn/updates/)
- [DeepSeek API 文档：首次调用 API](https://api-docs.deepseek.com/zh-cn/)
- [DeepSeek API 文档：模型 & 价格](https://api-docs.deepseek.com/zh-cn/quick_start/pricing)
- [DeepSeek API 文档：限速与隔离](https://api-docs.deepseek.com/zh-cn/quick_start/rate_limit/)
- [模型卡：deepseek-ai/DeepSeek-V4.1-Flash-1214（Hugging Face）](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
- [模型卡附带的本地推理说明 inference/README.md](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214/blob/main/inference/README.md)
- [DeepSeek-V4.1-Flash-1214 模型权重下载（ModelScope）](https://modelscope.cn/models/deepseek-ai/DeepSeek-V4.1-Flash-1214)
- [OpenRouter LLM Rankings（周 token 用量）](https://openrouter.ai/rankings)
- [腾讯新闻・财闻：全球AI大模型周调用量榜单出炉](https://news.qq.com/rain/a/20261228A07JPL00)
