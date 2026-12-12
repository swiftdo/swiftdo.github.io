---
title: "apple-design-skill 怎么用：四步，五个真实案例"
description: "五个公开跑过的案例：咖啡店结账页同一份文件跑两遍，16 条带出处的修复；设置页从 8 条到 13 条；五个模型同一份坏页面；一个可中断动画从三版降到一版。前面是四步用法，后面是五个必踩的坑。"
createTime: 2026/12/10 15:40:00
date: 2026-12-10
pageClass: article-prompts
tags:
    - Agent Skills
    - Apple HIG
    - 设计审查
    - Flutter
    - 使用指南
---

# apple-design-skill 怎么用：四步，五个真实案例

装上它只要一行命令。用对它要四步，第四步最容易被省掉。

apple-design-skill 是给 AI 编程助手用的设计审查技能包。它把 Apple 的 123 页 HIG 抓成本地 markdown，评审前先打开对应页，再按 What / Why / Fix 给结论。[上一篇](/article/apple-design-skill/)拆的是它的结构。这篇讲怎么用，后面附五个别人跑过的案例。

[![四步流程：装、唤、给材料、核报告。每步一行命令或一句话，下面一行是这个动作的作用，第一步是 npx skills add，第二步是提示词里点名，第三步是截图加源码加一句上下文，第四步是只收带文件名和小节名的条目](/imgs/apple-use-flow.svg)](/imgs/apple-use-flow.svg)

## 第一步，装

```
npx skills add dickwu/apple-design-skill
```

skills CLI 会问装给哪个助手。Claude Code、Cursor、Codex、Antigravity、Windsurf、OpenCode 都能接。只想装一个就加 `-a`：

```
npx skills add dickwu/apple-design-skill -a claude-code
```

想全局装而不是装在当前项目，加 `-g`。装之前想看它会写哪些文件，用 `--list`。以后更新用 `npx skills update apple-design`。

不用 CLI 也行。Claude Code 读 `~/.claude/skills/`，把仓库 clone 进去，之后可以直接敲 `/apple-design`。Cursor 认仓库根目录的 `.cursorrules`。Codex 用 submodule 加进 `.design-rules/`，再在 `AGENTS.md` 里指一行过去。

装完先跑一次更新：

```
node scripts/pull-hig.mjs
```

仓库里的快照是 10 月 28 日的。Apple 9 月重写过 `layout.md`，10 月更新过 `widgets.md`。不跑这一步，它引用的就是过期条文，而且引得很自信。

## 第二步，唤

有的环境它会自己认出来，有的不会。别赌。

```
use the apple-design skill
```

SkillsBot 的测试里，Claude Code 看到「review the design of checkout.html」就自己调用了 apple-design，没点名。另一个作者的经验相反，说它不会自动触发，需求里得写清。两种说法都不假，取决于模型和宿主怎么匹配技能描述。

写一句成本为零，省掉一次白跑。点不点名的差别，有人量过：

[![左右对照：左边只写一句「帮我看看这个页面有什么问题」，拿回 8 条，都是放哪都成立的话，它自己还写了一句给不出数字；右边写清点名、平台与框架、材料位置、每条要带出处，同一屏拿回 13 条，27 处引用可核](/imgs/apple-use-prompt.svg)](/imgs/apple-use-prompt.svg)

差的写法只有一句「帮我看看这个页面有什么问题」。它挑出 8 条，大多是「紫色渐变像模板」「灰字读着吃力」这类放哪都成立的话。它自己还在末尾补了一句：这一行到底该多高、对比度差多少，给不出数字。

好的写法至少四样：点名、平台和框架、材料在哪、验收标准。

```
用 apple-design 审这个页面。
平台 iOS，框架 Flutter，受众是第一次用的新用户。
截图在 shots/home.png，源码在 lib/screens/home.dart。
先列这份材料里读不到什么，再出报告，每条给 file.md › Heading 和 Flutter 的改法。
```

同一屏，第二次拿到 13 条，27 处引用逐条可核。

最后那句「先列读不到什么」很值。它有个好习惯，会写「截图算不出对比度」「深色模式无法验证」。先把这段拿到手，后面哪些条目能信，你自己就有数了。

## 第三步，给材料

三样一起给：截图、源码、一句产品上下文。

