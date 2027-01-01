---
title: "Raea 0.3.1：光线追踪提速，Mac 安装包 70 MB"
description: "Raea 0.3.1 发布：光线追踪改经 Vulkan 使用显卡硬件，官方自测 RTX 4070 单帧 2.1 秒降到 0.07 秒；无云端密钥的语音模型缩至 40 MB 以内，Linux 暂不支持 NVIDIA 显卡。"
createTime: 2027/01/01 14:09:51
date: 2027-01-01
tags:
  - Raea
  - 开源
  - 渲染
  - AI 编程
---

# Raea 0.3.1：光线追踪提速，Mac 安装包 70 MB

Raea（Render Anything Engine）是一个用 TypeScript 写的渲染引擎与命令行工具 `raea`，让 AI 编程代理在本机显卡上制作视频、动态图形、3D 与游戏。官方仓库在 2026 年 12 月 31 日（北京时间）发布 0.3.1 版，光线追踪开始使用显卡自身的硬件单元，无云端密钥时的语音识别换成更小的模型。

## 0.3.1 的光线追踪改动

发布说明把 0.3.1 描述为提高光线追踪质量、在为此设计的显卡上加快速度，并帮助代理用更少的尝试做出成片。

- 显卡自身的硬件光追除了 Mac 之外也可使用，在支持的显卡上经 Vulkan 调用；其余部分仍走 WebGPU。发布说明称，在 Windows 加 RTX 4070 上，一段玻璃钟测试片的单帧耗时从 2.1 秒降到 0.07 秒，AMD 与 Intel 的显卡「应当也能同样工作，但尚未测试」。
- 随机噪点改由随 raea 附带的 Intel Open Image Denoise 小网络处理，任何显卡都可用。`rays: true` 每条光线改为 8 次采样，比此前的 16 次更干净，`rays: 32` 更细。使用光线追踪的影片与 0.3.0 相比噪点更少、光线略有不同，Apple 最新芯片上光追画面的黑块问题也已消失。
- 面向代理：技能说明缩短，新增 `raea help scene`、`3d`、`game`、`cut` 四份可运行示例；渲染慢的影片会先说明耗时与原因；`raea check` 会通读整部影片的文字；`<svg>` 内的文字可以正常绘制。
- 新增 `raea --version` 用于查看版本号；随变形改变大小的 3D 形体按预期绘制。

[![界面来自官方 README：项目矩阵、预览窗口与批注栏](/imgs/horizon-2027-01-01-raea-031-raea-app.png)](/imgs/horizon-2027-01-01-raea-031-raea-app.png)

*图 1　README 展示的工作界面：左侧按比例与时长分组列出每个版本的编号，中间是当前剪辑的预览窗口，右侧批注栏留有审阅意见，底部有通过与否的按钮。图片来源：shinyobjectz/raea 仓库 .github/readme/app.webp。*

## 无云端密钥时的语音识别

发布说明写明，没有配置云端密钥时，语音识别改用一个小得多的模型：需要下载 40 MB 以内，此前为 660 MB，覆盖 74 种语言。官方自测显示它快 3 至 7 倍，但英文片段的词错率从 5.6% 升到 9%。配置 Groq 密钥后行为不变，逐个词的时间轴仍和以前一样需要下载更大的模型。

[![README 中的对比页：十二支 4K 广告一次渲染与改价的计时](/imgs/horizon-2027-01-01-raea-031-raea-bench.png)](/imgs/horizon-2027-01-01-raea-031-raea-bench.png)

*图 2　官方 README 引用的对比图，标题为「Twelve 4K ads in one go」。同一台 M5 Pro 上，一次做出 12 支 4K 广告计时 36.5 秒，在 12 支里改一次价格计时 7.9 秒；对照组是 Remotion 与 HyperFrames。图片来源：shinyobjectz/raea 仓库 .github/readme/speed.png。*

[![三组官方自报数字：单帧耗时、采样次数与语音模型](/imgs/horizon-2027-01-01-raea-031-fig1-ray.svg)](/imgs/horizon-2027-01-01-raea-031-fig1-ray.svg)

*图 3　三组数字均出自 raea 0.3.1 发布说明，为官方在自选样例上的自测，没有第三方复核；词错率只在英文片段上测得。*

## 安装与最小用法

官方 README 给出的安装方式因系统而异。

- Mac 需 Apple Silicon 芯片，Linux 需 x86_64；两个系统在终端运行下面的安装脚本，安装到 `~/.raea`，链接到 `~/.local/bin`，并把技能文件复制到 `~/.claude/skills`。
- Windows 10 与 11 在 PowerShell 运行安装脚本；Windows 安装脚本说明，自 0.1.8 起安装包自带 Visual C++ 运行时、FFmpeg 与 uv。
- Linux 的安装脚本会先检查 glibc 2.39 及以上、处理器支持 AVX，并提示需要系统自带的 FFmpeg 与声音库；缺少中日韩字体时会警告这些文字会画成方块。
- 官方说明本工具免费且不需要账号。安装脚本可用 `RAEA_VERSION` 指定版本，用 `RAEA_NO_SKILLS=1` 跳过技能文件复制。

