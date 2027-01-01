---
title: "VoiceDive 约一块五一小时复刻 SkyDive，代价是三个前提"
description: "12 月 31 日上线的 VoiceDive 用 2 MB 纯 Swift 实现语音操控 Mac，按作者单次自测折算约 ¥1.5/小时。它要求 Apple 芯片与 macOS 26+、禁止商用，非本地指令会把窗口内容发往 OpenRouter。"
createTime: 2027/01/01 18:40:00
date: 2027-01-01
tags:
  - VoiceDive
  - SkyDive
  - macOS
  - 桌面 Agent
  - 开源协议
---

# VoiceDive 约一块五一小时复刻 SkyDive，代价是三个前提

VoiceDive 是 2026 年 12 月 31 日上线的 macOS 语音操控工具，作者 KinGao294。安装包 2 MB 出头，纯 Swift 6.2 写成，零第三方依赖。按住 Q 点一下空格，之后靠说话打开应用、翻网页、写邮件、调度 AI Agent。它自称「开源版 SkyDive」，按作者一次 17 分钟的自测折算，连续使用**约 ¥1.5/小时**。

这句话里有三个前提，README 都写了，转发文章大多只留了价格。

## 官方 SkyDive 留下了什么空档

OpenAI 在 2026 年 12 月 14 日推出 Skydive，把它做进 ChatGPT 桌面应用：说一句话或打一行字，它看屏幕、点按钮、跨应用操作，还能在屏幕上叠加文字和标注。底层使用 GPT‑6.1 Terra，改为实时视频流与音频流，替代旧版反复截屏、发送、再截屏的循环。12 月 18 日的公告更新里，Windows 版 ChatGPT 桌面应用也开放了 SkyDive，同样是分批推送。

官方自测分两套口径。动作响应时延在 Default 档比同模型的旧版电脑操作快 17 倍、Fastest 档快 26 倍；OSWorld 2.1 的每个任务从约 11 分钟压到 2 分钟，准确率则与旧版相近。发布页没有给出成功率百分比。

门槛写在帮助中心里。SkyDive 不单独收费，含在 Pro 100、200、500 与 Business Premium 席位中，与 ChatGPT Work、Codex 共用额度：Pro 100 全部用来跑它约 5 小时/周，后台监听也计时；Fastest 只对 Pro 500 开放，全用最快档约 2.7 小时/周。个人 Pro 在 EEA、英国、瑞士暂不可用，Business Premium 全球可用。Plus 与 Business Standard 有一项假期促销，每周最多 60 分钟 Default 速度，2027 年 1 月 2 日 10:00 PT 截止，到期即使还有剩余分钟数也会失去访问权。

这些限制在发布当天就催生了一批复刻项目。有人用 Skydive 逆向 Skydive，30 分钟做出 Freefall；另一位开发者 90 分钟做出三端的 Opensky。VoiceDive 上线时已经不是第一批，1 月 1 日抓取的仓库约 318 星，同期 Freefall 的媒体报道量级在 1.8 万星以上，Opensky 约 1 万星。

[![横轴看平台覆盖，纵轴看协议是否允许商用；按蓝色框找到 VoiceDive 所在象限，再对照同一排的其他项目。](/imgs/vd-fig2-landscape.png)](/imgs/vd-fig2-landscape.png)

VoiceDive 把力气花在官方没覆盖的体验上：自备 OpenRouter 密钥按量付费、本机语音回话、蓝色光圈标出当前受控窗口、本地 Markdown 记忆，以及微信和飞书通道。

## 和官方 SkyDive 逐项对照

[![左列是官方入口的四道条件，右列蓝色是 VoiceDive 拆掉的两道，灰色是它自己新增的两道。](/imgs/vd-fig3-compare.png)](/imgs/vd-fig3-compare.png)

作者 README 里也有一张对比表，把自家优势列满、官方短板列满。按双方一手资料重排之后，可比项会清楚一些：

