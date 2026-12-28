---
title: "GitHub 日榜前两名：Horizon 把新闻源筛成每日摘要，agent-sprite-forge 从一张图做出游戏角色"
description: "北京时间 08:07 的 GitHub Trending 日榜只列了 13 个仓库。前两名是新闻雷达 Horizon 和 2D 美术技能包 agent-sprite-forge，后者在最新版本里让图像模型设计动作。"
createTime: 2026/12/28 09:24:02
date: 2026-12-28
tags:
  - GitHub Trending
  - AI Agent
  - 开源
---

# GitHub 日榜前两名：Horizon 把新闻源筛成每日摘要，agent-sprite-forge 从一张图做出游戏角色

北京时间 12 月 28 日 08:07 的 GitHub Trending 日榜上，第 1 名是 Thysrael/Horizon，单日新增 1,579 星，累计 21,002。第 2 名是 0x0funky/agent-sprite-forge，单日新增 770 星，累计 8,954。两个仓库都用 Python 写。前一个把新闻源抓下来交给模型筛成简报，后一个给 AI 编程助手一套画 2D 游戏素材的技能。今天这份榜单只列了 13 行。

[![日榜 13 行的当天新增条形图](/imgs/horizon-2026-12-28-fig1-board.svg)](/imgs/horizon-2026-12-28-fig1-board.svg)

*图 1　按名次从上往下读。横条长度是当天新增星数，同一把尺；两个蓝条是这篇文章展开的两行，右列是同一时刻的累计星数。*

## Horizon 现在是一个带档案系统的命令行工具

Horizon 的简介写着“用 AI 构建你专属的新闻雷达”，能生成中英文两种语言的每日简报。**它现在的形态是一个命令行工具。** 12 月 24 日发布 v2.0.0，更新说明里写的变化叫 Processing Profiles。

之前的几期里，这套流程每天把 RSS、Hacker News、Telegram、Google News 等源的帖子抓回来，按评分筛一遍，最后挑几条写成摘要。旧版有个毛病：所有条目走同一套提示词、同一个 0 到 10 分的评分、同一种摘要格式。突发新闻这样处理没问题，长文就容易吃亏，4000 字的排错复盘和产品发布拿同一套标准打分，读完开头几段就被截断，最后缩成一小段简介。

v2.0 把路由、评分、写作拆成不同的档案。每个档案是一个文件夹，装四个文件。profile.json 定输出栏目和字数预算，match.md 定哪些内容归它管。analysis.md 定评分标准，enrichment.md 定每个栏目怎么写。改档案只改 Markdown 和 JSON，不用碰 Python。从 1.x 升级的话，配置里顶层的 filtering 和 version 两个键不再被接受，要先看迁移指南。

一个档案只管一类内容。突发新闻要的是变了什么、和之前有什么关联、圈内人在争什么。工程长文看的是第一手证据和代价，从全文里取材料，不再只读开头 1000 个字符。自带档案有五个，从科技新闻到飞行模拟都有，也可以自己抄一份改。

README 里列的信息源有 RSS、Hacker News、Reddit、Telegram、X、GitHub、GDELT、Google News 等。每天生成的 Markdown 能存进仓库，能推成 GitHub Pages 站点。它也能发到邮箱、飞书、钉钉、Slack 和微信。同一个项目还能接进 AI 助手当 MCP 服务，让助手按内容类型调档案，或者跑单独的流程。

仓库页显示 MIT 许可，默认分支有 579 次提交，release 只有 v2.0.0 这一个。README 顶部的 Live Demo 指向项目文档站，文档页能正常打开。仓库主页还挂了另一个在线站点的链接，我访问了几次，返回的都是 500 错误页。

## agent-sprite-forge：从一张角色图到浏览器里能玩的游戏

agent-sprite-forge 的定位是一组 agent 技能。它面向 Claude Code、Codex、Grok 和 Antigravity 四种宿主。README 说一份 AI 订阅就够，不需要配 API key。

一个能交给它的任务是像素角色。先有一张定稿的精灵图，再说清要做什么动作，比如一次飞踢或者一段跑。最新一版是 12 月 27 日到 28 日之间发的三次里的 v1.1.2。**这三天里的 v1.1.0 加了三种不用现成视频片段的做法。** 第一种是动作从文字来。图像模型照着精灵图和文字先画几张关键帧，再补中间的动作，角色能在奔跑、举剑、踢击之间切换。第二种是会转、会受光、会碎的东西，比如一辆推车或者一口井，可以生成不同朝向的图片、法线贴图和碎块。第三种是俯视角地图上的小人，能站能走，朝向有八个。

12 月 28 日的 v1.1.2 把 README 从 1,490 行压到 246 行。挪出来的内容按主题放进 docs/ 下的九个页面，五种语言同步。

仓库首页有一张功能清单：动作、朝向、可玩的页面、地图导出都能列出来。要不要装、装哪一个，作者把同一件事交给四种配置各跑一次，结果写在 docs/which-ai.md。

## 同一个空翻踢，四种配置各跑一遍

作者的测法是：给一张 51×90 像素的成品精灵图，提一个请求，飞轮侧踢再接一段跑。每种配置只拿到这张图和项目里的指南，没有现成的动作素材。只在 Windows 11 的一台电脑上跑，每种配置一次。

Codex 单独上，由 GPT-6.3 Astra 一边指挥一边画。13 分钟出成品，一共画了 6 张图。它自己把精灵原本的眼睛补了回去，把远处的腿压暗，还调整了鞋子。作者记下的弱点是落地那一帧辫子末端被裁掉，腰带翻转得突兀。