```sh
curl -fsSL https://raea.io/install | sh
```

官方文档说明 `raea` 命令由 Bun 运行源码仓库里的 `sdk/cli.mjs`。从源码工作需要 Bun 1.4.2 及以上、FFmpeg 在 PATH 中，以及可用的显卡。README 给出一条场景文件渲染成两个版本的最小用法，`--in` 用来覆写场景里的变量。

```sh
raea render flight.tsx flight.mp4 --in rays=on
raea render flight.tsx cruise.mp4 \
  --in rays=on,roll=off
```

README 与命令参考还列出了这些用法：`raea page flight.tsx` 在浏览器里实时预览，保存即更新；`raea page flight.tsx site` 生成可在 Chrome、Edge、Safari 播放的网页版，`raea render scene.tsx ad.mp4 --all` 渲染项目里全部版本与尺寸，`raea play game.tsx` 在窗口里游玩，`raea mcp` 供代理通过 MCP 调用。检查场景与取单帧可分别用 `raea check` 和带 `--at` 的 `raea render`。

```sh
raea check scene.tsx
raea render scene.tsx look.png --at 0:14.5
```

官方文档把检查结果分为两类：**Broken** 会阻止渲染，需要先处理；**Look** 可以继续渲染，由人判断是否属于有意设计，例如标题入场时短暂停在画面外。输出 H.264 视频时，宽度需能被 4 整除，高度需为偶数。

## 版本要求、体积与官方写明的限制

0.3 系列是一次从头重写。0.3.0 发布说明给出的对照为：同一条 10 秒广告从 0.2 的 5.3 秒降到 2.1 秒，改一行卡片文字后的再渲染从 5.5 秒降到 1.4 秒，Mac 下载包从 328 MB 降到 55 MB，数据来自 M5 Pro 上三次运行的中位数。0.3.1 因加入 Slang 编译器，体积增加约 15 MB。

[![两版安装包体积与官方写明的限制](/imgs/horizon-2027-01-01-raea-031-fig2-limits.svg)](/imgs/horizon-2027-01-01-raea-031-fig2-limits.svg)

*图 4　下载体积按发布说明所写的约数绘制；限制条目分别出自 raea 0.3.0、0.3.1 发布说明与仓库 README。*

官方在 README、发布说明与安装脚本里写明的限制和注意事项包括：

- 0.3 无法运行 0.2 及更早版本的项目，那些项目用 React 写成。安装器会用 0.3 替换旧版命令与技能，但保留用户的项目；要退回旧版可用 `RAEA_VERSION=0.2.0` 运行安装脚本，0.2 的代码在 `raea-0.2` 分支。
- 桌面应用、手动移动 3D 场景部件、拖拽时间轴、Bevy 插件与 Blender、可播放广告导出、按图片搜索本地文件夹和 Apple Photos 只存在于 0.2。0.3.0 发布说明写明，桌面应用不再有新版本，新应用的工作在 `desktop-app` 分支。
- 在 Linux 上，0.3.1 还不能使用 NVIDIA 显卡，会改用机器上的其他显卡；社区提交的修复计划放入下一版。
- 光线追踪仍不支持在 3D 物体上放视频素材，也不支持带自定义着色器的材质，场景里出现时 raea 会报出这一情况。
- 视频导出只在 Mac 与使用 Intel 显卡的 Linux 上全程留在显卡，其他系统经 FFmpeg 处理，速度更慢；Linux 使用系统自带的 FFmpeg 与声音。
- 许可为 FSL-1.1-ALv2：除制作与 Raea 竞争的产品或服务外可用于任何用途，每个版本发布两年后转为 Apache 2.0。

官方在 4K 对比页写明，共享镜头带来提速的前提是广告之间有共同部分；如果每条广告的每一帧都不同，raea 需要把它们全部画出来。对比数据来自一台 Apple M5 Pro 上的自家计时，文字与编码速度因工具和机器而异。

## 参考

- [shinyobjectz/raea 仓库 README](https://github.com/shinyobjectz/raea)
- [raea 0.3.1 发布说明](https://github.com/shinyobjectz/raea/releases/tag/v0.3.1)
- [raea 0.3.0 发布说明](https://github.com/shinyobjectz/raea/releases/tag/v0.3.0)
- [官方安装脚本 install](https://raea.io/install) 与 [install.ps1](https://raea.io/install.ps1)
- [sdk/README.md：项目结构说明](https://github.com/shinyobjectz/raea/blob/main/sdk/README.md)
- [官方命令行参考](https://renderanything.ai/docs/commands)
- [官方文档：本地搭建](https://renderanything.ai/docs/setup)
- [官方文档：检查与导出](https://renderanything.ai/docs/checks)
- [官方 4K 渲染对比页](https://renderanything.ai/4k-render-benchmark)
- [仓库许可证 LICENSE](https://github.com/shinyobjectz/raea/blob/main/LICENSE)
