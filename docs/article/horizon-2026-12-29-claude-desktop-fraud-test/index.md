---
title: "Claude Desktop 移除欺诈测试：波及不到一成个人账户"
description: "整理 Anthropic 12 月 29 日帮助中心公告：Claude Desktop 曾运行欺诈防止测试，覆盖不到一成个人账户，官方列出收集的七类信息、未运行的账户类型、需更新的版本号与 Linux 升级命令。"
createTime: 2026/12/29 14:08:33
date: 2026-12-29
tags:
  - Claude Desktop
  - Anthropic
  - 隐私
  - 软件更新
---

# Claude Desktop 移除欺诈测试：波及不到一成个人账户

Anthropic 于 12 月 29 日在帮助中心发布文章《Removing a fraud prevention test from Claude》，称已更新 Claude Desktop，移除一项针对账户滥用的欺诈防止测试。测试在 12 月 15 日至 27 日运行，覆盖不到 10% 的 Free、Pro、Max 和 Ultra 个人计划账户。下文按公告原文与官方安装、更新文档整理。

[![Claude 帮助中心文章配图](/imgs/horizon-2026-12-29-claude-desktop-fraud-test-claude-support.png)](/imgs/horizon-2026-12-29-claude-desktop-fraud-test-claude-support.png)

*图 1　文章所在帮助中心的站点配图。图片取自该文章页面的站点元数据 og:image。*

## 公告改了什么

文章说明，Anthropic 近几个月观察到账户滥用增加，其中包括批量创建虚假账户，再转售给被封禁或居住在不受支持地区的人。2026 年 12 月，公司运行了一项测试，用来识别这些活动背后的账户。

公告写明，测试已对所有用户关闭，测试期间收集的数据正在删除，相关代码正在从应用中移除。文中承认，这次在应用中加入的代码范围超出了测试所需，可能允许访问公司**没有**收集的数据，并称今后做类似测试会想办法更透明地告知用户。

文章同时说明，测试没有读取聊天内容、文档或用户键入的任何内容，称该检查只收集文中列出的信息，无法控制用户设备。

## 测试覆盖范围与收集内容

[![欺诈测试覆盖与未覆盖的账户范围](/imgs/horizon-2026-12-29-claude-desktop-fraud-test-fig1-scope.svg)](/imgs/horizon-2026-12-29-claude-desktop-fraud-test-fig1-scope.svg)

*图 2　帮助中心文章列出的覆盖范围与未运行范围。7 类信息按官方原文列举，未做补充。*

测试只在 Claude Desktop 上运行，从未在 Team、Enterprise 计划、API 账户和终端里的 Claude Code 上运行，也没有在第三方安装的 Claude 或 Claude for Government 上运行。官方提醒，如果用户在工作设备上使用个人计划，该个人账户也可能被纳入测试。使用 Mac 或 Windows 自动更新的桌面端会自动升级；使用 Linux 或由组织统一管理更新的用户需要手动处理。

文章按设备列出 7 类收集内容。

- 设备标识符：机器 ID、硬件序列号和计算机安全芯片 TPM 的公钥，在本机哈希后随报告发送；唯一例外是应用自己生成的公钥，在存储前哈希。
- 硬件：处理器、内存、显卡和磁盘型号。
- 系统和安全设置：系统版本、磁盘加密状态和杀毒软件状态。
- 网络设置：连接类型，以及是否使用 VPN 或代理。
- 区域设置：时区、语言和国家或地区。
- 设备设置：是否被远程访问，或由雇主、学校管理。
- 特定工具：是否存在用于伪装设备的工具等。

iOS 和 Android 应用也含有与类似测试相关的代码。公告称这些代码同样已关闭、不再收集数据，相关数据也在删除，后续手机应用更新会移除代码，用户无需额外操作；开启自动更新的手机会自行安装。

## 需要更新的版本与命令

[![三个发布渠道含测试代码移除的版本号](/imgs/horizon-2026-12-29-claude-desktop-fraud-test-fig2-versions.svg)](/imgs/horizon-2026-12-29-claude-desktop-fraud-test-fig2-versions.svg)

*图 3　帮助中心常见问题按发布渠道给出的版本号，与 Claude Desktop 更新文档对三个渠道的说明。*

帮助中心常见问题给出各发布渠道含代码移除的版本。stable 渠道（默认）为 20.3155.2，latest 渠道为 20.9373.0 或更高，staggered 渠道为 19.39161.8 或更高。官方文档写明 staggered 设备通常比 stable 晚 7 至 14 天收到更新。

Linux 版使用 apt 安装时，公告写明运行下面这行命令获取最新版本：

```bash
sudo apt update && sudo apt upgrade
```

官方安装文档写明，Linux 版通过 Anthropic 的 apt 仓库分发更新，应用本身不自动更新，新版随系统常规包更新到达。macOS 与 Windows 默认从 Anthropic 更新服务器自动下载。官方更新文档写明，安装通常在十分钟内没有 Claude 窗口在用、也没有任务运行时进行；下载 72 小时后仍未安装，应用会在用户空闲时强制重启，重启前一分钟弹出通知。

官方安装文档写明，macOS 版需要 macOS 13 Ventura 或更高，Windows 版需要 Windows 10 或更高。Linux 版支持 Ubuntu 22.04 LTS 或更高、Debian 12 或更高，架构为 x64 或 arm64。

## 官方注明的渠道与文件说明

官方更新文档写明，staggered 渠道只适用于 macOS 与 Windows，对 Linux 或微软商店安装的 Claude Desktop 无效。由 IT 团队设置过 Claude 策略的受管电脑不显示发布渠道选项，一律跟随 stable。文档还写明，staggered 渠道的设备会较晚收到功能与修复，包括安全修复。

帮助中心常见问题还提到一个名为 Umber Finch 的文件。官方说明，电脑上出现这个文件不代表设备检查运行过或收集了数据；它是 Claude Desktop 向服务器请求运行检查的权限时、在收集任何内容之前创建的。

**以上内容均整理自 Anthropic 官方帮助中心与文档。** 公告未给出受影响的账户数量、单个账户的覆盖比例，也未给出新版本号的发布日期。

## 参考

- [Anthropic 帮助中心：Removing a fraud prevention test from Claude（英文，更新于 2026-12-29）](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude)
- [Anthropic 帮助中心：从 Claude 中移除欺诈防止测试（中文版）](https://support.claude.com/zh-CN/articles/19289096-从claude中移除欺诈防止测试)
- [Anthropic 帮助中心：Install Claude Desktop](https://support.claude.com/en/articles/10065433-install-claude-desktop)
- [Claude 开发者文档：Manage Claude Desktop updates](https://claude.com/docs/third-party/claude-desktop/updates)
- [Claude 下载页](https://claude.ai/download)
