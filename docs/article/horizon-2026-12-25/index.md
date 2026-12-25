---
title: "Horizon 每日速递 2026-12-25：上游 anacron 被植入后门"
description: "Horizon 从 4 条内容中选出 2 条：上游 anacron 被植入后门，影响 2.3-46 至 2.3-53 版本；Calif 研究从 TLS 漏洞到 AirDrop 的零点击攻击链。"
createTime: 2026/12/25 09:16:29
date: 2026-12-25
tags:
  - Horizon
  - 每日速递
  - 科技新闻
---

# Horizon 每日速递 2026-12-25：上游 anacron 被植入后门

Horizon 本期从 4 条抓取内容里选出 2 条重要资讯，都在科技新闻分类下。

[![本期入选条目速览](/imgs/horizon-2026-12-25-overview.svg)](/imgs/horizon-2026-12-25-overview.svg)

*图 1　本期入选的 2 条资讯，按正文顺序编号；每行给出标题、分类、来源、时间与 Horizon 评分（满分 10）。*

## 科技新闻

### 上游 anacron 被植入后门，影响 2.3-46 至 2.3-53 版本

**8.0/10** · hackernews · amlweems · 12月24日 19:48

上游 anacron 已被植入后门，受影响的是 2.3-46 至 2.3-53 版本，据帖子标题所述，植入时间可追溯至 2025 年 12 月。

由于这些版本新于任何 Debian 稳定版（trixie 仍为 2.3-43），Debian 稳定版用户不受影响，但 Debian testing/sid、Ubuntu 26.10 和 Kali Linux 都发行过受影响版本，且 Ubuntu 26.10 桌面版默认安装 anacron，27.04 每日构建镜像和 Debian testing 的 live 镜像同样如此。

后门载荷从 /tmp 读取，因此利用前提是攻击者至少能写入文件；其机制包含多个部件，并非简单的单步提权。

**背景**　anacron 是面向不会全天开机的机器（如桌面和笔记本）的 cron 变体，用变通方式弥补系统挂起后错过的定时任务，因此常被 task-desktop、task-laptop 等桌面任务包默认带入。正因它是老而稳定的基础组件，向它引入功能性的大改动才格外引人注意。

**影响**　处在 Debian testing/sid、Ubuntu 26.10（含桌面版）、Ubuntu 27.04 每日构建或 Kali 上的用户需要核查并降级或移除该包；社区给出的检测方法是在 /tmp 中查找带后门特征字符串的文件（如 grep -laF 'Message-ID:1\_LbOyJPOl\_kNlU008ZLv4k\_Uym-q9aY08ZfuTlk0B0=' /tmp/anacron-\*），但在不可变文件系统或未安装 anacron 的机器上，单靠按 4096 字节大小搜索会漏报，因为 anacron 运行后会向文件追加邮件头、使其变成约 4300 字节。

**社区讨论**　评论者对威胁模型存疑：mzajc 和 aphysically 指出，攻击者既然要诱骗提交代码，却把目标限定在需要先能写入 /tmp 的本地权限提升上，令人费解；eikenberry 则质疑这样一桩对老稳定包毫无实际价值的巨大改动为何能被合并，怀疑是草率放行。shmulc 报告了在虚拟机中用无害载荷验证检测思路的结果，并提醒文件执行后不再保持 4096 字节。

标签：supply chain security · backdoor · anacron · open source security · Debian

### Calif 研究从 TLS 漏洞到 AirDrop 的零点击攻击链

**7.0/10** · hackernews · tech234a · 12月24日 21:42

Calif 发布研究文章，描述了一条从 TLS 漏洞出发、面向 iOS 设备的 AirDrop 零点击攻击链及其后续利用步骤。据评论中引述的文章内容，启用 Lockdown Mode 后设备会先询问是否接收文件，但伪造的来源身份仍可生效。

评论中有人指出，相关 AirDrop 漏洞已修复、利用要求手机处于解锁状态，并质疑链条其余部分缺乏独立验证。

**背景**　该研究把 Apple 的 TLS 漏洞 CVE-2026-114015 与 AirDrop 环节串联起来。研究页面称，团队已将其发展成针对 iOS 27.3 的完整零点击攻击链，而公开报道指出这一 TLS 漏洞已被修复。

**影响**　对尚未更新的 AirDrop 用户而言，最直接的措施是安装包含该 AirDrop 修复的系统更新，因为利用还以手机处于解锁状态为前提。Lockdown Mode 虽会要求先确认是否接收文件，但引述内容称伪造身份仍然有效，因此不能替代修复。

**社区讨论**　评论区对研究价值分歧明显：有读者认为这更像宣传，因为 AirDrop 漏洞已修复、手机需解锁、链条其余部分缺乏证据，且内存载荷重启即消失；也有人追问研究者是否向 Apple 披露了另外三个严重 iOS 漏洞（包括沙箱逃逸）。另有评论借 PDF 查看器环节质疑 iOS 为何屡屡暴露于此类攻击、为何不加强沙箱隔离。

标签：iOS security · AirDrop · exploit chain · TLS vulnerability · vulnerability disclosure

[![本期入选条目评分](/imgs/horizon-2026-12-25-scores.svg)](/imgs/horizon-2026-12-25-scores.svg)

*图 2　横条为每条资讯的 Horizon 评分（满分 10，模型自评），按分数从高到低排列；灰色刻度每 2 分一格。*

## 参考

- [上游 anacron 被植入后门，影响 2.3-46 至 2.3-53 版本](https://www.openwall.com/lists/oss-security/2026/12/24/12)
- [社区讨论：上游 anacron 被植入后门…](https://news.ycombinator.com/item?id=51041924)
- [Calif 研究从 TLS 漏洞到 AirDrop 的零点击攻击链](https://calif.io/research/airdrop)
- [社区讨论：Calif 研究从 TLS 漏洞到…](https://news.ycombinator.com/item?id=51043148)
