---
title: "anacron 后门与 AirDrop 攻击链：一条要查版本，一条只需更新"
description: "anacron 2.3-46 至 2.3-53 被植入后门，Debian 稳定版幸免，Debian testing/sid、Ubuntu 26.10 与 Kali 要查版本；AirDrop 零点击链依赖已修复的 TLS 漏洞，解锁仍是前提。"
createTime: 2026/12/25 09:16:29
date: 2026-12-25
tags:
  - 安全
  - 供应链
  - iOS
  - Debian
---

# anacron 后门与 AirDrop 攻击链：一条要查版本，一条只需更新

12 月 24 日深夜，两份安全材料前后脚出现：一份是 upstream anacron 被植入后门的 oss-security 帖子，另一份是 Calif 团队公开的 AirDrop 零点击攻击链研究。两件事没有共享同一个漏洞编号，放在一起读却指向同一条经验：先确认自己站在哪一侧，再决定要不要紧张。

## anacron：老组件被动了手脚，稳定版反而没事

anacron 是给不常全天开机的机器准备的 cron 变体。系统从睡眠里醒来、错过定时任务后，它负责把漏掉的那一次补上，所以 task-desktop、task-laptop 这类桌面任务包常把它默认装进系统。也正因为它是老而稳定的基础组件，上游版本里出现一桩功能大改，才显得特别扎眼。

这次受影响的是 upstream anacron 2.3-46 到 2.3-53。Debian 稳定版 trixie 停留在 2.3-43，**恰好不在范围内**；Debian testing/sid、Ubuntu 26.10（桌面版默认安装它）、Ubuntu 27.04 每日构建镜像和 Kali Linux 都发布过受影响版本。换句话说，追新的人要自查，求稳的人暂时安全。

[![几种发行版对 anacron 后门的受影响状态](/imgs/horizon-2026-12-25-fig1-anacron-scope.svg)](/imgs/horizon-2026-12-25-fig1-anacron-scope.svg)

*图 1　上半部分是自查结论：左边列出环境与版本，右边是是否需要动手；底部一行是 /tmp 自查的注意点。*

后门取载荷的路径落在 /tmp，利用前提是攻击者至少能往那里写文件；公布者描述它的机制由多个部件拼成，不是一次到位的简单提权。社区对威胁模型有分歧：有人质疑，既然要诱骗维护者合并代码，为什么把目标设成先得拿到本地写权限；也有人怀疑这样明显的大改为什么能进到一个老包里。疑问归疑问，处置建议很清楚：处在那几套测试版和滚动发行版上的用户，核查 anacron 版本，能降级就降级，不能降级就移除。

自查时别只信文件大小。社区给的思路是在 /tmp 下的 anacron-* 文件里搜一串特征 Message-ID，原文给了完整命令。要注意 anacron 跑过一次后会往文件里追加邮件头，体积从大约 4096 字节变成 4300 字节左右，只按大小找会漏报；文件系统不可变、机器压根没装 anacron 的情况，同样搜不到。

## AirDrop：链条完整，前提也不少

Calif 的研究文章把 Apple 已经修补的 TLS 漏洞 CVE-2026-114015 和 AirDrop 环节串成了一条链，并称在 iOS 27.3 上做出了完整零点击攻击。评论区和公开报道补充了几个关键前提：相关 AirDrop 漏洞已经修复，利用还要求手机处于解锁状态，内存里的载荷重启就会消失。

[![AirDrop 零点击链的三个环节与前提](/imgs/horizon-2026-12-25-fig2-airdrop-chain.svg)](/imgs/horizon-2026-12-25-fig2-airdrop-chain.svg)

*图 2　从上往下看三个环节，右侧标签标出每个环节的现状；底部灰条是两道限制条件，读的时候把它们和链条一起看。*

报告里最值得留意的是防线边界。开启 Lockdown Mode 后，设备会先问是否接收文件，但文章的叙述是伪造的来源身份仍然生效，所以这条防线不能替代系统更新。研究者还提到另外三个严重的 iOS 漏洞，包括沙箱逃逸，评论区在追问是否向 Apple 披露过；这一段目前只有研究方说法和评论追问，缺少独立复核。

对研究价值持保留意见的人也不少，理由是用到的环节已经被修复、利用需要解锁，剩下部分还没被第三方复跑。这种争论会持续一阵，但对普通用户，**能落地的动作只排得出一条**：把包含修复的系统更新装上。

## 把两件事放在一起看

一条盯的是开源供应链，一条盯的是终端投递链路。它们的共同点是边界条件比漏洞名更决定影响：anacron 的分水岭是发行版频道，AirDrop 的分水岭是系统补丁和解锁状态。

落到行动上，Debian 稳定版用户可以先观察；Debian testing/sid、Ubuntu 26.10、Ubuntu 27.04 每日构建与 Kali 用户查包并处理；iPhone 用户更新系统，Lockdown Mode 可以继续开，但别把它当成补丁的替代品。

前一个问题看公告，后一个问题看自己。两件事都答完，再决定要不要为它们腾出今天的时间。

## 参考

- [上游 anacron 被植入后门（oss-security，2026-12-24）](https://www.openwall.com/lists/oss-security/2026/12/24/12)
- [Hacker News 讨论（anacron 后门）](https://news.ycombinator.com/item?id=51041924)
- [AirDrop Me If You Can（Calif 研究）](https://calif.io/research/airdrop)
- [Hacker News 讨论（Calif 的 AirDrop 攻击链）](https://news.ycombinator.com/item?id=51043148)
