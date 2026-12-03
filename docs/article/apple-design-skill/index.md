---
title: "有人把 Apple 的 124 页规范做成了审稿人，还会补一句「这长相我见过一万次」"
description: "5,147 星的 apple-design-skill 不是提示词合集：123 页 HIG 由脚本从 developer.apple.com 抓下来，外加三份手写参考。本文拆它的加载预算、五道镜头、报告与评级的推导方式、三种「AI 长相」清单、Apple Pay 与 iPhone Duo 的代码闸门，以及版权、许可证和「截图算不出对比度」这些该看清的事。"
createTime: 2026/12/03 22:30:00
date: 2026-12-03
tags:
    - Agent Skills
    - Apple HIG
    - 设计审查
    - Flutter
    - 开源
---

# 有人把 Apple 的 124 页规范做成了审稿人，还会补一句「这长相我见过一万次」

先给数字。截至 2026-12-03，[dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) 有 **5,147 Star、392 Fork、1 个未关闭的 issue**、25 个 watch。仓库 607 KB，2026 年 2 月 27 日建仓，最后一次 push 在 11 月 27 日。**7 位贡献者**：作者 Peilin Wu（GitHub 上的 farmerwu）23 次提交，第三位叫 `claude`，3 次；其余五人各 1 次。

进仓库第一眼看到的是 `references/hig/` 下 **124 个 markdown 文件**——Apple 人机界面指南的全文，标题、表格、注释、修改记录都在。这个数量是作者自己在 `SKILL.md` 里按分类表列的（Getting started 6 + Foundations 16 + Patterns 24 + Components 57 + Inputs 7 + Technologies 13），相加是 123，加上 1 篇手写的 Liquid Glass 正好 124。加上主体，整个 skill 只有 **12,478 字节的 `SKILL.md`、426 行**，没有一行可执行代码——除了一个抓取脚本。

如果你只想记一件事：**它把「模型应该记得 HIG」改成了「模型必须打开 HIG」。** 剩下所有设计都是这句话的推论。

## 为什么这件事在 2026 年才成立

HIG 不是一个静态文档。`SKILL.md` 里有一句很具体的提醒：Apple 在 2026 年 6 月改动了 15 个页面，9 月重写了 `layout.md`，10 月又更新了 `widgets.md` 和 `live-activities.md`。任何模型脑子里的 HIG，都停在它训练数据截止的那一版。而设计评审最怕的不是「不知道」，是**自信地引用一条三年前就改掉的规则**。

所以整个 skill 的第一条硬规矩是「读之前不许引」：

> **Read before you cite.** Open the file and quote the guideline. Do not review from memory.

第二条是「引用要精确到文件名和标题」，比如 `buttons.md › Style`。如果某一点没有任何文件覆盖，就写「这是我的判断」——不允许把判断包装成规范。配套的还有一句更狠的：**Never invent a guideline。**

这两条一摆出来，你就能看出它真正对抗的东西不是「设计师审美不行」，而是「语言模型编条文」。规范库是外挂的，判断才允许是模型的。

## 两层：能被覆盖的规范，和覆盖不了的判断

[![仓库的两层结构：上层是 SKILL.md 与三个 agent 入口文件，下层左边是脚本抓来的 124 篇 HIG，右边是三份手写参考，最底部是 pull-hig.mjs 的重新抓取与验收标准](/imgs/hig-arch.svg)](/imgs/hig-arch.svg)

图里那两条竖线是有意义的。左边 `references/hig/` 是**生成物**——脚本一跑，整篇覆盖，你手改的字会消失；右边三份是**手写物**，改一个字就是一次判断：

| 文件 | 它解决什么 | 为什么 Apple 不会给 |
|---|---|---|
| `cross-platform.md` | Apple 的词在 Flutter / RN / Tauri / Electron 里叫什么 | HIG 只写 SwiftUI / UIKit / AppKit |
| `code-audit.md` | 代码里 grep 什么、为什么算问题、该换成什么 | 规范写「不该这样」，不写「搜这段字符串」 |
| `heritage.md` | 1980–2014 的旧版原则，用来解释「这条为什么存在」 | Apple 已经把这些版本归档下线了 |