| 维度 | OpenAI SkyDive | VoiceDive |
| --- | --- | --- |
| 费用 | Pro 100 起 $100/月，全给 SkyDive 约 5 小时/周；Plus 限时 60 分钟/周，1 月 2 日截止 | 无月费、无周时长上限，自备 OpenRouter 密钥按量付费 |
| 平台 | macOS 26+、Windows 10 2004+ 分批开放；个人 Pro 不含 EEA、英国、瑞士 | 仅 Apple 芯片 macOS 26+；无地区限制 |
| 中文 | 发布页与帮助中心未列出微信、飞书专门通道 | 微信发消息与本地抢红包、飞书日程、拼音同音纠错；微信风控风险自担 |
| 交互 | 实时视频流与音频流，屏幕叠加文字、标注；官方称音视频不留存、不用于训练 | 开口回话、可改人设、蓝色光圈、本地 Markdown 记忆；非本地指令会带上窗口文字与整份记忆 |
| 验证 | 官方自测响应快 17× / 26×，OSWorld 2.1 约 2 分钟/任务，准确率与旧版相近 | 作者自评约为官方六成；不支持右键与拖拽，无第三方复现 |
| 许可 | 闭源，随 ChatGPT 订阅提供 | PolyForm Noncommercial 1.0.0，禁商用；未过苹果公证 |

VoiceDive 的价值落在三处具体差异上。它拆掉了 $100/月起的大额会员墙与每周时长计算，一张 OpenRouter 密钥就能开始，本机固定动作不花模型钱。它补上了官方公开资料里没有列出的中文日常通道，从微信、飞书到「欧卡 = Orca」这类拼音同音纠错，以及开口应声和本地记忆文档。源码可看可改，快脑慢脑能换，密码管理器与授权弹窗在 `Gate.swift` 里写成硬禁区。

代价同样明确。官方交付的是实时视频流、屏幕标注、更快的执行速度，加上「音视频不留存、不用于训练」的数据口径；VoiceDive 把窗口文字、聊天内容、必要时截图和整份记忆文档交给第三方 OpenRouter，作者自评综合聪明度约为官方六成，README 还列了右键与拖拽缺失、无障碍树薄弱的应用偶尔点偏、英文覆盖不足。它把 SkyDive 的入口拉低到个人可及的范围，能力上仍按作者自评的六成算。

「开源」这个词要先说准。项目采用 PolyForm Noncommercial 1.0.0，个人学习研究免费，允许查看、修改、分享源码，**禁止商用**。按开源促进会的定义，它不属于开源软件。RepoAlerts 的自动检查给出「No licence」警告，是扫描器没识别出这份协议；实际条款在仓库的 LICENSE 里，商业用途确实被挡住。

## 一小时一块五，钱省在哪一段

[![灰色的三条路径留在 Mac 本机，蓝色路径才经 OpenRouter 计费；读底部两行可核对 Gate.swift 的禁区与上传范围。](/imgs/vd-fig1-routing.png)](/imgs/vd-fig1-routing.png)

成本拆成三层。滚动、切窗口、深色模式、抢红包、改应声词、记词条、把原话递给 26 款 AI Agent，这些固定动作在本机完成，模型花费为零。需要判断屏幕内容时，才调用快脑 `perplexity/guardian-1-decider`。长文写作、看图问答与多步规划交给慢脑 `qwen/qwen3.8-flash`。两者都经 OpenRouter 按量计费，可以在终端用 `defaults write` 换模型。

作者给出的实测是一刻不停用 17 分钟，约 100 句话、近 600 次模型调用、148 万 token，实花 $0.057（2026 年 12 月价格）。按这个强度外推满一小时约 ¥1.5，另有连续 6 天高强度开发测试总账单 $0.48。三项数字都是作者本人的单次口径，没有第三方复现，实际金额随模型和任务变化，以 OpenRouter 账单为准。

便宜的另一面在数据去向。README 写明，非本地指令会发出识别出的文字、最近几轮对话、当前窗口的按钮与文字，需要视觉定位时附窗口截图，以及整份记忆文档。窗口文字里包含聊天内容。记忆文档以明文存在本机，作者提醒不要往里写密码。

本地安全闸门 `Gate.swift` 把几条规则硬编码进去，模型无法绕过。1Password、Bitwarden、Apple 密码、钥匙串访问等密码管理器与系统授权弹窗，一律不读、不传、不操作。发送、删除、付款、退出登录、终端换行执行等高风险动作，仅在用户亲口明说时放行。说「停」、连按两下 Esc，或直接动一下鼠标键盘，都会立刻停手。

## 同一组数字，在一天里长出了不同说法

挑出这些落差，是为了给数字定口径。

| 说法 | 出现位置 | 与仓库原件的关系 |
| --- | --- | --- |
| 自评做到官方「七成」 | 公众号长文、早期 README 快照 | 当前 README 与作者 12 月 31 日发布原帖均写「六成」 |
| 每小时「几毛钱」「不到一元」 | 作者原帖、GitHub 简介 | 与「约 ¥1.5/小时」同源于 17 分钟 $0.057 的折算，汇率与取整不同 |
| 「No licence」 | RepoAlerts 自动扫描 | 仓库实际提供 PolyForm Noncommercial 1.0.0，禁商用属实 |
| 「稳定操控微信」 | 多处转述 | 作者自测口径，无独立验证；README 同时提示微信风控，勿用主号测试 |

