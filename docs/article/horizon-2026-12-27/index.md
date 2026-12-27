---
title: "DeepSeek Harness 0.4.0-rc.1 上线：会话全文搜索，辅助模型按任务分开配"
description: "12 月 27 日 00:14 发布的候选版把会话全文搜索接进模型搜索工具，标题、翻译、时间线、自动审查四类辅助任务可以各选模型，自定义配置要按升级指南迁移。"
createTime: 2026/12/27 15:06:44
date: 2026-12-27
tags:
  - DeepSeek
  - DeepSeek Harness
  - 开源
---

# DeepSeek Harness 0.4.0-rc.1 上线：会话全文搜索，辅助模型按任务分开配

12 月 27 日 00:14（北京时间），DeepSeek Harness 在 GitHub 发布了 dsh-v0.4.0-rc.1。页面标着 Pre-release，它是 0.4.0 系列的第一个候选版。

这版汇总的是 v0.3.0-rc.5 以来的改动。更新日志分四段，条数差得很远。

## 三项新增功能，两件事和会话有关

排在第一的会话全文搜索，动的是侧边栏。

侧边栏能搜会话标题、消息正文、模型的思考内容和工具调用记录。日志补了一句，模型自带的搜索工具也接入了同一索引。

第二项同样是给会话用的，叫辅助模型配置。标题、翻译、时间线、自动审查四个功能，可以按任务各自指定模型。日志没说这些功能以前是不是只能跟随主模型，也没给能省多少 token 的数字。

第三项落在工作区上：支持配置多个本地目录。

[![更新日志四个小节的条数分布与三条新增功能](/imgs/horizon-2026-12-27-fig1-release.svg)](/imgs/horizon-2026-12-27-fig1-release.svg)

*图 1　四行横条是四个小节的条数，满格为 32 条，蓝色一行是本次新增。下半部分列出新增功能的要点。*

体验优化 13 条，大多和界面有关。长会话的加载、滚动、输入更顺。停止后排队消息能从输入框主按钮恢复。插件管理改成双栏导航，连接器与自定义 MCP 服务器放进侧栏。导入 MCP 服务器时多出三个来源：Kimi Code、ZCode、Antigravity。

问题修复 22 条。有几条涉及行为：Fork 子代理漏带当次轮次上下文，Windows 上多显示器缩放比例不同时 CUA 点击会偏移。其余多是界面问题，比如 macOS 按键别名报错、切换会话时阅读位置偏移。

## 媒体说它省算力，发布页里找不到依据

快科技和驱动之家的标题，都写到了「省算力」。官方发布页里找不到预算对比、基准分数或任何量化说明。

12 月 27 日在仓库 issue 里搜了一遍，结果同样是 0。关键词包括「省算力」「省钱」，也包括英文的 cost 和 tokens。

能对应上的只有那条辅助模型配置。省不省算力，取决于主模型和辅助模型的价格差，以及这些辅助任务实际消耗多少 token。

这两个数日志都没给，第三方也没做测试。**「省算力」目前只是媒体标题里的说法。**

## 自定义过配置的人，升级前要看迁移指南

「其他变更」有 32 条，大约一半写着要迁移。

上下文压缩的时机推迟了。触发时直接生成摘要，完整保留工具结果，再用检查点替换全部已应答历史，引用近期对话。

对插件作者和自定义配置的人，Cordis 有两处变动。关联服务键名的分隔符由点号改为冒号，历史写法仍兼容；ctx.on() 和 ctx.once() 只接受 EventOptions 对象。

接口层面，agents.create 取代 AgentLoop.create，Agent 启动改走 AgentFactory.start。workflow 和 Ralph 工具被移除，子代理的结构化输出协议也删了，调用方改为读最终回复。Forge 拆成六个子服务。日志对这几条都注明要按升级指南迁移，兼容期多长没写。

这是候选版。0.4.0 稳定版的行为还可能变。想尝鲜的人，最好在单独的目录或配置里试。

## 同一天，标题里的 5 元报价和官方价目表对上了

这期筛选里还有一条 DeepSeek 图片搜索 API 的新闻。新浪网、观察者网、凤凰网科技的标题都说是每千次 5 元，发布时间在 12 月 26 日至 27 日之间。

DeepSeek 官方文档的说法更简单。搜索已经支持图片搜索，分以文搜图和以图搜图两种请求。接口和文本搜索相同。单个请求最多返回 50 条结果。

计费页把文本和图片搜索列在一起，价格是每 1,000 次成功请求 0.75 美元。

[![两种报价并排比较：5 元与 5.02 元](/imgs/horizon-2026-12-27-fig2-price.svg)](/imgs/horizon-2026-12-27-fig2-price.svg)

*图 2　上条是各家媒体标题里的数字，下条是官方价目表按汇率折算的结果。两条从零点起画，长度几乎一样。*

按 12 月 27 日 1 美元约 6.69 元的汇率，0.75 美元折合约 5.02 元。两家标题里的 5 元，和官方价目表对得上。

## 参考

- [DeepSeek Harness dsh-v0.4.0-rc.1 发布页](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-rc.1)
- [DeepSeek API 文档：Web Search 指南](https://api-docs.deepseek.com/guides/search)
- [DeepSeek API 文档：Models & Pricing](https://api-docs.deepseek.com/quick_start/pricing/)
- [DeepSeek Harness 0.4.0首个候选版上线：新增会话全文搜索 多模型协作更省算力（驱动之家，经 Google News）](https://news.google.com/rss/articles/CBMiWEFVX3lxTE9tTkkweWhfMURvRFBzYUtNOWIyOElWRzZIWDRSSEdVZVY5TTk4MFp2MHpvTmFJN0JkUkd4TVNObU1HeEZUOHdDZk85eGJZMUh1ZHlSRm9KVzQ?oc=5)
- [新浪网标题称 DeepSeek 开放图片搜索 API：每千次 5 元](https://news.google.com/rss/articles/CBMif0FVX3lxTE1oc3dIcEVNeWpiNWpzNzdsa0UyR1VHUGFDZDJQT1pVS2k2MUhTVVNiMzZ3OFk4eWxuMmNnc0xPbGx4U1liaW50U1d5WnlZUXZsRk5FQjBhOWR5RzJlMzNKS1VscHoydHh6Wk0wRjFaVFRELVVJdzIzWFByQ1FHMUU?oc=5)