这个分层很值得学：**凡是能自动同步的，就别手写；凡是需要判断的，就别指望自动同步。** 大多数所谓「XX 知识库」项目死在把两者混在一个 markdown 里，最后既不同步也无法判断。

三个入口文件（`.cursorrules`、`GEMINI.md`、`AGENTS.md`）本身几乎没有内容，都只做一件事：把 agent 指到 `SKILL.md`。这也是 Agent Skill 这个格式最省事的地方——同一份正文，七个 agent 各有各的门。

## 一次审查是怎么跑的

[![一次审查的四步流程、8 到 12 份的加载预算、五道镜头与各自的严重度，以及报告六节和总评的推导规则](/imgs/hig-flow.svg)](/imgs/hig-flow.svg)

四步是：定语境 → 读参考 → 过五镜 → 出报告。中间那条「加载预算」是这个 skill 里最工程师的一条设计：**常驻 5 份（无障碍、布局、字体、颜色，加 iOS 或 macOS 平台页）+ 按屏上内容点开 3 到 6 份，一次审查 8 到 12 份，绝不整目录灌进去。**

理由不难想：124 篇全文塞进上下文，等于没读——模型会在长上下文里均匀地分配注意力，最后给出的建议又平又泛。所以它配了一张路由表，按「屏上出现了什么」查该读哪几页：

- 有标签栏、侧边栏、返回 → `tab-bars.md`、`sidebars.md`、`split-views.md`、`toolbars.md`
- 有表单、输入框、选择器 → `entering-data.md`、`text-fields.md`、`pickers.md`、`toggles.md`
- 有玻璃、模糊、半透明栏 → `liquid-glass.md`、`materials.md`
- 有 AI 功能 → `generative-ai.md`、`machine-learning.md`

五道镜头的**顺序是硬约束**，而且每一镜的严重度上限是写死的：无障碍（失败即 Critical）→ 平台惯例（通常 High）→ 视觉与工艺（High / Medium）→ 交互（通常 Medium）→ 内容文案（通常 Medium）。

这个顺序隐含一个态度：**一个对比度 2.3:1 的按钮，比一个「不够有设计感」的按钮严重得多。** 很多 AI 设计评审恰恰反过来——先夸排版，再用一句「可以再优化一下间距」收尾。

报告的六节里，最有信息量的是最后那条评级规则：总评不是打分，是标签的函数。

- 出现任一 Critical → **Critical issues**
- 出现数个 High → **Needs work**
- 无 Critical、至多两个 High → **Good**
- 全在 Medium 以下、且工艺那关找得到一个观点 → **Excellent**

反过来读就是一句警告：**一个挑不出毛病的界面，也可能拿不到 Excellent**——因为它没有观点。

## 真正值钱的不是 HIG，是那段没有出处的清单

HIG 全文是公开的，谁都能抓。这个仓库里真正稀有的，是 `SKILL.md` 工艺镜头里那段作者自己的话：当前生成式界面被三种长相统治。

[![三种生成式默认外观：暖奶油配高对比衬线与陶土按钮；近黑底配一个酸性色；白底发丝线零圆角密栏；下方一行更小的默认——大数字压小标签配渐变、给非序列内容标 01/02/03](/imgs/hig-three-looks.svg)](/imgs/hig-three-looks.svg)

原文点了三样：**warm cream with a high-contrast serif and a terracotta accent**；**near-black with one acid-green or vermilion accent**；**a broadsheet of hairline rules, zero radius, and dense columns**。然后是一句判断：一套配色、一组字体搭配、一种版式，如果它的理由不来自产品本身，那它就是默认值，不是选择。

