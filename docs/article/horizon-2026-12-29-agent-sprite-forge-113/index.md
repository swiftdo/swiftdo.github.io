---
title: "Agent Sprite Forge 1.1.3：修复帧序号等 8 处问题"
description: "整理 Agent Sprite Forge 官方 CHANGELOG 与 docs：12 月 28 日的 1.1.3 修复帧序号排序等 8 处问题，此前 1.1.2 把 README 压到 246 行并公布四套 AI 组合对照。"
createTime: 2026/12/29 09:23:45
date: 2026-12-29
tags:
  - Agent Sprite Forge
  - Claude Code
  - 2D 游戏美术
  - 开源
---

# Agent Sprite Forge 1.1.3：修复帧序号等 8 处问题

Agent Sprite Forge（简称 ASF）是 0x0funky 开源的一套 agent skills 和 Python 工具，给 Claude Code、Codex、Grok、Antigravity 用，把文字请求做成 2D 精灵、动作、地图和可玩的网页页面。仓库的发布 feed 显示，v1.1.3 发布于 2026 年 12 月 28 日 13:38 UTC，即北京时间 21:38。本文按官方发布说明、CHANGELOG 与 docs 目录，整理这版修了什么、上一版改了什么，以及安装方法和已知限制。

## v1.1.3 的 8 处修复

发布说明的标题是「由五个人提交的八处小修复」。CHANGELOG 把它们归为 7 项修复和 1 项新增：

- 帧序号排序：`animation_review.py`、`gait_loop.py`、`retime.py` 和 `engine_export.py` 过去把 `sheet-1.png` 到 `sheet-16.png` 读成 1、10、11……最后才是 2。现在按数值排序，带前导零的文件名保持原顺序。CHANGELOG 注明，此前从无前导零的帧保存的选择可能被拒绝，需要重新选择。
- `pixel_edit.py apply` 一律写出 PNG。官方说明，此前 WebP 会被按原名有损写回，几乎每个像素点都会改变；遇到 JPEG 则直接停止。输出文件名写在工具打印的那行 JSON 的 `file` 字段里。
- `conform_background.py --mode ground-fit` 在部分尺寸上不再报「box offset can't be negative」，官方举的例子是从 1536×1024 到 1920×1080。
- `pixel_edit.py` 能读取 Windows PowerShell 5.1 保存、开头带字节顺序标记的 edits 文件。
- HiBit 现在也清理画面边缘的孤立像素点，此前只清理画面内部的。
- `pixel_reduce.py --upscale` 不会再把两张图写成同一个名字。输入 `hero.png` 与 `hero@2x.png` 时，以前其中一张会被覆盖，现在工具会停下并指出冲突的名字。
- `generate2dsprite.py process` 的 `--reject-edge-touch` 会遵循 `--allow-source-edge-touch`：用户检查过的原始格子可以碰边，成品帧不行。
- 新增 `route_media.py video --upload-url`，面向要求声明片段存放位置、不允许数据保留的 xAI 团队。官方注明只保留主机名和地址的哈希，仅适用于 API 路线，Grok CLI 没有这项设置。

发布说明写明，每项修复都有一个在 1.1.2 上失败、在 1.1.3 上通过的测试，整套测试通过。`--upload-url` 是对着 xAI 服务器的替身测试的，没有发起付费调用。换到新版的方法官方也写在每条发布说明末尾：拉取仓库后重跑 `install_skills.py`，Claude Code 则更新插件。

## 1.1.1 与 1.1.2：Grok 单独出动作，README 缩到 246 行

v1.1.1 发布于 12 月 27 日，只改了指南。只有 Grok 的用户可以单独做一个完整动作：由 Grok 的视频工具出一段片段，一个动作一段，再读回精灵自己的像素格。官方用 Grok 4.7 单独各跑一次：机器人重锤一击，一段片段，20 分钟；新角色的飞踢加奔跑，三段片段，22 分钟。

