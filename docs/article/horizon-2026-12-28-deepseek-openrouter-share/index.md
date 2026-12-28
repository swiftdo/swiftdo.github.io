---
title: "OpenRouter 周榜：DeepSeek 40.5% 文本请求，超三家合计"
description: "OpenRouter 12 月 27 日快照：12 月 21 日起一周 DeepSeek 占 40.5% 文本请求，OpenAI、Google、Anthropic 合计 35.7%；附 DeepSeek 12 月 25 日图片搜索接口文档。"
createTime: 2026/12/29 05:18:45
date: 2026-12-28
updateTime: 2026-12-29
tags:
  - DeepSeek
  - OpenRouter
  - 搜索 API
---

# OpenRouter 周榜：DeepSeek 40.5% 文本请求，超三家合计

OpenRouter 的公开排行榜显示，12 月 21 日开始的一周，DeepSeek 拿下平台 40.5% 的文本请求。同期 OpenAI 占 17.7%，Google 占 12.3%，Anthropic 占 5.7%，三家合计 35.7%。OpenRouter 页面写明，这只代表这一座平台上的调用。DeepSeek 官方文档另有图片搜索接口的说明。

博主 Jorai Laurenceo 于 12 月 28 日在 Bluesky 发帖引用了这组数字。帖文原话称，上周 DeepSeek 在 OpenRouter 处理的请求超过了 OpenAI、Google、Anthropic 三家总和。百分比出自排行榜页的“按模型作者划分的文本请求份额”表。页面标注数据截至 12 月 27 日，口径是 12 月 21 日起的一周，按各作者文本请求数统计。

[![OpenRouter 文本请求份额卡片：DeepSeek 40.5%，OpenAI 17.7%，Google 12.3%，Anthropic 5.7%](/imgs/horizon-2026-12-28-deepseek-openrouter-share-openrouter-share-card.jpg)](/imgs/horizon-2026-12-28-deepseek-openrouter-share-openrouter-share-card.jpg)

*图 1　12 月 28 日 Bluesky 帖文附带的份额图，图内标注数据来自 OpenRouter rankings，并注明只代表开发者使用的一个交易市场。图片来自原帖。*

## 份额表：九行作者与六个变动幅度

榜单把这一周的文本请求按模型作者拆分：

- DeepSeek 占 40.5%，比前一周增长 2%。
- OpenAI 占 17.7%，持平。Google 占 12.3%，下降 3%。
- Anthropic 占 5.7%，下降 11%；Qwen 占 5.2%，下降 13%。
- Z.ai 占 4.8%，下降 18%；Mistral 占 3.1%，增长 40%。
- Tencent 占 2.1%，没有标变动；Meta 占 1.7%，下降 53%。
- 页面把这些行之后的归并项写作“所有其他作者”，占 6.9%，增长 5%。

表头把最后一列称为“请求变动”，页面摘要说它是各作者请求数相对前一周的变化。页面同时写明，这张表统计的是文本请求，OpenRouter 是一座供开发者调用的模型市场。

## 同页另一张榜：token 用量前十名 DeepSeek 占四席

OpenRouter 另有一个 Top Models 榜，口径是模型维度的 token 用量，数据同样截至 12 月 27 日。前十名里有四席是 DeepSeek：

- DeepSeek V4.1 Flash 1214 以 118T tokens 居首，较前一周增长 7%。
- DeepSeek V4.1 Flash 1017 以 29.1T 排第二，下降 42%。
- 腾讯的 Hy4.1 flash 以 13.9T 排第三，标注为新上榜。
- DeepSeek V4.1 Flash 以 10.4T 排第四，下降 11%。

前三名合计不到 161T tokens，其中 DeepSeek 占两个席位。第五名起依次是 GPT-6 Luna、GLM 5.3 Flash、Muse Ember 1.1、Kimi K3.1 Pro、Claude Opus 5.5 与 Nemotron 3.5 Super VL，第十名为 3.56T。份额表按请求次数算，Top Models 按 token 量算，两张榜的排序依据不同。

[![OpenRouter 周份额与 Artificial Analysis 智能指数并列对照图](/imgs/horizon-2026-12-28-deepseek-openrouter-share-fig1-share.svg)](/imgs/horizon-2026-12-28-deepseek-openrouter-share-fig1-share.svg)

*图 2　份额与质量指数分别来自 OpenRouter rankings 与 Artificial Analysis 两份榜单，统计方法不同。数值为 2026 年 12 月 29 日抓取时的页面原值。*

## 另一份榜单：智能指数与单任务成本

OpenRouter 的份额和 token 用量都只描述一座平台。Artificial Analysis 的 LLM Leaderboard 是另一份第三方评测榜。页面把 Claude Opus 5.6（max 档）列为智能指数最高的模型，65 分；Gemini 4 Neon 与 Claude Sonnet 5.6 以 59 分紧随其后。DeepSeek V4.1 Flash 1214 在该榜为 40 分。页面同列它的单任务成本为 1.17 美元，单任务耗时 22.7 分钟，上下文 1M。

