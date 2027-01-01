---
title: "V4-Pro 在 OpenRouter 一夜涨到 1.30 美元，官方价未动"
description: "12 月 31 日白天起，OpenRouter 上 DeepSeek-V4-Pro 的汇总输入价由每百万 token 0.90 美元变为 1.30 美元，输出价由 1.70 变为 2.60 美元；DeepSeek 官方人民币价页未变。"
createTime: 2027/01/01 08:54:04
date: 2027-01-01
tags:
  - DeepSeek
  - OpenRouter
  - API 定价
---

# V4-Pro 在 OpenRouter 一夜涨到 1.30 美元，官方价未动

2027 年 1 月 1 日上午，OpenRouter 列出 `deepseek/deepseek-v4-pro` 每百万 token 输入 1.30 美元、输出 2.60 美元。前一天凌晨 01:03 的第三方快照里，它还是输入 0.90 美元、输出 1.70 美元。DeepSeek 官方人民币定价页同期的数字没有变化。

OpenRouter 把 DeepSeek-V4-Pro 的名称写作 DeepSeek V4 Pro 0423，上下文 1,048,576 token，简介写明总参数 1.6T、激活参数 49B。这类由多家供应商供货的模型，模型列表给出一个汇总价，模型页的端点接口逐条列出各家价格。

## 同一模型的两个价目表

1 月 1 日 08:46（北京时间）请求 OpenRouter 端点接口，`deepseek-v4-pro` 对应 9 个端点，来自 7 家供应商，DeepSeek 自己不在其中。

[![OpenRouter 上 deepseek-v4-pro 的九个端点价格](/imgs/horizon-2027-01-01-deepseek-v4-pro-openrouter-pricing-fig1-endpoints.svg)](/imgs/horizon-2027-01-01-deepseek-v4-pro-openrouter-pricing-fig1-endpoints.svg)

*图 1　OpenRouter 端点接口返回的 9 个端点，条长为每百万 token 输入价。接口请求时间 2027-01-01 08:46（北京时间）。*

各端点的价格如下，单位都是每百万 token 美元。

- SiliconFlow，fp8，输入 0.90，输出 1.70，缓存读 0.08。
- DeepInfra flex 档，输入 1.04，输出 2.08，缓存读 0.08。
- Inworld，输入 1.30，输出 2.60，缓存读 0.10。
- DeepInfra 标准档，fp8，输入 1.30，输出 2.60，缓存读 0.10。
- Alibaba，fp8，输入 1.416，输出 2.832，缓存读 0.118。
- Alibaba us-east-1，输入 1.56，输出 3.12，缓存读 0.13。
- Baidu，fp8，输入 1.69，输出 3.38，缓存读 0.14。
- Azure us，输入 1.91，输出 3.83，缓存读 0.16。
- DeepInfra priority 档，输入 1.95，输出 3.90，缓存读 0.15。

接口里 Alibaba 两个端点的上下文写 1,000,000 token，其余 7 个为 1,048,576。最大输出一栏，DeepInfra 三条为 393,216 token，Inworld 为 943,718，Azure 为 384,000。

DeepSeek 官方文档的模型与价格页显示，`deepseek-v4-pro` 的模型版本为 DeepSeek-V4-Pro-0813，上下文 1M，最大输出 384K，并发上限 500。价格以人民币每百万 token 计。

- 输入缓存命中：空闲时段 0.15 元，高峰时段 0.30 元。
- 输入缓存未命中：空闲时段 4.5 元，高峰时段 9.0 元。
- 输出：空闲时段 13.5 元，高峰时段 27.0 元。

同表的英文页把这三档高峰价写成 0.044、1.32、3.96 美元，与中文页数字不按同一汇率，两套数字分开照录。页面写明空闲价是高峰价的一半；高峰时段为北京时间周一至周五 9:00 至 12:00 与 14:00 至 18:00，周末和法定节假日全天按空闲价。页面注明产品价格可能变动，DeepSeek 保留修改价格的权利。

同页的 `deepseek-flash` 对应 DeepSeek-V4.1-Flash-1214，并发上限 2500，空闲时段输入未命中 1 元、输出 4 元，高峰时段 2 元、8 元。1 月 1 日是星期五，按页面规则当天为高峰时段。

DeepSeek 的更新日志最新一条仍是 12 月 25 日图片搜索的公告，1 月 1 日上午查询时没有新条目。OpenRouter 报价与官方人民币价如何换算，两边页面都没有写。

## 第三方快照里的涨前与涨后

VerityLab 是 MIT 许可的开源项目，仓库 `shuteng8787-sudo/veritylab` 每天北京时间 01:00 前后自动提交一次模型价格快照。它的来源文件写明主源是 OpenRouter 的公开模型列表接口，参考项是 LiteLLM 仓库的价格表；每日差异写进 `diff_latest.json`。

12 月 31 日 01:04 的提交 `bcbb658` 记录 `deepseek/deepseek-v4-pro` 的输入价从 0.90 变为 1.30 美元，输出价从 1.70 变为 2.60 美元。

