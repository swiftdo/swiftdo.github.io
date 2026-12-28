---
title: "DSH Go：DeepSeek Harness 的社区手机客户端怎样安装"
description: "整理 DSH Go 官方 README 与指南：这款基于 DeepSeek Harness 的社区客户端覆盖六个平台，内置 DSH 0.3.0-rc.2 引擎，可经 SSH 或局域网网关连远程主机，主体为 AGPL-3.0。"
createTime: 2026/12/28 17:10:21
date: 2026-12-28
tags:
  - DeepSeek
  - DSH Go
  - 开源工具
---

# DSH Go：DeepSeek Harness 的社区手机客户端怎样安装

DSH Go 是一款基于 DeepSeek Harness 的社区客户端，作者 ccch1mneyyy，覆盖 Android、iOS、鸿蒙与三个桌面系统。本文按官方 README、指南与发布记录，整理其功能、接入方式、安装包与许可证条款。

[![DSH Go 中文官方宣传图：手机、平板与桌面窗口同屏展示对话、蜂巢与 Agent 列表](/imgs/horizon-2026-12-28-dsh-go-mobile-client-hero-zh-light.jpg)](/imgs/horizon-2026-12-28-dsh-go-mobile-client-hero-zh-light.jpg)

*图 1　官方 README 中文版展示图，标语为「你的 AI Agent，手机和电脑一起用」。图片来自 ccch1mneyyy/dsh-go 仓库的 docs/assets/hero-zh-light.webp。*

## 能接入哪些 Agent

README 写明，DSH Go 的定位是把 Agent 装进口袋。以下功能均据官方 README 与英文 FAQ 整理，未逐项安装验证。

- 可在同一界面里与 DSH、Claude Code、Codex、Antigravity、Gemini CLI、OpenCode、Qwen Code、Goose、Pi 及自定义 ACP Agent 对话。在模型渠道里填一次 API Key，就能共享给兼容的后端。
- 蜂巢把手机、Windows、Mac 和 Linux 主机上的 Agent 放进同一张地图，没有固定主从，README 称其平等互通。可以开房间分工做任务，共享任务看板，每个席位单独管理权限，需要拍板的命令统一收口。
- 伙伴小屋是全屏 Live2D 空间，记忆存在手机本地；门廊用来串门、收发手账明信片，另有 3D 鲸屿。用不上的模块可在「设置 › 界面 › 精简模式」里逐项隐藏，本地数据保留。
- 内置插件市场，带飞书、企业微信、钉钉、Notion、Linear 等连接器，可原生配置 MCP 服务器，并从 Codex 或 Claude Code 导入。
- 可选的手机操控覆盖 Android 无障碍与 Shizuku、iOS 的 CoreDevice 与 XCTest 以及鸿蒙系统操作。README 写明，密码、支付等敏感界面默认拦截，交还本人。
- 界面原生支持 English、简体中文、日本語、Русский、한국어、Español 六种语言，另有分享卡、端到端加密的对话回放链接，以及兼容 SillyTavern 的酒馆。

英文 FAQ 单列了两项数据说明。匿名使用统计默认开启，每天最多发送一份前一天的无标识汇总，随机 ID 每 90 天轮换，内容不含账号、API Key、对话、提示词、文件与主机地址，「设置 › 隐私与分享」里可以关闭。

Android 手机操控默认用随包内置的 Google ML Kit 中文文字识别，识别在设备上完成；FAQ 写明 Google 的 SDK 会独立收集设备型号、应用版本与耗时等遥测，并指向 Google 的应用数据披露文档。

## 本机引擎与远程接入方式

[![DSH Go 三种接入方式示意图：本机运行、SSH 或 DSH Remote 连接远程电脑、桌面端局域网网关，模型请求直连用户配置的提供方](/imgs/horizon-2026-12-28-dsh-go-mobile-client-fig1-flow.svg)](/imgs/horizon-2026-12-28-dsh-go-mobile-client-fig1-flow.svg)

*图 2　据官方 README 与安装说明绘制的接入示意图。首次打开时可选择本机运行、连远程主机或只用酒馆，后两种不安装本机环境。*

按 README「本机或远程都能跑」一节，移动端内置的是 DSH `0.3.0-rc.2` 引擎，覆盖 Android（Ubuntu）、iOS（NodeMobile 加可选 Alpine Linux）和鸿蒙（Node 加可选 Linux）。

Windows、macOS、Linux 三个桌面端自带 Node 22 与加密的局域网网关。

不想在本机装引擎时，可以经 SSH 或社区项目 DSHarness Remote 连接远程电脑，也可以走桌面端的局域网网关。英文 FAQ 说明，远程电脑上没有安装 DSH 也能连接。

架构文档写明，独立 Agent 主机服务只监听指定主机，HTTP 与 WebSocket 使用自己的 cookie 或 Bearer 鉴权。

## 六个平台的安装包与版本要求

[![DSH Go 六类安装包对应系统版本：Android 8.0+、iOS 15.0+、鸿蒙 7.0、Windows x64、macOS 13+、Linux x64](/imgs/horizon-2026-12-28-dsh-go-mobile-client-fig2-platforms.svg)](/imgs/horizon-2026-12-28-dsh-go-mobile-client-fig2-platforms.svg)

*图 3　官方 README「安装」一节对各平台最低版本与安装包形式的说明。手机端安装包在 GitHub Releases 与 go.chimneys.ai 两个渠道发布。*