## DeepSeek 官方变更：图片搜索接口与计费口径

DeepSeek 官方更新日志的最新一条日期是 12 月 25 日，内容为 Search API 支持图片搜索。接口由 DeepSeek 自建搜索引擎提供。以文搜图时 type 设为 text_to_image；以图搜图时设为 image_to_image，可附带文字查询和图片中的局部区域。官方指南写明，搜索结果包含图片与文字；图片搜索与文本搜索同价。

官方指南用 curl 调用，地址是 POST `https://api.deepseek.com/v1/tools/search`。两个请求头分别是 `Authorization: Bearer <DeepSeek API Key>` 与 `Content-Type: application/json`。以文搜图的请求体如下，取值与官方示例一致：

```json
{
  "type": "text_to_image",
  "query": "DeepSeek V4 发布海报",
  "count": 5
}
```

type 为 text_to_image 表示以文搜图，query 是搜索词，count 是返回条数，默认 10，范围 1 到 50。

官方返回示例里，results 的每一项含 title、url、rerank_score、snippet、summary 与 content。rerank_score 取值 0 到 3，1.5 分及以上为优质结果。need_content 默认关闭，开启后 content 返回按原顺序拆分的文字与图片分段；关闭时图片搜索的 content 为空数组。

官方指南列出的输入限制：

- 查询图片格式限 JPEG、PNG、GIF（取首帧）、WebP。
- 查询图片经 image.url 或 image.base64 传入，二选一，解码后大小不超过 32 MiB。
- 图片单边 10 到 8192 像素，image.url 最长 8192 个字符。
- 请求体上限 48 MiB，超过返回 413。

计费与限速规则，官方指南与定价页的口径一致：

- Search API 按成功请求次数计费，每 1,000 次成功请求 5 元，不按 token 或结果条数计费。
- 只有返回 HTTP 200 且 results 非空才计费；失败、无结果、超时，以及图片搜索在发起前就失败的情况不计费。
- 文本搜索与图片搜索共用每个账号 100 QPS 的额度，与模型并发限制相互独立。
- 模型调用时触发的服务端搜索不再单独计费，结果拼进模型上下文按 token 计费；客户端直接调 Search API 则按上面的价格计费。

[![deepseek-flash 三个计费项在空闲与高峰时段的人民币标价](/imgs/horizon-2026-12-28-deepseek-openrouter-share-fig2-tariff.svg)](/imgs/horizon-2026-12-28-deepseek-openrouter-share-fig2-tariff.svg)

*图 3　DeepSeek 官方中文定价页所列 deepseek-flash 的三项单价，单位元每百万 tokens。来自 api-docs.deepseek.com 中文版模型与价格页，2026 年 12 月 29 日访问。*

## 官方定价页：模型名与峰谷时段

DeepSeek 官方中文“模型 & 价格”页在 12 月 29 日访问时列的是同一套价格，没有新的调价条目。与调用直接相关的事实如下：

- 模型名用 `deepseek-flash`，由 DeepSeek-V4.1-Flash-1214 提供服务，调用方式不变；旧名 `deepseek-v4-flash` 与 `deepseek-v4-flash-vision-exp` 仍可调用，请求同样由该版本提供并按 Flash 价格计费。
- 高峰时段为北京时间周一至周五 9:00-12:00、14:00-18:00，不含中国法定节假日；其余时段为空闲时段。
- 空闲价是高峰价的一半：每百万 tokens 输入（缓存命中）0.02 元，缓存未命中 1 元，输出 4 元；高峰时段翻倍为 0.04、2、8 元。
- 并发限制 deepseek-flash 为 2,500，deepseek-v4-pro 为 500。

图片外链另有说明：image.url 与 image.thumbnail_url 是临时链接，可直接用于 img 标签等场景，不需要 API Key，也不计费。链接有效期 7 天，过期返回 HTTP 410，无效或被修改的链接返回 HTTP 404。

## 参考

- [OpenRouter LLM Rankings](https://openrouter.ai/rankings)
- [Jorai Laurenceo 的 Bluesky 帖文（12 月 28 日）](https://bsky.app/profile/jorailaurenceo.com/post/3n5qq45ahjs2j)
- [Artificial Analysis LLM Leaderboard](https://artificialanalysis.ai/leaderboards/models)
- [DeepSeek API 文档：模型 & 价格（中文）](https://api-docs.deepseek.com/zh-cn/quick_start/pricing)
- [DeepSeek API 文档：网页搜索（中文）](https://api-docs.deepseek.com/zh-cn/guides/search)
- [DeepSeek API 文档：Change Log](https://api-docs.deepseek.com/updates)