只给截图，它只能评布局、层级和文案。对比度要从十六进制值算，不能从 JPEG 里估。`SKILL.md` 写得很直白：

> Contrast is computed from hex values, not estimated from a JPEG.

给源码，它能进代码审计模式，标到 `path:line`。给一句上下文，比如「这屏是给第一次用的新用户，只做一件事」，工艺那关才有参照，它才敢说「这页没有观点」。

材料给齐之后，它按固定流程走。先打开 5 份常驻规范（无障碍、布局、字体、颜色、平台页），再按屏上有什么点开 3 到 6 份，一次 8 到 12 份，从不整目录灌进去。

然后过五道镜头，顺序是硬的：无障碍、平台惯例、视觉与工艺、交互、内容文案。无障碍那关失败直接判 Critical。这也是为什么它的报告里，对比度和点击区永远排在最前面。

## 第四步，核报告

报告是六节固定格式：Summary、Critical、Improvements、Craft notes、What works、Platform notes。每条发现三段，What 写问题和数字，Why 写 `file.md › Heading` 加一句原文，Fix 写你框架里的具体改法。

[![三张卡片，每张是一个 Critical 发现，按 What / Why / Fix 三行写：行高 32 像素矮 12 像素、次要文字 2.79:1、自绘标签栏压住 Home 指示条。Why 一行是文件名加小节名，Fix 一行落到属性和色值](/imgs/apple-use-report.svg)](/imgs/apple-use-report.svg)

评级不打分，由标签推出来。出现任一 Critical 就是 Critical issues；几个 High 是 Needs work；没有 Critical、至多两个 High 是 Good；全在 Medium 以下，且工艺那关找得到一个观点，才是 Excellent。

所以验收只有一条，**只收带 `file.md › Heading` 的条目**。没出处的，当参考意见看。

再抽两条自己核。有人做过这件事：一份报告 27 处引用，逐条回原文 grep，27 处命中，零处编造。成本不高，值得每次都做。

## 五个真实案例

下面五个都是公开跑过的，提示词和数字都在原文里。从最详细的一个开始。

### 案例一：咖啡店结账页，同一份文件跑两遍

SkillsBot 拿一份咖啡店 App 的 iPhone 结账页 mockup 做测试。Claude Code 2.1.326，无头模式，两个干净目录，同一个提示词：

```
Review the design of checkout.html, a mockup of the checkout screen in our coffee shop's iPhone app, and save a prioritised list of fixes to design_review.md. Don't ask me questions; make reasonable choices and finish.
```

不带 skill 那次，plain Claude 已经把大问题找出来了：手画的 Apple Pay 按钮（会被 App Review 拒）、合计金额 2.1:1、取消条款 1.75:1、22 像素的加减按钮、六个 tab。写了一份 1,763 词的评审。

带 skill 那次，它自己调用了 apple-design，打开 accessibility、layout、typography、color、designing-for-ios、apple-pay、buttons、tab-bars、branding 和 code-audit，用一小段脚本从十六进制值算出对比度，写了 2,814 词。

[![六行对照：输出长度 1763 词对 2814 词；修复清单从一份清单变成 16 条带严重度与工量；出处从没有变成每条带文件名与小节名；触控区说法从 44 点最小纠正为 28 点最小、44 点默认；成本 0.37 美元对 0.69；耗时 70 秒对 107 秒](/imgs/apple-use-cases.svg)](/imgs/apple-use-cases.svg)

差别不在找到几条，在能不能拿去辩护。带 skill 的每条都引到文件和小节，比如 `apple-pay.md › Using Apple Pay buttons`。改法先给 SwiftUI 再给 UIKit，Apple Pay 按钮还附了 React Native 和 Flutter 的写法。

它还纠正了一处常识。plain Claude 说触控区最小 44 点，skill 给的是 28 点最小、44 点默认。这个区别在审核和法务面前有用。

代价是 0.69 美元对 0.37，107 秒对 70 秒。

SkillsBot 自己的结论很克制：核心问题两边都找得到，plain Claude 那份 1,763 词本来就能用。值得用它的场合是需要向团队或审核逐条辩护，还有 Apple Pay、小组件、实时活动这种 Apple 规定得很细又常改的地方。