README 对每个平台列出的最低版本与安装包如下：

- Android 8.0 及以上：在 GitHub Releases 或官网下载页取 `arm64` APK，支持应用内更新。
- iOS 15.0 及以上：下载未签名的 IPA 自行签名，或按 `app/ios/README.md` 从源码构建。
- 鸿蒙 7.0（API 26 及以上）：下载未签名的 HAP，签名后旁加载。
- Windows x64：解压 zip 便携包即可运行，包内自带 Node 22 与 VC++ 运行库，手机扫码即可局域网配对。
- macOS 13 及以上：选 Apple 芯片或 Intel 版 dmg，自带 Node 22 与 npm。安装包没有经过 Apple 公证，首次被拦截后到「系统设置 › 隐私与安全性」点仍要打开。
- Linux x64：单文件 AppImage 自带 Node 22 与运行库，README 写明无需 `libfuse2`；也可解压 tar.gz 后运行 `./dsh_go`。

桌面端同样能从源码构建，官方列出的前置条件包括 Flutter 3.47.7、Xcode、GTK3 等构建依赖，贡献指南另列 JDK 17 与 Node.js 22.19 及以上（插件 SDK）。Android 端构建在 Linux x86_64 上进行。

## 发布记录与构建命令

官方发布记录显示，截至 2026 年 12 月 23 日的最新版本为 DSH Go 2.3.3。

同日更早的 2.3.1 正式包因缺少 Flutter 插件注册代码而启动闪退。2.3.2 是针对 Android 的紧急修复，发布说明要求无法打开 2.3.1 的用户覆盖安装完整 APK 以保留数据，并写明只适用 Android，iOS、鸿蒙与桌面端继续使用 2.3.0。

2.3.3 的条目列出 Skydive 后台屏的搜索与悬浮窗预览，操控权限改为在首页统一管理五项开关。

README 给出 Android 端从源码构建的命令如下。

```bash
U="https://github.com/ccch1mneyyy"
git clone "$U/dsh-go.git" \
  && cd dsh-go
bash tooling/setup-toolchain.sh \
  && source tooling/env.sh
bash runtime/build-runtime.sh \
  arm64-v8a
bash tooling/build-apk.sh \
  -f arm64 --no-companion
```

代码块首行用变量 `U` 存仓库地址前缀，写法对应 README 的克隆地址 `https://github.com/ccch1mneyyy/dsh-go.git`；后面四条与 README 原文一致，只按行宽折行。最后一步产出 `arm64` 的 APK，`--no-companion` 表示不含伙伴小屋模块。

其他平台的构建入口也写在 README 里，例如 macOS 桌面端运行 `tooling/build-desktop-macos.sh --out dist`，每种芯片各出一个 dmg。

## 官方注明的许可证与使用限制

- 主体代码采用 AGPL-3.0，`sdk/` 与 `examples/` 采用 MIT，完整条款见仓库 LICENSE 文件。DSH Go 名称、标识和 Deepy、鲸娘形象不在 AGPL 授权范围内，修改版需换用自有名称与素材。发布衍生产品前须联系作者并标注本仓库。
- README 明确写明 DSH Go 是社区开发的非官方客户端，与 DeepSeek 没有关联，也不代表 DeepSeek，模型请求直连用户配置的提供方并按对方定价计费。
- 手机操控只能配合手机本机引擎使用，在安全模式下不加载。iOS 端首次需开启开发者模式并保持解锁，导入远程配对文件，普通 USB 信任记录或 Apple ID 不能替代。
- Android Shell 与手机操控分开授权，每条命令都要在系统弹窗里确认。单条命令默认 30 秒、最长 60 秒，上限 2048 字节，文本输出共享 64 KiB 上限。
- 常见问题文档写明，Android 本机引擎被系统回收后需重启；iOS 26 的持续任务可能被系统拒绝或过期，文档建议把长任务放在前台或在远程主机运行。

## 参考

- [DSH Go 官方仓库与 README（ccch1mneyyy/dsh-go）](https://github.com/ccch1mneyyy/dsh-go)
- [DSH Go 中文 README.zh.md](https://github.com/ccch1mneyyy/dsh-go/blob/main/README.zh.md)
- [DSH Go 官方常见问题 docs/guide/en/11-faq.md](https://github.com/ccch1mneyyy/dsh-go/blob/main/docs/guide/en/11-faq.md)
- [DSH Go 手机操控文档 docs/guide/en/04-phone-control.md](https://github.com/ccch1mneyyy/dsh-go/blob/main/docs/guide/en/04-phone-control.md)
- [DSH Go 架构与代码地图 docs/architecture.md](https://github.com/ccch1mneyyy/dsh-go/blob/main/docs/architecture.md)
- [DSH Go 贡献指南 CONTRIBUTING.en.md](https://github.com/ccch1mneyyy/dsh-go/blob/main/CONTRIBUTING.en.md)
- [DSH Go Releases（v2.3.3、v2.3.2、v2.3.1）](https://github.com/ccch1mneyyy/dsh-go/releases)
- [DSH Go 许可证 LICENSE（AGPL-3.0）](https://github.com/ccch1mneyyy/dsh-go/blob/main/LICENSE)
- [DeepSeek Harness 官方仓库](https://github.com/deepseek-ai/deepseek-harness)