v1.1.2 发布于 12 月 27 日，发布说明写明只有文字和图片，没有工具、默认值或路线改变。英文 README 从 1,490 行降到 246 行，五种语言同步，原来的内容按主题拆进 `docs/`。同一版还公布了一组对照：Codex、Grok、Antigravity、Claude Code 几种单订阅或组合，各拿一张完工的 51×90 像素角色图和同一句请求，做一次飞踢加奔跑。

[![Codex、Grok、Claude Code 加 Codex、Claude Code 加 Codex 加 Grok 四套组合的飞踢画面](/imgs/horizon-2026-12-29-agent-sprite-forge-113-asf-fighters.png)](/imgs/horizon-2026-12-29-agent-sprite-forge-113-asf-fighters.png)

*图 1　官方对照动图的首帧，四格分别标着 Codex、Grok、Claude + Codex、Claude + Codex + Grok。原件为仓库 src/which-ai/fighters.webp，这里取静止的第一帧。*

官方在 docs/which-ai.md 注明，这是 2026 年 12 月 27 日在一台 Windows 电脑上的单次运行。每个组合都用全新的 agent，只拿到指南和角色图，每个动作最多用 10 张图、3 段片段，不使用付费 API，耗时含 agent 最后要写的报告。官方说明单次运行不能当作排名。四组结果如下：

- Codex（GPT-6.3 Astra）：自己指挥并绘制，6 张图，13 分钟；飞踢 16 帧、0.93 秒，奔跑 12 帧、0.53 秒。官方记下的弱点是落地时辫梢被裁掉、腰带急转。
- Grok（Grok 4.7）：自己指挥，由视频模型生成动作，3 段片段中有一段没有用，22 分钟；飞踢 8 帧、0.72 秒，奔跑 6 帧、0.50 秒。弱点是帧数少、不够平滑。
- Claude Code + Codex：Claude Opus 5.6 指挥，Codex 绘制，12 张图里有一张被否，101 分钟；飞踢 13 帧、0.98 秒，奔跑 12 帧、0.60 秒。弱点是飞踢首尾两步前臂突然错位。
- Claude Code + Codex + Grok：13 张图和 2 段片段，65 分钟；飞踢 16 帧、1.12 秒，奔跑 10 帧、0.50 秒。弱点是下落时肘部突出，奔跑有两帧腿或手臂几乎被遮住。

同一文档还记了别的数字。Antigravity（Gemini 4 Neon，CLI 1.6.4）单独做一个机器人重锤，8 帧、2 张图、23 分钟，随后图片额度用尽。只有一句话、没有现成精灵时，Codex 用 13 分钟做了 2 张图，Grok 用 30 分钟做了 6 张图和 1 段片段。

官方还在 CHANGELOG 里把整个流程压缩成四步：用户说出要求，agent 追问缺的参数，并规划尺寸、视角和动作；由用户已登录的 AI 画出第一张图，用户确认后才继续；工具测量并修补背景、像素网格、尺寸、颜色、时序和脚底滑动，只重画不合格的图；最后输出给引擎用的文件，包括带时序的 PNG 帧和图集、Aseprite、Godot 4、网页用 WebM 与 MP4，地图可导出给 Tiled 和 LDtk，可玩页面则是一个 HTML 文件。

## 安装与最小用法

官方 docs/tools.md 给出两条安装路线。Claude Code 走插件市场，Codex、Grok、Antigravity 从仓库安装技能：

```bash
# Claude Code
PKG=agent-sprite-forge
G=https://github.com/0x0funky
claude plugin marketplace add \
  $G/$PKG \
  --sparse .claude-plugin \
  skills
claude plugin install \
  $PKG@$PKG
python -m pip install \
  "numpy>=1.26" "Pillow>=10.1" \
  "scipy>=1.11"
```

```bash
# Codex / Grok / Antigravity
G=https://github.com/0x0funky
git clone \
  $G/agent-sprite-forge.git
cd agent-sprite-forge
python -m pip install \
  -r requirements.txt
host=codex # grok 或 agents
python \
  tools/install_skills.py \
  --apply --host $host
```