还有两个更小的默认也被点名了：用「一个大数字压一个小标签，配一道渐变」做首屏；给本来没有先后关系的内容标 `01 / 02 / 03`。

这段话之所以有用，是因为它给了「太普通」一个可执行的定义。平时我们说「这设计很 AI」，说的是感觉；这里说的是三个具体的调色板和三种具体版式，AI 可以拿来自查——而且查的是它自己最容易犯的错。

配套还有一句我很喜欢的自我约束：

> **Don't flatten the personality.** Guidelines exist to make apps usable, not identical. If your fixes would leave the design indistinguishable from a template, you have gone too far.

规范是用来防难用的，不是用来把十个 App 做成一个 App。一个只会说「这不符合 HIG」的审稿人是没用的，因为 HIG 解决的是「像不像这个平台」，不是「像不像你自己」。

## 翻译，而不是照搬

对跨平台开发者来说，`cross-platform.md` 可能是最实用的一份。它做的事很朴素：把 Apple 的词汇换到你的框架里，但**原则一点不降级**。原文的说法是 *translate the vocabulary; never water down the principle*，落到工作规矩里就一句：

> **Speak the framework.** `BottomNavigationBar`, not `UITabBarController`, when the user writes Flutter.

这条看着小，其实是区分「懂设计的模型」和「背过 HIG 的模型」的分水岭。前者会说「你的 Flutter 应用应该用 tab bar 做顶层导航」；后者会说「把 `BottomNavigationBar` 的 `type` 设为 `fixed`，标签控制在 5 个以内，别用 `shifting`」——后者才是能直接改代码的建议。

同一个原则也用在支付上。`code-audit.md` 给了每个框架的「正解」：SwiftUI 用 `PayWithApplePayButton`，UIKit 用 `PKPaymentButton`，Web 用 Apple 官方 SDK 的组件或 `-webkit-appearance: -apple-pay-button`，Flutter 用 `pay` 包里的 `ApplePayButton`（通过 `UiKitView` 渲染原生 PassKit 按钮），React Native 用支付 SDK 的原生按钮（如 `@stripe/stripe-react-native` 的 `PlatformPayButton`），并且明确提醒**避开那些用 JavaScript 画按钮的封装**。

## 从「建议」到「闸门」：代码审计那三张表

大多数设计评审 skill 停在「说」。这个仓库往下走了一步：当你给的是代码而不是截图，它换一套流程——`code-audit.md` 直接给 grep 模式、给判定、给替换方案。

**第一类是 Apple Pay，判 Critical，因为会挡住发版。** App Store 审核指南 4.9 要求使用 Apple Pay 的应用按 Apple 的规范使用其品牌元素。常见的拒审原因是手画一个按钮：

- 代码里出现 Apple logo 字形 `U+F8FF`，旁边写着 "Pay"
- 图标库里拿 `fa-apple-pay`、`siApplepay` 这类第三方重绘
- 给标识加 `border-radius`、`filter`、`box-shadow`、`transform`、动画
- 还没选颜色或尺寸时就把 Apple Pay 按钮置灰或隐藏
- 按钮比其他支付方式小，或高度低于 100×30 pt

替换方案、尺寸规则、连 `.gitattributes` 里把 SVG 标成 binary 防止换行符改写都写了——因为 Apple 的要求是「除了高度之外不许做任何改动」，一个被 git 自动转换过行尾的文件就已经不是原件了。它还建议**给这条写个测试**：一旦有人重新画了按钮、或者官方按钮元素消失了，测试就红。

**第二类是 Liquid Glass 的误用**：把玻璃效果用在列表行、卡片、内容层；一个屏幕上叠好几层自定义玻璃而没有 `GlassEffectContainer`；在文字和纯色背景上用 `.clear` 变体；给工具栏底下刷一层不透明背景，等于把材质和滚动边缘效果一起干掉。

**第三类是 iPhone Duo 适配**，这也是全篇最「新」的部分。

