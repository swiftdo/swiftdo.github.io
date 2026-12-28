---
title: "Agent-Reach：用统一命令行读取 14 个内容渠道"
description: "整理 Agent-Reach 1.6.3 官方 README、安装文档与发布说明：14 个开源渠道的能力与登录要求、安装调用命令，以及官方记载的自测结果和近期修复项。"
createTime: 2026/12/28 09:24:02
date: 2026-12-28
tags:
  - AI Agent
  - CLI
  - 开源工具
---

# Agent-Reach：用统一命令行读取 14 个内容渠道

`Agent-Reach` 是一个用 Python 编写的开源命令行工具（MIT 许可证），官方 `pyproject.toml` 当前版本为 `1.6.3`，对应版本于 2026 年 12 月 22 日发布。它把多个内容平台的搜索、正文读取和字幕提取封装成子命令，供支持运行终端命令的 AI Agent 调用。下面按官方 README、`docs/install.md` 和 Release 发布说明，整理它的功能、安装方式、调用方法以及官方注明的限制。

## 核心功能与数据通路

根据 README 的渠道表，开源版共列出 14 个渠道，按安装后是否默认开启分为三档。

默认渠道 5 个，安装后默认开启：

- B站：搜索、视频信息、热门、字幕。字幕需要扫码登录，其余功能无需登录。
- V2EX：热门、节点、帖子和回复、用户读取。
- GitHub：搜仓库、读仓库 README、读 Issue 和 PR 及评论。
- YouTube：视频信息、搜索、字幕、语音转文字。语音转文字需要 Groq 或 OpenAI Key。
- 网页：网页搜索与阅读。

可选渠道 6 个，README 说明开启时相关依赖会自动安装：

- 小红书：搜笔记、读正文和评论，需登录。
- Reddit：搜帖子、读正文和评论、看版块，需登录。
- 雪球：实时行情不用登录，热帖和热股需登录。
- BOSS 直聘：搜职位和职位详情，需登录。
- 小宇宙：播客语音转文字，需 Groq Key。
- LinkedIn：读取公开职位详情不用登录，站内搜索需登录。

实验渠道 3 个：Twitter/X 支持搜推文、用户资料和读推文串；Facebook 支持搜索和主页资料；Instagram 支持搜用户、主页资料和用户帖子。三者都需要登录。README 对这一档的说明是「平台反爬更严，可能随时失效」。

从 README 的致谢列表和 Release 说明看，这些命令背后的数据通过三条通路获取：

1. 本地命令行工具直连：README 致谢列出 OpenCLI、`bili-cli`、`boss-agent-cli`、`yt-dlp` 等工具，分别承担对应社区和视频平台的数据拉取。
2. 本机专用后台浏览器：README「安全性」一节写明，需要登录的网站使用一个独立的本地后台浏览器访问（不弹窗、只对本机开放）。首次使用时从本机 Chrome 复制对应网站的登录态，原浏览器不变；需要重新登录时打开专用窗口由用户本人操作。
3. 外部网页与语音服务：网页阅读使用 Jina Reader，v1.6.3 发布说明记载当 Jina 返回 HTTP 429 限流时会回退到 Exa；语音转文字调用 Groq 或 OpenAI 接口。

[![三条数据通路示意](/imgs/horizon-2026-12-28-fig1-pipeline.svg)](/imgs/horizon-2026-12-28-fig1-pipeline.svg)

*图 1　开源版读取内容的数据通路示意。命令行调用按渠道分派到本地直连工具、本机专用浏览器或外部服务，1.6 及以上版本统一返回 JSON 对象。*

## 安装与基本用法

官方文档和 `pyproject.toml` 列出的运行要求如下：

- Python 版本要求 `>=3.10`，项目许可证为 MIT。`install.md` 分别给出了 macOS / Linux 和 Windows 的 `uv` 安装命令。
- 需要先安装 `uv` 命令行工具。`install.md` 说明 `uv` 用于安装命令行程序，不需要管理员密码。
- 安装包来源有明确说明：README 和 `install.md` 都注明 PyPI 上名为 `agent-reach` 的包属于另一位开发者的独立项目，与本仓库无关；官方指定从 GitHub Release 的 `agent-reach.zip` 安装。README 同时注明唯一官网是 `agent-reach.ai`。
- 若交给 AI Agent 自动安装，需要先在 Agent 设置里开启执行终端命令的权限。

`install.md` 给出的安装与初始化命令如下（因官方 zip 地址较长，下面用变量拼接后执行，拼接结果与官方命令一致）：

```bash
U=https://github.com/Panniantong/
U=${U}Agent-Reach/releases/latest/
U=${U}download/agent-reach.zip
uv tool install "$U"
agent-reach setup
```

`agent-reach setup` 会开启默认渠道并安装 Agent 的使用说明。`install.md` 注明：装完若提示找不到 `agent-reach`，执行 `uv tool update-shell` 并重开终端；后续升级运行 `agent-reach update`。README 也提供了直接发给 Agent 的安装指令：