`PKG`、`G`、`host` 是为了让行宽适合手机屏幕而设的变量，替换回原域名、仓库名和主机名后与官方命令等价。`--sparse` 只检出插件清单和技能，不下载展示用的媒体文件。`--apply` 会备份已安装的副本并写一份 sha256 清单，之后可以用 `python tools/install_skills.py --check --host codex` 检查文件是否漂移。装完要开一个新的 agent 会话，技能才会加载。Antigravity CLI 要求 1.5.16 或更新，Grok 的技能写到 `~/.grok/skills`。已经装过旧版的，拉取仓库后重跑 `install_skills.py`，Claude Code 则更新插件。

用法是在会话里直接点名技能。README 的一个例子是把已有的精灵图 `hero.png` 交给图像模型设计一套攻击动作，不需要视频片段，先看六张关键帧：

```text
Use $generate2dsprite on my finished
hero.png and let the image model
design an attack from key drawings,
no video clip: [what happens, from
the wind-up to the way back to
standing, and what each hand does].
Show me the six key drawings before
you go on.
```

方括号由用户换成自己的设定，缺的参数由 agent 追问。仓库共有五个技能目录，要放在一起，脚本之间按相对路径互相调用。`generate2dsprite` 出立绘、角色、道具、图标和特效；`video2dsprite` 从一张主立绘或一段片段做整套精灵动作；`generate2dmap` 做俯视和横版地图、地砖、视差与 HD-2D 场景；`generate2dmedia` 是所有生成图片和片段的统一入口；`codeart2d` 用代码画像素素材，官方称它是最后的退路或按需使用。

[![宇航员像素小人在两排八个朝向里的站立与行走](/imgs/horizon-2026-12-29-agent-sprite-forge-113-asf-astronaut.png)](/imgs/horizon-2026-12-29-agent-sprite-forge-113-asf-astronaut.png)

*图 2　官方 docs/which-ai.md 里 Codex 单独用 6 张图、8 分钟做出的宇航员，八朝向站立与行走。原件为仓库 src/motion/codex-3.webp，这里取其中一帧。*

[![可玩页面截图：月夜鸟居前，提灯的石像巨人与一只持红刃的小狐狸对峙](/imgs/horizon-2026-12-29-agent-sprite-forge-113-asf-giant.png)](/imgs/horizon-2026-12-29-agent-sprite-forge-113-asf-giant.png)

*图 3　官方 README 展示的可玩页面之一，HD-2D 首领战。图片取自仓库 src/playable/giant.webp。*

## 官方写明的运行要求

docs/tools.md 的 Requirements 一节分项列出：

- 所有技能：Python 3.10 及以上。`requirements.txt` 只有 numpy 1.26+、Pillow 10.1+、scipy 1.11+。多数工具在没有 scipy 时也能运行，但可玩页面、关键姿势、可破坏部件、由绘图者设计的动作、可旋转物体和八朝向需要它。
- 视频、精灵套件、打包和场景循环：`PATH` 里有 ffmpeg 5.1 及以上，并带 libvpx-vp9 和 libx264。
- 图像与视频生成：二选一。要么配置 OpenAI、Gemini、xAI、BytePlus、fal.ai 之一的 API key，要么使用本机已登录的 Codex CLI、Antigravity CLI（只能出图）或 Grok CLI。README 写明 Claude Code 擅长指挥但不能作画，需要同机登录上述工具之一，或者设置 API key。
- HD-2D 战斗和带真实纵深的横版关卡：Blender 4.2 及以上用来计算光照，Chrome、Edge 或 Chromium 用来测试和录制页面。纯俯视地图只需要浏览器。
- 可选项：codeart2d 的 SVG 美术需要 resvg-py 或 Chrome/Edge；场景预览检查需要 Node 22 和 playwright；HiBit 特效可以自行克隆 pixelfx，它不随仓库打包。