[![iPhone Duo 的三种姿态：外屏竖持时控件在侧边、内屏展开后变分栏、半折时按钮要离开铰链；下方对比写死宽度与改用尺寸类的两种代码写法](/imgs/hig-duo.svg)](/imgs/hig-duo.svg)

Duo 是 Apple 第一台折叠形态的 iPhone，2026 年 10 月 23 日开卖，起售价 15,999 元。它的设计前提被 `designing-for-iphone-duo.md` 抄在了最前面：**如果你的 App 用的是标准系统组件、并且支持缩放，它会自动适配各种姿态，几乎不用改。** 所以审计要抓的，就是破坏这两个前提的代码：

- `.frame(width: 390)`、`screenWidth = 393`、`UIScreen.main.bounds`、拿 `MediaQuery.of(context).size` 判断设备类型
- 用 `userInterfaceIdiom == .phone` 决定单栏还是分栏——外屏和内屏是同一台手机的不同尺寸，该看的是 size class
- Flutter 的 `BottomNavigationBar`、RN 的底部 tab、固定定位的页脚：系统栏会移到侧边，自己画的不会
- 手动 `Spacer()` 撑开工具栏项，而不是用 `ToolbarItemGroup`
- 工具栏图标没有标题、溢出菜单自己实现、内容区不处理 `ReservedRegion`（会压在铰链或摄像头下面）

这一节的写法值得单独说一句：它不是「Duo 是什么」的介绍，是**一张能直接对着改的表**。左边是你在代码里能搜到的字符串，中间为什么算问题，右边换成什么，每条都挂着 HIG 的出处。这才是一个 skill 该有的密度。

## 一个容易忽略的工程细节

`scripts/pull-hig.mjs`，Node 18+，零依赖，约 170 次请求，爬 Apple 的章节索引，用 Apple 站点自己那份 JSON 渲染出 markdown，然后删掉 Apple 已下线的页面。`--cache` 存原始 JSON 便于重跑，`--no-prune` 保留爬不到的旧文件。

真正值得抄的是它的验收标准：

> Running the script twice produces identical output, so a clean `git status` after a second run is the test.

**连跑两次，`git status` 必须是干净的。** 这不是「能跑通」，这是「可复现」。抓取类脚本最常见的烂法就是每次跑都产生一堆无意义的 diff——时间戳、字段顺序、空白——最后没人敢再跑，文档开始腐烂。用幂等性当测试，成本几乎为零，效果是这份文档可以活很久。

## 该冷静的部分

**第一，版权是真的悬着。** 仓库 README 写得很坦白：`references/hig/` 里的规范文本属于 Apple，从公开的 HIG 页面复制而来，用于 AI 辅助的设计评审；**MIT 许可证不覆盖这部分文本**，项目与 Apple 无关联、未获背书。写得清楚是好事，但「说清楚了」不等于「获得授权」——Apple 的网站条款并没有明确允许把整站规范再分发成一个仓库。个人本地装来用风险和再分发是两件事，这个判断得自己下。

**第二，MIT 许可证迟到了九个月。** 建仓是 2026 年 2 月 27 日，加 `LICENSE` 是 11 月 27 日（提交信息就一句 `docs: add the MIT License`）。在那之前，严格说这个仓库是「保留所有权利」。5,147 个 star 里有多少是在没有许可证的时期点下的，没人统计过，但对于「我要不要把它放进公司项目」这种问题，时间线是相关的。

**第三，它看不见你的界面。** 这是这类工具最容易被误解的地方。`SKILL.md` 自己写得很诚实：对比度要从十六进制值算，不是从 JPEG 里估；截图只能支撑布局、层级和文案的评审；估出来的数要标记为「估算」。还有一句几乎可以当座右铭的：

> A limit is not a finding. （能力边界不是问题项。）

诚实是优点，但也意味着：**你甩一张截图问「好不好看」，拿到的多半是文案和层级建议，拿不到数字。** 想要「`#999` 在白底上只有 2.8:1，改成 `#595959` 是 7.0:1」这种结论，得给它代码或设计稿的色值。它擅长的场景是「有代码的仓库 + 有设计稿的页面」，不是「一张图」。