Grok 单独上，由 Grok 4.7 指挥，动作交给它的视频模型出。22 分钟跑完，用了 3 段视频，其中 1 段没用上。它没做修补，动作不够顺。角色腾空时两只拳头贴得太近脸。

Claude Code 能指挥但不能画图，所以它只能加一个画手。配 Codex 时由 Claude Opus 5.6 指挥，101 分钟，12 张图，退了 1 张。它修补得最多，每张图都换回了精灵原本的头，但踢腿起落时前臂有跳变。再加上 Grok，就是作者最推荐的一种：Grok 的视频模型示意动作，Codex 负责每一张的干净重画，Claude 挑帧、修补和收尾。65 分钟，13 张图加 2 段视频，是四种里动作最长的，辫子和腰带全程跟着动作走。弱点在落地时手肘外翻，跑步有两帧几乎看不见腿。

[![四种配置做同一套动作的耗时对照](/imgs/horizon-2026-12-28-fig2-setup.svg)](/imgs/horizon-2026-12-28-fig2-setup.svg)

*图 2　每行上面粗体是配置名，下面小字是模型分工。右边两列是总耗时和产出的图与视频数量，带蓝条的两行是作者推荐的。*

作者写明了这些数字来自每种配置只跑的一次，不是排名。单独用 Codex 或 Grok 已经能拿到成品，想要动作更好看再加一个模型。测试用的模型版本号都写在 docs/which-ai.md 里。

## 作者自己先写出来的短板

两份 README 都有一节讲没验证过的东西，放在靠前的位置。

agent-sprite-forge 的开发、测试和测量都在一台 Windows 11 上做，Python 3.13，带 RTX 4090 的显卡。macOS、Linux、Safari、Firefox 和真机都没有跑过，测试脚本也只在本地跑。1.1.0 新加的三条路线里，101 张测试图有 99 张是用 Codex CLI 背后的图像模型画的。另外 2 张的配额用完后就没了下文。Grok 单独做八个方向和会转的东西这两类还不行，作者说那种情况要另配一个画手。

做出来的网页游戏曾在 Windows 上用 WebKit 测过，只有一张页面。帧率在带显卡的 Chrome 里是每秒 60 帧，在 WebKit 里用处理器渲染，降到 23 到 25 帧。

旁边另有一份已知问题清单，比 README 写得更细。工具能测量脚有没有打滑、肢体有没有缺失、画面有没有抖动。手有没有握住柄、脸有没有画全，工具判断不了。作者要求每张图都放大看。作者在测试中翻过车：有人物的 6 张中间帧里，有 3 张的手松开了把手；一个踢击动作里，一只手画成了三只手掌。后面这两种都重画了。

许可范围也写了。MIT 只覆盖仓库的代码和文档，生成出来的图片和视频按各家服务方的条款来。项目里有一个第三方像素特效是单独安装的，用它生成的文件里会带上一份署名文件。

Horizon 这边，12 月 27 日有人报告 Reddit 源的三种匿名抓取路径全部失效，一份帖子也取不到。维护者在下面回复说，Reddit 的限制最近收紧了，他正在权衡要不要加登录会话支持，还没决定。仓库里目前有三个未关闭的 issue，其中两个是最近两天发的。README 里写 Reddit 抓取不需要 API key。这条说明现在已经落后了。

## 其余 11 行的看点

第 3 名 Panniantong/Agent-Reach 当天新增 1,913 星，是这份榜单里当天涨得最多的，累计到 126,647。简介说它给 AI 代理一双眼睛，用一个命令行读取和搜索 Twitter、Reddit、YouTube、GitHub、B 站和小红书，并称零 API 费用。第 10 名 HeyPuter/everything 新增 1,529 星，累计 14,416。简介写的是要把全世界的软件从零开始重新开源一遍。

同类项目的影子也还在。第 7 名 google-gemini/demolab 新增 504 星，累计 11,291。第 4 名 sergebulaev/linkedin-skills 是 12 个写 LinkedIn 帖子、评论和排期的 Claude 技能，新增 675 星。老项目里，第 6 名 opendatalab/MinerU 做文档转 Markdown，新增 963 星，累计 87,155。第 8 名 openai/whisper 做语音识别，累计 116,275，是榜上累计最高的，当天只涨 204 星。

这份榜单只给星数和一句话简介。星数说明当天有很多人点了收藏。可以把它当成点进去看一眼的理由，好不好用还得另说。

## 参考

- [Thysrael/Horizon](https://github.com/Thysrael/Horizon)
- [Thysrael/Horizon v2.0.0 发布说明](https://github.com/Thysrael/Horizon/releases/tag/v2.0.0)
- [Thysrael/Horizon issue 405：Reddit 匿名抓取失效](https://github.com/Thysrael/Horizon/issues/405)
- [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge)
- [agent-sprite-forge v1.1.2 发布说明](https://github.com/0x0funky/agent-sprite-forge/releases/tag/v1.1.2)
- [agent-sprite-forge 的配置对比 docs/which-ai.md](https://github.com/0x0funky/agent-sprite-forge/blob/main/docs/which-ai.md)
- [agent-sprite-forge 的已知限制 docs/known-limitations.md](https://github.com/0x0funky/agent-sprite-forge/blob/main/docs/known-limitations.md)
- [agent-sprite-forge 更新日志](https://github.com/0x0funky/agent-sprite-forge/blob/main/CHANGELOG.md)
- [GitHub Trending Today 日榜 feed](https://githubtrending.today/feed.xml)
