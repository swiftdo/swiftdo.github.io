---
title: "future-agi 单日新增 1,180 星，是 open-code-review 的两倍多，总数只有它的十分之一"
description: "12 月 26 日 GitHub Trending 日榜上，阿里的代码审查工具 open-code-review 累计 61,630 星，当天涨 437 星；future-agi 累计 6,237 星，一天涨 1,180 星。"
createTime: 2026/12/26 23:41:36
date: 2026-12-26
tags:
  - GitHub Trending
  - 开源
---

# future-agi 单日新增 1,180 星，是 open-code-review 的两倍多，总数只有它的十分之一

open-code-review 和 future-agi 同在 12 月 26 日 15:07 的 GitHub Trending 日榜上。前者累计 61,630 星，当天新增 437 星。后者累计 6,237 星，当天新增 1,180 星。

## 代码审查和评测平台各有一个

open-code-review（alibaba/open-code-review）的语言是 Go。仓库简介说它是混合架构的代码审查工具，用确定性流水线加 LLM Agent 出**行级评论**。它内置覆盖空指针、线程安全、跨站脚本、SQL 注入的多语言规则集，并兼容 OpenAI 与 Anthropic 接口的模型。**"安全、快速、经阿里规模验证"是项目方自己的说法**。榜单条目里没有版本发布、基准测试，也没有独立评测。

future-agi（future-agi/future-agi）的语言是 Python，许可为 Apache 2.0。它自述是端到端的 LLM 与 AI agent 评测、观测和优化平台，分 Tracing、Evals、Simulations、Datasets、Gateway、Guardrails 六个模块，支持自托管。榜单条目同样没有版本发布或独立评测结果。

## 底子和当天涨幅不在一个位置

future-agi 一天涨的分量，接近自己累计总数的五分之一。它的总数只有 open-code-review 的十分之一，单日新增倒是对方的 2.7 倍。

[![两个仓库的累计星数与单日新增](/imgs/horizon-2026-12-26-fig1-stars.svg)](/imgs/horizon-2026-12-26-fig1-stars.svg)

*图 1　上段是累计星数，下段是单日新增，黑色是 open-code-review，蓝色是 future-agi。每段按本段的最大值定条长，两段不能横着比。*

放回整张日榜，future-agi 的 1,180 星还不是当天第一。榜首 Thysrael/Horizon 一天涨了 1,295 星，累计 19,030 星，是一个 AI 新闻雷达。第三名 nextlevelbuilder/ui-ux-pro-max-skill 一天涨 1,280 星，累计 172,535 星。open-code-review 的 437 星在日榜前四里最低。

[![同为 12 月 26 日 15:07 榜单前几名](/imgs/horizon-2026-12-26-fig2-gap.svg)](/imgs/horizon-2026-12-26-fig2-gap.svg)

*图 2　每个圆点是一个仓库，往右是累计星数多，往上是当天涨得快。蓝色两个点就是上面说的 open-code-review 和 future-agi。*

open-code-review 累计星数在日榜上排得很靠前，只比 ui-ux-pro-max-skill 少，当天涨得却不多。future-agi 在累计轴上最靠左，当天涨幅排第二。

## 星数只能说明有人在关注

两个仓库的星数一个靠底子，一个靠当天。

单日涨多少星，看不出代码审查的规则集覆盖哪些语言，也看不出评测平台的六个模块能不能接进你现有的流程。两个榜单条目里都没有版本发布和独立评测，能翻的只有仓库本身。open-code-review 的重点是规则集和接入自有模型端点的配置，future-agi 的重点是六个模块的说明和自托管方式。

## 参考

- [alibaba/open-code-review 登上 GitHub Trending，单日新增 437 星](https://github.com/alibaba/open-code-review)
- [future-agi 登上 GitHub Trending：单日新增 1180 星，总数 6237](https://github.com/future-agi/future-agi)
- [Thysrael/Horizon 登顶 GitHub Trending：AI 新闻雷达生成中英双语日报](https://github.com/Thysrael/Horizon)
- [nextlevelbuilder/ui-ux-pro-max-skill 登上 GitHub Trending 第 3 名，单日新增 1280 star](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