API key 只从环境变量或用户配置目录读取，环境变量优先。macOS 和 Linux 的路径是 `~/.config/agent-sprite-forge/config.json`。官方说明密钥只在进程内读取，不打印、不写日志、不放进命令行，macOS 和 Linux 上建议 `chmod 600`。

付费也没有默认的额度上限。可用的开关有 `--budget-usd`、`--max-calls` 和 `FORGE_MAX_PAID_REQUESTS`，每次调用都记在项目的 `.forge/ledger.jsonl`。路线顺序固定为：先用已配置的 API key，再用本机已登录的 CLI，两者都不可用才轮到代码绘制，并以 `no-route` 退出、返回码 3。被审核拒绝或可能已产生费用的请求不会换路线重试。

## 官方注明的限制与许可证

docs/known-limitations.md 与 README 写明：

- 平台：开发和全部测量都在 Windows 11 上完成，环境是 Python 3.13、numpy 2.5、Pillow 12.3、scipy 1.18、ffmpeg 8.0.1、node 22。发布检查在 Python 3.10 下限和不带 scipy 的环境也跑过测试；Linux、macOS 以及 Pillow 10.1、numpy 1.26 的下限没有运行。
- 质量检查不等于成品：工具只报告滑步、抖动、尺寸、缺肢或多肢、异色像素这类可测量的数值，不能判断手是否握紧、脸是否完整、武器长度是否一致，这些要逐帧放大看。像素动作测试里，狐狸女孩的跳跃有一张中间帧长出了三只手。
- 测试覆盖窄：关键帧、旋转物体和八朝向三类里，测试的 101 张图有 99 张由 Codex CLI 绘制；八朝向只有铁匠、养蜂人和宇航员三个 53 至 56 行的例子；由图像模型设计的动作没有用 Grok 试过，这三个工具也没有通过付费 API 试过。
- 可玩页面是单个 HTML 文件，不是引擎工程。官方注明页面在一台 Windows 11、RTX 4090、Blender 5.2.5 的机器上用 Chrome 和 Edge 试过；Blender 4.2 只是接受的最低版本，并没有运行过。
- 导出：Godot、LDtk、Aseprite 的输出只在解析层面验证过；WebGL 合成器只在无头浏览器的软件渲染下跑过，没有硬件 GPU、Safari 或 iPhone 的测试。
- 沙箱：Windows 上未以管理员权限设置的 Codex 沙箱不允许启动第二个进程，工具改为单进程运行，结果相同但更慢；页面的 `play` 和 `film` 会停下，提示到沙箱外运行。
- 许可：仓库代码与文档采用 MIT。README 写明这不覆盖生成物，AI 模型产出的图片和视频适用对应服务商的条款。可选的 pixelfx 是单独的 MIT 项目，需要自行克隆；每次渲染会写出 `CREDITS.txt`，要求随帧保留并在游戏中署名 pixelfx。

## 参考

- [Agent Sprite Forge 仓库](https://github.com/0x0funky/agent-sprite-forge)
- [v1.1.3 发布说明](https://github.com/0x0funky/agent-sprite-forge/releases/tag/v1.1.3)
- [v1.1.2 发布说明](https://github.com/0x0funky/agent-sprite-forge/releases/tag/v1.1.2)
- [v1.1.1 发布说明](https://github.com/0x0funky/agent-sprite-forge/releases/tag/v1.1.1)
- [CHANGELOG](https://github.com/0x0funky/agent-sprite-forge/blob/main/CHANGELOG.md)
- [docs/tools.md：安装与要求](https://github.com/0x0funky/agent-sprite-forge/blob/main/docs/tools.md)
- [docs/which-ai.md：四套 AI 组合对照](https://github.com/0x0funky/agent-sprite-forge/blob/main/docs/which-ai.md)
- [docs/known-limitations.md](https://github.com/0x0funky/agent-sprite-forge/blob/main/docs/known-limitations.md)
- [docs/routes-and-keys.md：路线与 API key](https://github.com/0x0funky/agent-sprite-forge/blob/main/docs/routes-and-keys.md)
