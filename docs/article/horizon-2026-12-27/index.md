---
title: "GitHub 日榜两条 agent skills：一边教 agent 做 2D 游戏，一边录网站接口"
description: "agent-sprite-forge 单日新增 512 星，reverse-api-engineer 新增 1,380 星。两者都是 coding agent 的技能包，一边输出能玩的 HTML 游戏，另一边输出网站的 API 客户端。"
createTime: 2026/12/27 15:06:44
date: 2026-12-27
tags:
  - GitHub Trending
  - AI Agent
  - 开源
---

# GitHub 日榜两条 agent skills：一边教 agent 做 2D 游戏，一边录网站接口

12 月 27 日早上的 GitHub Trending 日榜上，第 2 名是 0x0funky/agent-sprite-forge，当天新增 512 星，累计 8,216。第 5 名 kalil0321/reverse-api-engineer 当天新增 1,380 星，是前者的 2.7 倍，累计 13,222。两个仓库都用 Python 写，交付物都是装进 coding agent 的技能包。

榜单条目只给了星数和一句话简介。打开两个仓库的 README，内容远比简介多。两份 README 都围绕同一种用法：给 agent 一句请求，让它把后面的步骤走完。

## 两边各自把哪一步交给 agent

agent-sprite-forge 的 README 说，它给 Claude Code、Codex、Grok 和 Antigravity 用。主流程靠三个子技能：generate2dsprite、video2dsprite 和 generate2dmap。

前两个管角色。generate2dsprite 先画一张角色的主图，出几张候选由人挑一张。video2dsprite 拿这张主图给每个动作生成一段图生视频，再把视频拆帧、抠底，导出成引擎能读的精灵表。README 里的示例角色叫 Aria，一共六个动作：站立、走、跑、攻击、跳跃、受伤。

[![两个技能的步骤对照：左边从一张主图出发，右边从一次网页抓包出发](/imgs/horizon-2026-12-27-fig1-pipeline.svg)](/imgs/horizon-2026-12-27-fig1-pipeline.svg)

*图 1　两列各四步，自上而下。每格的小字标出它在流程里的位置，蓝色的一格是两边各自的核心步骤。*

generate2dmap 走得更远。按 README 的说法，1.0 版能让 agent 做出 HD-2D 的首领战、带纵深的横版关卡和可以走进去的俯视地图。每类成品是一个单独的 HTML 文件，浏览器打开就能玩，不是 Godot 或 Unity 工程。README 提到这类场景里的光照和风要用 Blender 4.2 以上预计算，并且只在一台 Windows 电脑的 Chrome 和 Edge 上试过。

reverse-api-engineer 的输入是一个网址加一句目标，README 的例子是“取回 Apple 的招聘信息”。浏览器打开页面，网络流量录成 HAR 文件。配置好的模型读这份流量，写出一份能跑的客户端。输出语言有十种，常见的有 Python、JavaScript、TypeScript，冷门的像 PowerShell。

浏览器由谁操作分三种模式。manual 由你自己点，engineer 只重跑一份已有的抓包，agent 让 agent 自己操作。agent 模式后面有几种提供方：接管正在用的 Chrome、用 Playwright 开干净窗口、或者调 Vercel 的 agent-browser 命令行。生成客户端用的模型和驱动浏览器的 agent 可以分开配。README 的配置样例里列了 Claude、OpenCode、Codex、Cursor、GitHub Copilot、Hermes、Antigravity，也能接本机 Ollama。

## 装起来要什么，README 自己写了哪些短板

agent-sprite-forge 的代码是 MIT 许可。README 注明这不管生成出来的图和视频，那些要按模型提供方的条款走。装它要 Python 3.10 以上和 numpy、Pillow、scipy 三个包，涉及视频的步骤还要 ffmpeg 5.1 以上。

真正花时间的是出图的来源。要么自己配 OpenAI、Gemini、xAI、BytePlus、fal.ai 的 API key，要么用已经登录的 Codex、Grok、Antigravity 命令行。两样都没有时，它退到用代码画的像素画，这一步做不了图生视频。

[![agent-sprite-forge 动手前要准备的依赖，按用途分四行](/imgs/horizon-2026-12-27-fig2-setup.svg)](/imgs/horizon-2026-12-27-fig2-setup.svg)

*图 2　按行读，左列是用途，中列是要装的东西，右列是这一步交出的文件。蓝色字是没配 API key 时的退路。*

README 末尾专门列了限制。**图生视频模型在快速摆动的肢体和跳跃上会出错，跑和跳的动作要重做。** 像素画的路线里，图生视频只出 720p，80 来像素高的角色一个像素只分到约 4 个像素点。给 Godot、LDtk、Aseprite 导出的文件只做了格式解析层面的校验，导入编辑器还没有验证。

reverse-api-engineer 也是 MIT 许可，PyPI 上有包，uv 一条命令能装。它的门槛在使用环节。agent 模式默认依赖 Chrome：要 Node.js 20.19 以上和 Chrome 146 以上，还得在 chrome://inspect/#remote-debugging 里打开远程调试。有界面的运行需要有人在场点 Chrome 弹出的连接确认。不带界面运行会另开一个没有登录态的 Chrome。

README 把会发生的问题写在 Caveats 一节。反爬积极的网站可能拦住抓取，或者要求手动操作。生成的代码是在你本机跑的，执行前要自己看过。它还提供了隔离模式，只把去掉凭证后的请求结构发给本机 Ollama。**按 README 的说法，隔离模式眼下只能重跑已有的抓包，agent 和 manual 模式会被拒绝。** 对第三方网站逆向还牵扯到网站条款，README 没有替这一点下结论。

## 同一份榜单的其余名字

榜单第 1 名 Thysrael/Horizon 当天新增 1,276 星，累计 19,917，简介是“用 AI 构建你专属的新闻雷达”。前几天上过榜的 ui-ux-pro-max-skill、demolab、future-agi、open-code-review 今天还在，分别新增 1,299、740、906 和 433 星。把文档转成 Markdown 的 MinerU 排第 14，新增 71 星。

榜单之外，这期关注词新闻里有一条 DeepSeek Harness 0.4.0 首个候选版上线的消息，聚合标题里提到会话全文搜索和多模型协作。另有一条称 LLM-jp-4.2 8B Thinking 的量化版以约 5.5GB 开源。两条都只有标题。

## 参考

- [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge)
- [kalil0321/reverse-api-engineer](https://github.com/kalil0321/reverse-api-engineer)
- [GitHub Trending Today 日榜 RSS](https://githubtrending.today/feed.xml)
- [Thysrael/Horizon](https://github.com/Thysrael/Horizon)
- [DeepSeek Harness 0.4.0首个候选版上线：新增会话全文搜索 多模型协作更省算力（驱动之家，经 Google News）](https://news.google.com/rss/articles/CBMiWEFVX3lxTE9tTkkweWhfMURvRFBzYUtNOWIyOElWRzZIWDRSSEdVZVY5TTk4MFp2MHpvTmFJN0JkUkd4TVNObU1HeEZUOHdDZk85eGJZMUh1ZHlSRm9KVzQ?oc=5)
- [报道称 LLM-jp-4.2 8B Thinking 量化版以约 5.5GB 开源（www.itsdw.cn，经 Google News）](https://news.google.com/rss/articles/CBMiTEFVX3lxTE9udFR3R0tlYnVRUTRqX0t0c1BpZ1cydDNRUlBRSzhTcVBHTTFCUVBpcW43c3l0N3l3SDNMNTU0TWxtOHE0TGp1Mkt4blY?oc=5)
