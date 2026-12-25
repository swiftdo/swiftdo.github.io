---
title: "GitHub Trending 日榜：NOCA 今日新增 1,669 星，超过榜一 ui-ux-pro-max-skill"
description: "12 月 25 日日榜，NVIDIA 的 NOCA 新增 1,669 星，比当日第一多 418 颗，累计星数却只有十分之一。条目只给星数和一句简介；OpenJiuwen 的登顶说法也查不到细节。"
createTime: 2026/12/25 09:16:29
date: 2026-12-25
tags:
  - GitHub Trending
  - 开源
  - AI Agent
---

# GitHub Trending 日榜：NOCA 今日新增 1,669 星，超过榜一 ui-ux-pro-max-skill

12 月 25 日的 GitHub Trending 日榜上，NVIDIA 的 NOCA 单日多了 1,669 颗星。同一张榜的当日第一是 nextlevelbuilder/ui-ux-pro-max-skill，新增 1,251 颗。按新增星数算，NOCA 排在它前面；按累计星数算，ui-ux-pro-max-skill 是 170,515 颗，NOCA 是 12,528 颗，差着十倍以上。

这三条记录本期都进了 Horizon 简报，评分是 6.0/10。

## 两条上榜记录的文字，只有星数和一句话

当日第一的 ui-ux-pro-max-skill 累计 170,515 颗星，简介把它写成给跨平台 UI/UX 设计提供设计智能的 AI skill，语言标的是 Python。

[![三条日榜记录按累计星数画的横条，从同一左端起画](/imgs/horizon-2026-12-25-fig1-gap.svg)](/imgs/horizon-2026-12-25-fig1-gap.svg)

*图 1　三行横条共用起点和比例。右上角是当天新增，长条下方是累计星数。NOCA 的条比 ui-ux-pro-max-skill 短，右上角的新增数字却更大。*

NOCA 在榜上排第 4。仓库简介说它是一套面向隔离目标机的电脑操作智能体和命令行工具，覆盖桌面、浏览器和终端。同一份简报里还有 google-gemini/demolab，累计 9,590 颗星，语言是 JavaScript。

[![日榜条目给出的字段与缺失的字段分上下两段对照](/imgs/horizon-2026-12-25-fig2-fields.svg)](/imgs/horizon-2026-12-25-fig2-fields.svg)

*图 2　蓝字“有”的五项来自 ui-ux-pro-max-skill 的榜单条目和仓库简介；虚线以下五行标“无”，条目里翻不到。*

星数之外，三条记录都没有更多细节。Horizon 条目在 demolab 一条下面注明，它仅反映热度变化，未提及具体版本发布或技术更新。

## 对想上手的人，条目缺了能判断的部分

要看一个仓库能不能进团队环境，通常得先知道它支持哪些平台、调用哪个模型或运行时、最近发布的版本号、用什么许可证。这些在日榜条目里都找不到。

NOCA 的简介直指隔离环境，读者会想确认隔离到底指什么。榜单没有交代它的实现方式；Horizon 给这条的备注是，应先看仓库 README、许可证和示例工作流。

demolab 的简介说，它包含用 JavaScript 写的 skills、prompts 和 scripts，用来构建并复现 Gemini 模型的演示。google-gemini 是仓库所有者，但这组演示是现成工具还是新功能的样例，条目里分不出来。

## 关注清单里还有一条登顶说法，目前没有细节

本期简报另收了一条 yeeyi 的新闻标题，说 OpenJiuwen 的 CUA Memory 联合 DeepSeek 登顶 OSWorld 2.1 榜单。Horizon 对这条只拿到了聚合标题和链接。

标题里没有给出得分、评测日期和方法。Horizon 给这条 5.0/10，缺的正是核对结论所需的细节。

想拿它当依据，得先去 OSWorld 2.1 官方榜单查分数和评测配置，再看 CUA Memory 实际用到了 DeepSeek 的哪部分。标题里的两家名号拼在一起，说明不了怎么配合。

## 榜单怎么用

日榜能说明的只有一件事：**当天有人点了 Star。**NOCA 在累计星数上排第 4，当日新增 1,669 颗，这个数字超过了当日第一的 1,251，榜单口径里缺的正是累计与新增哪个排前。

想试用的人，可以先到仓库 README 里找**许可证、安装方式和示例工作流**，再看最近一次提交。这几样补上，才能判断它值不值得留下来。

## 参考

- [NVIDIA/NOCA](https://github.com/NVIDIA/NOCA)
- [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- [google-gemini/demolab](https://github.com/google-gemini/demolab)
- [yeeyi：openJiuwen CUA Memory 登顶 OSWorld 2.1 的报道](https://news.google.com/rss/articles/CBMiVkFVX3lxTE9vY3hneW02VkQ3U19iVjdxclE3RWRRNGdjbTZ4TlZYUmZ4NnZRbkdOOFV3Q1p2SXVnLUJSZzlJaWZsekN0QkpabzZMQXpDd0NNTFNueVdB?oc=5)
- [GitHub Trending Today 日榜 RSS](https://githubtrending.today/feed.xml)