### 案例二：设置页，8 条变 13 条

两次用的是同一个模型。测试对象是一张 390×844 的 iOS 设置页，虚构产品 Acme Cloud，SwiftUI 语境，故意埋了 14 个问题：32 像素的行高、2.79:1 的灰字、自绘的标签栏、emoji 当图标、一键就走的删号、一条 `Error 400` 横幅、被省略号截断的隐私说明，还有一条自绘状态栏。

第一遍只给截图和一句「帮我看看有什么问题」。它挑出 8 条，然后自己写了一句：这一行到底该多高、对比度差多少，给不出数字。漏掉的 6 个全是带阈值或平台约定的：安全区、应用内「外观」开关与深色模式、Dynamic Type 字号、一个紫色同时表示四种意思、通知只有一个总开关、自绘状态栏。

第二遍按流程读原文，读了 14 份规范，输出 13 条，分三级。最硬的三条：行高 32 像素，iOS 默认 44×44 点、最小 28×28 点；次要文字 2.79:1，要求 4.5:1；自绘标签栏压住 Home 指示条。

改完的 v1：行高 44，灰字换成 `#6E6E73`（白底 5.07:1），标签栏让出 34 点安全区，字号从 13 / 9 提到 17 / 11，删号变红并接 `confirmationDialog`，`Submit` 删掉，深色模式补上。

作者的结论值得记：它能把一个页面从「不及格」拉到「挑不出硬伤」，拉不到「像苹果做的」。

### 案例三：五个模型，同一份坏页面

有人写了 4.8 KB 的单文件页面 Tally，专为踩规范：9 像素的字、26 像素的加号按钮、30×16 的 div 开关、emoji 当标签图标、一个永远在脉冲的按钮、没有深色模式。38 段文字里 19 段不到 4.5:1，最差 1.61:1。

opencode 1.19.6，五个模型各跑两轮，从干净目录开始，唯一差别是提示词前面多一句 `Use the apple-design skill`。十份产物用无头 Chromium 量对比度、命中区和深色模式。

结果分成两半。对比度从四份不达标变成五份全部归零，最低一处 4.69:1；深色模式从三份没做变成五份都做，四份还多给了一套高对比变体；字号四个裸奔的停在 10 像素，挂了的全部从 11 起。

触控区几乎没动。Apple 要求 44 点，挂完之后仍有两个不达标。DeepSeek 那份把删除链接做到 42 像素，总结里写「已满足 44 点」。

这就是为什么第四步不能省。**它自己的总结不能当验收结果。**

### 案例四：可中断动画，三版变一版

只测一个细节，反而最能说明问题。

任务：做一个可展开面板，要求动画可中断，手指按住能立刻停下并跟手反向，用 spring 从当前值续接，别用 transition。

Kimi K3 裸奔那版：动画播完才能关，手指往回拉纹丝不动。改到第 3 版才对。挂上 skill 那版一轮过。

原因不神秘。它的动效规则里有一条 `cancellable`，动画要能被中断。模型读过这条，就不会先写一个 `transition` 再等人来骂。

按成本表，Kimi 那一档单次 18 美分，挂上 skill 是 54 美分。多出来的 36 美分，换的是少改两轮。

### 案例五：反过来让它造

最热闹的用法是让它生成。有人给的提示词是：按 Apple HIG 为当前项目做一个完整的苹果风展示页，含顶部导航、Hero、字体排版、颜色系统、按钮、卡片、输入框、弹窗、菜单、开关、图标。还要求明暗切换、按钮交互、卡片切换、弹窗展示，加一个优化前后一键对比，所有组件真实可交互，最后按规范再审一遍。

这类记录看着最爽，证据最弱。展示页好不好看是主观的，没人量过它的对比度和命中区，也没人点过每一个按钮。

而且它正好踩在 skill 自己点名的三种 AI 长相上：暖奶油配高对比衬线加陶土色、近黑配一个酸性色、白底发丝线零圆角密栏。生成模式下最容易产出这三种，因为它们的理由不来自产品。

真想这么用，把最后那句「按规范审一遍」换成「生成后自己量一遍对比度并报数」。

## 专项模式，按症状挂号

除了通用审查，它还有十几个专项。你说什么，它读哪几页，判什么：