[![deepseek/deepseek-v4-pro 汇总价的三个数字变动](/imgs/horizon-2027-01-01-deepseek-v4-pro-openrouter-pricing-fig2-price-moves.svg)](/imgs/horizon-2027-01-01-deepseek-v4-pro-openrouter-pricing-fig2-price-moves.svg)

*图 2　输入、输出与缓存读三个数字的旧值与新值，均按每百万 token 美元计。旧值取自 12 月 31 日 01:03 的快照，新值取自 2027 年 1 月 1 日 01:04 的快照，并与当天 08:46 的接口读数对照。*

同一提交还把 `deepseek/deepseek-v4.1-flash-1214` 的输入价记为从 0.15 美元下调，输出价也改了。到 1 月 1 日的快照，这两项又回到 0.15 美元和 0.60 美元，与 08:46 的接口读数一致。本文只采信两次核对相同的 V4-Pro 两项。

缓存读价不在差异文件里，但能从相邻快照的默认端点读出。12 月 30 日 01:03 的快照里默认端点是 SiliconFlow，缓存读为 0.10 美元；1 月 1 日 01:04 的快照里为 0.15 美元。快照给 V4 Pro 记的 `updated_at` 为 2026-04-24。

1 月 1 日 01:04 的快照（提交 `1f83928`）里，差异文件列出 5 个变化项，V4 Pro 是其中之一。同一天的快照里，V4.1 Flash 1214 及 batch、TEE 两个变体的输入输出价与前一天一致。同一次提交还改了采集脚本，把每天第一次快照存为当日比对基准；代码注释写明这是为了让同日重跑不覆盖已有差异。

## 接口与计费口径

OpenRouter 模型页写明 `deepseek-v4-pro` 支持 Chat Completions、Completions、Messages、Responses 四种端点，支持工具调用、结构化输出、推理与并行工具调用。

DeepSeek 官方页写明 OpenAI 格式基础地址为 `https://api.deepseek.com`，Anthropic 格式为 `https://api.deepseek.com/anthropic`。`deepseek-v4-pro` 支持 JSON Output、Tool Calls、Responses API 与 Anthropic API，不支持图像理解，FIM 补全只在非思考模式下支持。

```bash
U=https://openrouter.ai/api/v1
H=deepseek-v4-pro-20260423
curl -s $U/models -o models.json
P=$U/models/deepseek/$H
curl -s "${P}/endpoints" \
  -o endpoints.json
```

第一段把模型列表存成 `models.json`，把 `deepseek-v4-pro` 的端点列表存成 `endpoints.json`。模型列表里，`pricing.prompt` 与 `pricing.completion` 的单位是每 token 美元，如 `0.0000013` 对应每百万 token 1.30 美元；端点列表按端点给出 `provider_name`、`quantization`、`service_tier`、`context_length`、`max_completion_tokens` 与 `pricing`。

```bash
python3 - <<'PY'
import json
d = json.load(open("models.json"))
for m in d["data"]:
    i = m["id"]
    if i.startswith("deepseek"):
        p = m["pricing"]
        print(i, p["prompt"],
              p["completion"])
PY
```

第二段读取 `models.json`，逐行打印 `deepseek` 开头模型的 `prompt` 与 `completion` 两个价格字段。

OpenRouter 的排行页写明，排行只统计经过 OpenRouter 的流量；Top Models 与 LLM Leaderboard 按 token 数排名，市场占有率按请求数排名。页面还写明各模型输出长度和分词不同，token 总量不能代表模型在任务上的好坏。该页标注数据截至 12 月 31 日。

## 参考

- [OpenRouter 模型列表接口](https://openrouter.ai/api/v1/models)
- [OpenRouter deepseek/deepseek-v4-pro 端点接口](https://openrouter.ai/api/v1/models/deepseek/deepseek-v4-pro-20260423/endpoints)
- [OpenRouter DeepSeek V4 Pro 1M 页面](https://openrouter.ai/deepseek/deepseek-v4-pro)
- [OpenRouter Rankings](https://openrouter.ai/rankings)
- [VerityLab 仓库](https://github.com/shuteng8787-sudo/veritylab)
- [VerityLab 差异文件 diff_latest.json](https://github.com/shuteng8787-sudo/veritylab/blob/main/path1-ground-truth/data/diff_latest.json)
- [VerityLab 2026-12-31 01:04 快照提交](https://github.com/shuteng8787-sudo/veritylab/commit/bcbb65835bb08d6d08e28dbe188657948e7758cb)
- [VerityLab 2027-01-01 01:04 快照提交](https://github.com/shuteng8787-sudo/veritylab/commit/1f83928e3fc704b1f549808795db2fd6ecc0e373)
- [DeepSeek 模型与价格（中文）](https://api-docs.deepseek.com/zh-cn/quick_start/pricing)
- [DeepSeek Models & Pricing（英文）](https://api-docs.deepseek.com/quick_start/pricing)
- [DeepSeek API 更新日志](https://api-docs.deepseek.com/zh-cn/updates)