**第四，星数不等于使用量。** 392 个 fork 对 5,147 个 star，比例 7.6%；只有一个未关闭 issue，说明它还没经过大规模实战的捶打。对比一下：同赛道那些真被人天天用的工具，issue 区通常是热的。这个数字更像是「收藏了，回头装」——我自己也是先收藏的那一类。

**第五，它判「合不合规」，判不了「值不值得做」。** HIG 是 Apple 对自己平台一致性的整理，不是普适美学，更不是产品判断。一个完全符合 HIG 的 App 可以毫无存在理由；这个 skill 的工艺镜头能提醒你「缺一个观点」，但那个观点它给不了。

**第六，更新的责任在使用者身上。** 这个 skill 的价值完全建立在「引用的是当前版本」上。装完不更新，半年后它引用的就是过期条文——而且它引得很自信，比不引更糟。作者给的解法是 `node scripts/pull-hig.mjs`，但没有任何机制提醒你该跑了。这是个需要你自己挂个定时任务的事。

## 如果你只有一个周末

给独立开发者三个最划算的用法，按性价比排：

1. **提审前扫一遍 Apple Pay。** 4.9 是真会拒的，而手画按钮是最常见的踩法。让它 grep `U+F8FF`、`fa-apple-pay`、`apple_pay`、`border-radius` 附近的东西，比你自己翻营销指南快。
2. **给 Duo 适配做一次体检。** 搜固定宽度和 `UIScreen.main.bounds`，把「拿设备类型决定布局」的地方改成 size class。这件事现在做，比等用户拿折叠屏截图来骂你便宜得多。
3. **当它说「太通用」的时候，让它给方案。** 它的改进模式不是「加点阴影」，是先定一套 token（四到六个带角色的十六进制色、明暗两版、每个色对底色的对比度；一套字体角色；一张 ASCII 线框；一个签名元素；最多一个动效），然后**先自我批评一遍**：如果换一个产品我也会给出同样的方案，那它就是默认值，重来。

我最喜欢的是改进模式的第 6 步，收尾时问一句：**还能删掉哪一样？如果删不掉，就说这设计已经够精简。** 一个愿意承认「这里没得改」的评审者，比一个总能凑出二十条建议的评审者可信得多。

## 最后

回到开头那句话：它把「模型应该记得 HIG」改成了「模型必须打开 HIG」。

这件事没有多高的技术含量——抓 170 个页面、写 426 行规则、把「先读再引」写成第一条。但它解决的是这一整类工具的通病：**我们总在优化模型的「知道」，很少优化模型的「去查」。**

你项目里那份 `AGENTS.md` 其实做的是同一件事——把「你应该知道我们的分层不能破」变成「改之前先读 `docs/architecture.md`」。规范不在模型的权重里，在文件里，在它每次动手前必须打开的那一页里。这个仓库只是把这件事做到了 Apple 的 124 页上。

判断：**值得装，但别指望它替你做设计。** 它的位置是审稿人——拦得住「违反规范」和「长得像模板」，拦不住「这个功能本来就不该做」。而后者，才是真正决定一个 App 命运的那部分。

## 参考

- [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)（MIT；HIG 文本版权归 Apple Inc.）
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)——2026 年 6 月重新公布的八条原则：Purpose、Agency、Responsibility、Familiarity、Flexibility、Simplicity、Craft、Delight
- [为 iPhone Duo 进行设计（Tech Talk）](https://developer.apple.com/videos/play/tech-talks/111466/)
- [开发者为 iPhone Duo 带来卓越的 app 新体验（Apple Newsroom，2026-10）](https://www.apple.com.cn/newsroom/2026/10/developers-bring-incredible-new-app-experiences-to-iphone-duo/)
- 文中仓库数据取自 GitHub API，2026-12-03
