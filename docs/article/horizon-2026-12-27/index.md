---
title: "GitHub 日榜两条 agent skills：一个把一句话做成 2D 游戏，一个把网站录成接口"
description: "早榜第 2 名 agent-sprite-forge 当日新增 512 星，第 5 名 reverse-api-engineer 新增 1,380 星，是当天新增最多的一家。两份 README 都写清了要装什么、哪一步会卡住。"
createTime: 2026/12/27 15:06:44
date: 2026-12-27
tags:
  - GitHub Trending
  - AI Agent
  - 开源
---

# GitHub 日榜两条 agent skills：一个把一句话做成 2D 游戏，一个把网站录成接口

北京时间 12 月 27 日 09:07 的 GitHub Trending 日榜上，第 2 名是 0x0funky/agent-sprite-forge，当天新增 512 星。第 5 名是 kalil0321/reverse-api-engineer，当天新增 1,380 星。后者的新增是这份榜单 15 行里最多的，比前者多 868 星。

两个仓库都用 Python 写。交付物都是装进 AI 编程助手的技能包。一个从一句话做出 2D 游戏美术，一个是录下网站的流量再写出 API 客户端。

[![日榜 15 行的今日新增横向条形图](/imgs/horizon-2026-12-27-fig1-board.svg)](/imgs/horizon-2026-12-27-fig1-board.svg)

*图 1　按名次从上往下读。横条长度是当天新增星数，同一把尺；两个蓝条和“本文详写”是这篇文章展开的两行。*

## 一个从一句话出整套 2D 素材，一个从一次网页抓包出接口

agent-sprite-forge 的 README 写明它支持 Claude Code、Codex、Grok 和 Antigravity 四种宿主。主流程把一个角色拆成三个子技能。generate2dsprite 先画一张角色主图，一次出几张候选取一张。video2dsprite 给每个动作各生成一段图生视频，再拆帧、抠底，导出成引擎能读的精灵表。

示例角色 Aria 有六个动作：站立、走、跑、攻击、跳跃、受伤。README 还提到另一条路线，把游戏页面分成俯视角、带纵深的横版关卡和 HD-2D 首领战三类。每类是浏览器里直接打开的一个 HTML 文件，不是 Godot 或 Unity 工程。

reverse-api-engineer 的输入是一个网址加一句目标。README 里的例子是“取回 Apple 的招聘信息”。浏览器打开页面，网络流量录成 HAR 文件。配置好的模型读这份 HAR，写出一个客户端。可选的语言有十种，包括 Python、JavaScript、TypeScript、Go、Java 和 PowerShell。

浏览器由谁来操作，分三种模式。manual 由你自己点，engineer 重跑一份已有的抓包。agent 交给 agent 自己打开页面点击。README 里说，agent 模式默认接你正在用的 Chrome 的远程调试通道。没有界面运行时，它会另开一个不带登录状态的 Chrome。开了 generate_cli 和 generate_mcp 两项设置，还能顺带生成一个命令行和 MCP 服务器。

## 装起来要什么，README 自己写了哪些短板

两边的门槛都在 README 靠前的位置。agent-sprite-forge 的 Claude Code 安装是三行命令：加插件市场、装插件、pip 安装三个 Python 包。README 写明需要 Python 3.10 以上。三个包是 numpy、Pillow 和 scipy，出视频另要 ffmpeg 5.1 以上。

它的图像和视频来源有两条路。要么配 OpenAI、Google Gemini、xAI、BytePlus、fal.ai 五家之一的 API key。要么用已登录的 Codex、Antigravity 或 Grok 命令行，没有 key 时走这条。首领战和横版关卡那条路线，还要另装免费的 Blender 4.2 或更新版本。每次生成的估算花费记在项目里的 `.forge/ledger.jsonl`。不设上限，除非自己用参数或环境变量设一个。

reverse-api-engineer 的安装是一条命令 `uv tool install reverse-api-engineer`，或者 pip 安装。它要求 Python 3.11 以上。README 专门提醒，安全依赖 cryptography 已不再支持 Intel Mac 和 32 位 Windows。在这些平台升级会尝试从源码构建，不受支持。

它的 agent 模式靠 Node.js 的浏览器工具，不额外装 Python 包。条件有三个：Node.js 20.19 以上、Chrome 146 以上、已在 chrome://inspect/#remote-debugging 打开远程调试。手动模式则打开你本机已装的 Chrome。

两边也各写了一节限制。agent-sprite-forge 记下：首领战和横版关卡只在一台 RTX 4090 的 Windows 电脑上试过。浏览器是 Chrome 与 Edge，agent 是 Claude Opus 5.6。真实手机、Safari、Firefox、macOS 和 Linux 都没试。它还说清了 MIT 许可的范围：只覆盖本仓库的代码和文档，不覆盖用生成的图与视频，那些按各自服务方的条款来。

reverse-api-engineer 的 Caveats 只列了两条。生成的代码在本机运行，执行前应自己看过。反爬严格的网站可能拦住抓取，或者需要手动操作。

它还提供了一个隔离模式，只把去掉凭证后的请求结构发给本机 Ollama。可隔离之下只有重跑已有抓包的 engineer 模式能用。agent 和 manual 抓包都被拒绝，交互会话和 `rae run` 也不行。README 自己写了残留风险：以小写出现在 URL 路径里的用户名，或者用人名做 JSON 键名，仍可能到得了本地模型。

[![两列各四项的门槛与上限对照](/imgs/horizon-2026-12-27-fig2-limits.svg)](/imgs/horizon-2026-12-27-fig2-limits.svg)

*图 2　在手机上分两段读，每段四行。先读蓝条三行，读的是要装的东西；灰条是作者自己写下的上限。*

## 同一份榜单的另外 13 行

第 1 名是 Thysrael/Horizon，当天新增 1,276 星，累计 20,107。简介写着“用 AI 构建你专属的新闻雷达”。第 3 名 nextlevelbuilder/ui-ux-pro-max-skill 新增 1,299 星，累计 173,404。

前几天上过榜的三个仓库今天还在。google-gemini/demolab 新增 740 星，future-agi/future-agi 新增 906 星，alibaba/open-code-review 新增 433 星。第 13 名 RxinnotRstar/Rxinns-video-museum 新增 930 星，简介只有一句“收录某些奇怪的视频”。第 14 名 opendatalab/MinerU 把文档转成 Markdown，当天只涨 71 星。

除了这两个仓库的 README，榜单只给星数和一句话简介。星数说明当天有很多人点了收藏。能不能用，还要看各自的说明。

## 参考

- [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge)
- [kalil0321/reverse-api-engineer](https://github.com/kalil0321/reverse-api-engineer)
- [agent-sprite-forge v1.1.0 发布页](https://github.com/0x0funky/agent-sprite-forge/releases/tag/v1.1.0)
- [GitHub Trending Today 日榜 RSS](https://githubtrending.today/feed.xml)
- [Thysrael/Horizon](https://github.com/Thysrael/Horizon)
