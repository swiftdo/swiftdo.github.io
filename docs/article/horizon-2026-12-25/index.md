---
title: "DeepSeek Search API 的图片搜索，目前只有三条聚合标题"
description: "凤凰网、搜狐、第一电动网三家标题都说 DeepSeek Search API 能搜图了。简报只拿到标题级信息，没写 API 版本、上线日期，也没写出计费口径的出处。"
createTime: 2026/12/25 09:16:29
date: 2026-12-25
tags:
  - DeepSeek
  - Search API
---

# DeepSeek Search API 的图片搜索，目前只有三条聚合标题

12 月 25 日下午，凤凰网科技的标题说 DeepSeek Search API 已支持图片搜索。同一条 Google News 聚合里还有两则同题标题。Horizon 把三家合并成一条，评了 5.0/10。

先说结论。**能确认的是三家标题都在说这件事，接口细节一个也没拿到。** 要用这个功能，先去官方文档和控制台看。

## 三条标题各写了什么

凤凰网科技 13:35 的那条写得最全，说以文搜图、以图搜图都支持。搜狐网的标题多了一句，计费标准和文本搜索一致。第一电动网只说了上线图片搜索。

[![三家来源各自写了什么、各漏了什么](/imgs/horizon-2026-12-25-fig1-sources.svg)](/imgs/horizon-2026-12-25-fig1-sources.svg)

*图 1　三列按来源排开。上半格是标题里明确出现的词，下半格是该来源没提的部分。搜狐多出计费一句，另外两家都没有。*

Horizon 拿到的只有聚合列表里的标题和链接。三家报道的原文它没抓，API 文档也没有。图片搜索支持几种输入、返回什么结构、配额怎么算，简报里都是空的。

## 计费那句，只有搜狐写了

搜狐的标题写“计费标准与文本搜索一致”。这句话直接关系到接入成本。可它只出现在一个标题里，凤凰网和第一电动网的标题都没跟着写。

**计费这件事只有搜狐一家标题提到，三家媒体的原文都没读到。** 拿这个口径去算预算，依据是单方面的说法。

Horizon 给的建议只有一条。去官方文档和账户控制台，查图片搜索的参数开没开。计费是否和文本搜索一样，同样以官方口径为准，不能拿搜狐的标题当依据。

## 同一期另外两条，也只有标题

这一期关注清单里，还有两条同样只有标题的条目。

一条来自 yeeyi，5.0/10。标题说 openJiuwen CUA Memory 与 DeepSeek 联手登上 OSWorld 2.1 全球榜单首位。没有分数、评测日期和运行配置，也没给官方榜单链接。核实排名得去 OSWorld 2.1 官方榜单，对照分数和评测条件。

另一条来自中金在线，4.0/10。标题说 DeepSeek、MiniMax、智谱密集上新，国产大模型转向“做减法”。模型名、版本号、参数规模、发布日期，标题一个都没给。这句行业判断目前没法核。

这三条放在一起看，**评分落在 4.0 到 5.0 之间，缺的都是同一类东西：原文。** Horizon 这一轮从 28 条里选了 6 条。关注词新闻的 3 个名额全给了这种聚合标题。同组里 GitHub Trending 的两条有仓库简介，Hacker News 的一条有原文和社区讨论。

[![本期六条入选按来源分成三组](/imgs/horizon-2026-12-25-fig2-pool.svg)](/imgs/horizon-2026-12-25-fig2-pool.svg)

*图 2　三行对应三个来源组，中间是各自的条目，最右侧一行分数配一行灰字或蓝字，写的是条目里能拿到的材料。*

## 想接入，先去文档核对

如果项目在用 DeepSeek 的搜索接口，图片搜索值得去文档查一遍。动手前先确认三样。接口参数是否已开放。有没有单独的版本说明和上线时间。计费细则里图片和文本分别怎么算。

**三家标题都指向同一个功能，能拿来写代码的依据在官方文档里。** 这篇能给的只有这一句提醒，外加三个该去查的地方。

## 参考

- [凤凰网科技：DeepSeek Search API 现已支持图片搜索，以文搜图、以图搜图](https://news.google.com/rss/articles/CBMiTEFVX3lxTFBtUU96UkhtSjJFUGNQX0dPMjV4Yk1KZ245TWwyb1N1djF6Q3FVTVh3MkxsXzA5S19wRVBOWFQzZjAxdURHc3B2TDJqY18?oc=5)
- [yeeyi：openJiuwen CUA Memory 与 DeepSeek 登顶 OSWorld 2.1](https://news.google.com/rss/articles/CBMiVkFVX3lxTE9vY3hneW02VkQ3U19iVjdxclE3RWRRNGdjbTZ4TlZYUmZ4NnZRbkdOOFV3Q1p2SXVnLUJSZzlJaWZsekN0QkpabzZMQXpDd0NNTFNueVdB?oc=5)
- [中金在线：国产大模型转向“做减法”](https://news.google.com/rss/articles/CBMiakFVX3lxTE9tc3N5cjNaZG1LeEhoMjRHY1JCYlBscTlPNExzRm5xUzVERVBvWVozX0I0SUtsYlE4QjdURkZvTXZIZ3QtdXl2UEhfNUdhaHBIMEFxcmFvaFF4Qzk0VHNmMDZZN012enFGb2c?oc=5)