一个上线不到两天的项目，README 会改，折算口径会变，聚合站和公众号抓到的是某一刻的快照。读这类项目，价格、能力自评、兼容性都要回到仓库当天的 README 与作者原帖核对，并把「作者自测」四个字留住。

## 装之前先核对这几项

- 机器要求 Apple 芯片与 macOS 26 或更高，还要允许麦克风、录屏与系统录音、辅助功能三项权限。
- 应用带作者开发者签名，尚未通过苹果公证。下载 `VoiceDive.zip` 解压后拖入「应用程序」，首次打开要去「系统设置 › 隐私与安全性」点「仍要打开」。
- skillsdepository 在 2026 年 12 月 31 日的扫描给出 C68/100，中风险项正是 README 里那条 `curl ... | sh` 安装命令：远程脚本没有固定版本，也没有校验和。更稳妥的做法是先下载脚本读完再执行，或用下面的源码编译方式（需 Xcode 26）。
- 微信自动化已被作者明确标注会触发风控，有 Mac 用户反馈被强制退出登录，不要拿重要主号测试。

```sh
# 先克隆源码，读一遍 scripts/install.sh 再决定是否执行
git clone https://github.com/KinGao294/voicedive.git
cd voicedive
scripts/bundle.sh
open build/VoiceDive.app
```

README 建议初次体验先在无关紧要的窗口里试手。它会真实地移动鼠标、打字和点击按钮。

## 什么情况下换别的

Intel Mac、Windows 和 Linux 直接与 VoiceDive 无缘。要在团队或产品里用，PolyForm Noncommercial 也走不通。这两种情况下，同一波平替里有更宽松的选择：Opensky 用 MIT 协议、支持三端；Valen-Team/open-skydive 用 Apache-2.0、支持三端，带本地语音识别与点击审批；ThinkFlowLab/openSkydive 同样是 Apache-2.0，可接 Ollama、LM Studio 与 MCP。想把语音接进 Claude Code、Codex 的确认流程，iCode Dive 把带视觉上下文的 Prompt 展示给你确认后再交接，路径更贴近编码场景。

VoiceDive 站住的位置因此很具体：Apple 芯片 Mac 上想要 2 MB 原生体积、微信与飞书操作、开口回话和本地记忆的个人用户。它把官方会员墙拆掉了，代价是单平台、禁止商用，以及全部数字目前都只有作者一个人的实测。

## 参考

一手资料：

- [KinGao294/voicedive 仓库与 README](https://github.com/KinGao294/voicedive)
- Kin@KinGao476942 的 VoiceDive 开源发布帖（2026-12-31）
- [OpenAI：Meet Skydive](https://openai.com/index/meet-skydive/)、[帮助中心：Using Skydive on Mac and Windows](https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac)、[开发者文档：Skydive](https://developers.openai.com/codex/features/skydive)
- [Freefall](https://github.com/WalidBou07/freefall)、[Opensky](https://github.com/saadkamal/opensky)、[Valen-Team/open-skydive](https://github.com/Valen-Team/open-skydive)、[ThinkFlowLab/openSkydive](https://github.com/ThinkFlowLab/openSkydive)、[iCode Dive](https://github.com/icodehq/icode-dive)

报道与追踪：

- [RepoAlerts：KinGao294/voicedive](https://repoalerts.com/repo/KinGao294/voicedive)、[skillsdepository 安全扫描](https://skillsdepository.com/repos/gh-kingao294-voicedive)
- [华尔街见闻：OpenAI 推出 Skydive](https://wallstreetcn.com/life-and-art/articles/cn/3788088)、[腾讯云：AI 一月焦点](https://cloud.tencent.com/developer/article/2827367)
- [《Skydive 刚发布就被逆向》](https://www.163264.com/27205)、[stringers.io：Opensky 复盘](https://stringers.io/en/github/gh_saadkamal__opensky.html)、[stringers.io：localdive 复盘](https://stringers.io/github/gh_EschatiaLabs__localdive.html)
- [博客园：Computer Use 调研](https://www.cnblogs.com/itech/p/24137737)、[今日 AI 风向标：Leaf Yeah! 源码拆解整理](https://aifxb.net/creators/leaf_sanren)