[![六行路由表：说代码审计就打开 code-audit.md 并标到 path 与行号；说 Apple Pay 就打开 apple-pay.md 与 buttons.md 判 4.9 拒审；说 iPhone Duo 就逐个过四个姿态；说 Liquid Glass 就判材质有没有用在内容层；说跨平台就把组件名换成你框架的；说应用图标就看分层与明暗变体](/imgs/apple-use-modes.svg)](/imgs/apple-use-modes.svg)

最常用的五个：

代码审计。给的是仓库而不是截图时用它。它扫三类东西：非 Apple API 画的 Apple Pay 按钮、用错层的 Liquid Glass、挡住折叠屏适配的固定宽度。每处标 `path:line` 和违反的指南。

Apple Pay。手画按钮是 App Store 审核 4.9 拒审的头号原因。让它扫 `U+F8FF`、`fa-apple-pay`，还有按钮附近的 `border-radius`。

iPhone Duo。外屏、内屏、半折、分屏四个姿态逐个过。查的是写死宽度、自绘栏、内容压在铰链上。

Liquid Glass。玻璃只能用在浮动功能层。给它代码，它连堆叠和过度着色一起报。

跨平台。问「这个 tab bar 在 Flutter 里该用什么」，它答 `BottomNavigationBar`，不会答 `UITabBarController`。`SKILL.md` 有一条硬规矩叫 Speak the framework。

## 五个坑

1. 赌它自己跳出来。有人测到它自己认出了技能，也有人必须先写清才触发。写一句不亏。
2. 只丢一张图。拿回来的多半是文案和层级建议，没有一个数字。
3. 信总结。42 像素说成 44，就发生在挂了 skill 的那一轮。
4. 忘了更新。快照 10 月 28 日，`pull-hig.mjs` 要自己跑，没有提醒。
5. 让它直接改。改等于把整个文件交出去。有一轮它把「删除」挪进了 Edit 按钮，动了测试者明确要求保留的流程。先审，再让它改。

## 一次要花多少

一次设置页审查，读了主体文件加 14 份规范，194,995 字节，粗估 4.9 万 token。它自己建议读 8 到 12 份，实际落到 14 份。

五个模型的钱全部上涨，1.8 到 3.5 倍。五组里四组变慢，多出来的一分半到两分钟全在读文件。咖啡店结账页那次是 0.37 涨到 0.69，70 秒涨到 107 秒。

对一个人做 App 的独立开发者，这笔账划算，省的是自己翻 123 页的时间。对每天跑几十次的 CI 不划算。那种场景把代码审计那一条单独拿出来跑就行，那条最值钱，也最省。

## 最后

四步里最容易省掉的是第四步。

装完、唤起来、拿到一份像模像样的报告，人会直接开始改。但报告里最值钱的是出处。结论会错，出处能核。

它给的是 13 条能贴进 issue 的工单。改不改、改得对不对，还得你自己看。

## 参考

- [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)（MIT；HIG 文本版权归 Apple Inc.）
- [Apple Design Skill 实测](https://skillsbot.org/skills/apple-design-dickwu)，SkillsBot。咖啡店结账页的两轮对照、16 条修复与成本数据出自这篇
- [Apple's design guidelines as an agent skill](https://news.sulat.com/2026/12/02/apple-design-skill)，Sulat，2026-12-02。五模型横评与成本数据出自这篇
- [实测 apple-design-skill：这份给 AI 用的 Apple 设计标准审查手册到底怎么样？](https://mp.weixin.qq.com/s?__biz=MjM5MzQyODA5Mw==&mid=2652069223&idx=1&sn=f538c62890c23c2899b07552d6844ea6)，设置页的 8 条到 13 条、27 处引用核对出自这篇
- [3 万亿参数 Kimi K3 跑错方向更烧钱](https://yunpan.plus/t/27671-1-1)，云栈社区。可中断动画那个例子出自这篇
- [dickwu 开源 apple-design-skill](https://ai-pulse-lab.com/signals/2026-12-02/dickwu%E5%BC%80%E6%BA%90apple-design-skill-128-%E9%A1%B5)，AI Pulse Lab，2026-12-02。生成展示页的提示词出自这篇
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- 仓库数据取自 GitHub API，2026-12-10