> 帮我安装 Agent Reach：https://raw.githubusercontent.com/Panniantong/Agent-Reach/main/docs/install.md

安装后的基础检查与调用命令（来自 README 与 `install.md`）：

```bash
agent-reach version
agent-reach channels
agent-reach read https://v2ex.com/
```

`install.md` 说明，1.6 及以后的每条 `agent-reach` 命令都会输出一个 JSON 对象，需读取其中的 `ok`、`result` 和 `error.hint` 字段。其中 `version` 用于查看版本（若输出纯文本旧格式如 `Agent Reach v1.5.0`，`install.md` 指引转入旧版迁移流程），`channels` 列出渠道与能力，`read` 按 URL 自动选择渠道。README 还给出子命令写法示例 `agent-reach bilibili search "大模型"`。

[![渠道分档与自测数据](/imgs/horizon-2026-12-28-fig2-channels.svg)](/imgs/horizon-2026-12-28-fig2-channels.svg)

*图 2　按 README 三档分类列出 14 个开源渠道的登录与 Key 要求，并列出 v1.6.3 发布说明记载的自测通过数与 15 项豁免发布的原因分布。*

## 官方注明的运行要求与已知限制

以下内容均出自官方 README、`install.md` 和 Release 发布说明原文：

- 外部服务与费用口径：本地开源版软件本身免费（MIT 许可证），但网页阅读依赖外部的 Jina Reader 和 Exa 服务，语音转文字依赖 Groq 或 OpenAI 接口并需自备 Key。配置 Key 需在本人终端执行 `agent-reach configure groq-key`，README 注明不要把 Key 发在 AI 对话里。
- 凭证存放与账号提示：README 写明所有工具、配置和登录态统一存放在本机 `~/.agent-reach/` 目录，声明「只读」（不发帖、不评论、不点赞、不私信）、不上传登录态、不读系统密码库。这些属于项目方在文档中的声明，本文未做独立安全审计。同一节原文写明「建议用小号登录」，给出的原因是复用的通常是主账号，而平台可能限制自动访问的账号。
关于发布自测，v1.6.3 发布说明末尾原文记载：「本版发布前已真实测通 25/40 个动作；以下 15 项经维护者批准随本版豁免发布」。15 项豁免的明细如下：

- X：4 项，测试机登录失效。
- Instagram：3 项，测试机未登录。
- 小红书：3 项，测试机登录失效。
- 雪球社区热帖与热门股：2 项，无有效社区会话；行情与搜索已测通。
- Reddit 搜索与版块：2 项，测试出口触发站内 HTTP 403 网络安全拦截；帖子读取已测通。
- Facebook 搜索：1 项，公开词实测上游无数据；主页读取已测通。

上一版 v1.6.2 的发布说明同样记录了 25/40 的自测通过数，未在发布机上测通的项目按维护者批准随版发布。
- v1.6.2 安全修复（2026-12-12 发布）：发布说明 `#1024` 项记载了两处修复。一是 B站短链 `b23.tv` 改为只解析 `http(s)` 且主机名精确等于 `b23.tv` 的链接，拒绝 `file://`、本机回环和内网地址（发布说明描述修复前构造链接可使其打开本机文件或内网地址）；二是运行时屏蔽 `browser-cookie3`，只读取 `~/.agent-reach/` 内保存的登录（发布说明记载此前在 Windows 上它能读取用户自己浏览器的 Cookie）。
- v1.6.3 其他行为变更（2026-12-22 发布）：GitHub 文件、目录和 Release 链接改为交给网页阅读器处理；识别 Reddit 新旧版网络安全封锁页并返回 `PLATFORM_BLOCKED` 状态；系统 Chrome 启动失败时保留 stderr 报错。对于 1.5 或更早版本，`install.md` 设有「Upgrade from 1.5 or earlier」章节，要求迁移到 `uv tool` 安装方式。
- 开源版与云端版的范围差异：README 写明本地开源版包含上述 14 个渠道；抖音、TikTok、微信公众号和视频号等 60 多个数据源属于作者团队托管的云端版（Agent Reach Cloud），远程 MCP 接入地址为 `https://agent-reach.ai/mcp/`，按成功调用次数计费（空结果、报错和 24 小时缓存复用不扣费）。

## 参考

- [Agent-Reach 官方仓库与 README](https://github.com/Panniantong/Agent-Reach)
- [官方安装与升级文档 docs/install.md](https://github.com/Panniantong/Agent-Reach/blob/main/docs/install.md)
- [Agent-Reach Releases 发布说明](https://github.com/Panniantong/Agent-Reach/releases)
- [pyproject.toml（版本与 Python 要求声明）](https://github.com/Panniantong/Agent-Reach/blob/main/pyproject.toml)
- [项目官方网站（云端版说明）](https://agent-reach.ai/)
