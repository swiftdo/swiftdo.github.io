---
title: "DSH 放出 Linux AppImage：411 MB，静态运行时"
description: "整理 DeepSeek Harness 的 Linux AppImage 下载链接、响应头与官方桌面文档：x64、411 MB、静态运行时，不含 libfuse2 依赖，文件名 0.4.0-rc.1。"
createTime: 2026/12/29 00:40:32
date: 2026-12-28
updateTime: 2026-12-29
tags:
  - DeepSeek
  - DeepSeek Harness
  - Linux
  - AppImage
---

# DSH 放出 Linux AppImage：411 MB，静态运行时

DeepSeek Harness（下称 DSH）的官网页面源码里多了 Linux (x64) 的桌面端下载链接：`download.deepseek.com/desktop/dsh-latest-linux-x64.AppImage`。2026 年 12 月 28 日 17:29（北京时间），这个地址上的对象更新为 411,676,750 字节，响应头给出的文件名是 `deepseek-harness-0.4.0-rc.1-linux-x86_64.AppImage`。下面按官网页面、下载响应头与官方仓库文档整理已公开的事实。

[![DeepSeek Harness 官网社交分享图：深蓝底上显示 deepseek 与 HARNESS 字样](/imgs/horizon-2026-12-28-dsh-linux-appimage-dsh-harness-cover.jpg)](/imgs/horizon-2026-12-28-dsh-linux-appimage-dsh-harness-cover.jpg)

*图 1　www.deepseek.com/harness/ 页面 og:image 指向的品牌图，1200×630。图片来自 DeepSeek 官网。*

## 链接出现在页面源码的哪个位置

12 月 28 日 23:20 前后抓取的官网中英文页面，HTML 里只有一个 `dsh-latest-linux-x64.AppImage` 的可见 href。它在移动端菜单 `#harness-mobile-menu` 里「下载桌面端 / Download Desktop」的展开项中，与 macOS (Apple silicon)、Windows (x64) 两项并列。

桌面端首屏的主按钮文案是「下载桌面端 / Download Desktop」，链接到 `/download/` 下载页，没有单独的「Download for Linux」文案。下载页的平台选择文案列出了 Linux (x64 AppImage)，要求一栏写的是 `x64 · AppImage`。页面本身不显示版本号、文件大小或校验值。

官网发布当天 22:29（北京时间）的 Bluesky 帖文转述说，Tianyi Cui 公开了 Linux 安装包并征集反馈。该帖点赞 1，无外链。原帖未在可公开访问的渠道核到，下文不引用其说法。

[![官网展示图：深色的插件管理界面，列出 Agent Teams、Voice input、Shell、Agent loop、Subagent、Web search 六个官方插件](/imgs/horizon-2026-12-28-dsh-linux-appimage-dsh-plugins.webp)](/imgs/horizon-2026-12-28-dsh-linux-appimage-dsh-plugins.webp)

*图 2　官网 DeepSeek Harness 页面使用的插件管理界面展示图。图片来自 www.deepseek.com/harness/。*

## 下载地址背后的三平台固定对象

下载地址里带 `latest`，不是带版本的文件名。官方桌面发布文档写明：`dsh-latest-*` 固定 URL 独立于 stable、develop、nightly 更新频道，不加额外命名后缀；上传时会设置 `Content-Disposition: attachment`，文件名保留完整版本、平台与架构。

2026-12-28 15:05 至 15:13 UTC，即北京时间 23:05 至 23:13，对 `download.deepseek.com/desktop/` 三个固定地址做了 HEAD 请求。响应头如下，未下载整个安装包。

[![官网页面源码中三个桌面端下载链接：macOS、Windows、Linux，分别对应 dsh-latest 开头的固定文件名](/imgs/horizon-2026-12-28-dsh-linux-appimage-fig1-chain.svg)](/imgs/horizon-2026-12-28-dsh-linux-appimage-fig1-chain.svg)

*图 3　官网页面 HTML 里的三个桌面端下载链接与响应头中的更新时间，按北京时间标注。数据来自页面源码与 download.deepseek.com 响应头实测。*

- **Linux x64**：`dsh-latest-linux-x64.AppImage` 的响应头文件名为 `deepseek-harness-0.4.0-rc.1-linux-x86_64.AppImage`，`Content-Length` 411,676,750（约 393 MiB），`Last-Modified` 为 12 月 28 日 09:29:07 GMT，即北京时间 17:29:07。分段请求前 1024 字节返回 206，开头 16 字节是 64 位 x86 ELF 可执行文件头。
- Windows x64：`dsh-latest-windows-x64.exe` 的文件名为 `deepseek-harness-0.4.0-rc.1-win-x64.exe`，313,304,568 字节，修改时间 12 月 26 日 16:43:48 GMT。
- macOS Apple silicon：`dsh-latest-macos-arm64.dmg` 的文件名为 `deepseek-harness-0.4.0-rc.1-mac-arm64.dmg`，287,496,402 字节，修改时间 12 月 26 日 17:00:53 GMT。
- 未列出对象：同目录下 `dsh-latest-linux-arm64.AppImage`（以及 aarch64、x86_64 两种拼法）和 `dsh-latest-windows-arm64.exe` 均返回 404。三个固定文件的 `.sha512`、`.sha256`、`.blockmap` 也返回 404，官网下载页没有给出校验值。
- 版本出处：最新 GitHub Release 是 `dsh-v0.4.0-rc.1`，预发布标记为 true，发布时间 2026-12-26T16:14:27Z（北京时间 12 月 27 日 00:14）。GitHub API 返回的资产数为 0，打包文档写明生产桌面版沿用 dsh 的精确版本号，含 rc 后缀。文件名里的 `0.4.0-rc.1` 与 GitHub 上那个预发布版本一致。

## 官方文档写明的 Linux 运行机制

官方打包文档写明，Linux x64 由 Ubuntu x64 上的预设命令 `package:desktop:linux:x64` 构建。构建不需要签名或公证，运行时冒烟检查后在 AppImage 旁写出 `linux-x64-release.json`。Actions 保留安装包前会核对干净的提交，以及包大小、SHA-512 是否与 `<channel>-linux.yml` 一致。

下面这些细节摘自官方 `apps/desktop/packaging/README.md` 与 `apps/desktop/README.md`，未在本文环境启动该 AppImage 复现。

[![官方文档里 Linux 相关的五项运行细节：首次启动、每次启动、菜单与链接处理、进程沙箱、切换版本](/imgs/horizon-2026-12-28-dsh-linux-appimage-fig2-states.svg)](/imgs/horizon-2026-12-28-dsh-linux-appimage-fig2-states.svg)

*图 4　apps/desktop 下两份 README 的原文要点，按英文原文转述为中文。图中小标题对应官方文档里的五处描述。*

- 首次启动：以普通桌面用户身份打开 AppImage。桌面端会为当前用户安装应用入口和品牌图标，并注册 `dsh://open` 协议处理。
- 每次启动：调用 `desktop-file-utils` 的 `update-desktop-database`，把处理程序列入桌面门户选择器。系统没有这个工具时，官方文档写的是装上后重新启动 AppImage。
- 固定符号链接：应用菜单和链接处理都指向 `$XDG_DATA_HOME/deepseek-harness/launch`。运行中的实例只有旧路径不存在且属于同一构建时，才会改用新路径。切换版本前要完全退出旧构建。
- 进程沙箱：`unshare -Ur true` 探测失败时，`AppRun` 会自动关闭 Chromium 进程沙箱。Linux 的 Host 与安装后的 CLI 用 Electron 的 Node 模式加载 `app.asar/dsh`。打包时预置经 SHA-512 校验的 `sharp-electron 0.35.4-electron.1`，并隔离与 Linux Electron 冲突的 GLib 符号。
- 运行时形态：Electron 配置文件对 Linux 只设 `AppImage` 一个目标，并指定 `toolsets: { appimage: '1.0.3' }`。源码注释写明，静态 AppImage 运行时是为了避免依赖 `libfuse2`。桌面端内置 pnpm 位于 `resources/runtime/primary-runtime/dependencies/pnpm`，包操作不需要 PATH 上的 pnpm。
- 不提供帧转发：共享纹理包的 README 在已知限制里写明，帧转发只支持 macOS 与 Windows 桌面端，其他 Host 返回 `unsupported-platform` 或 `desktop-shared-texture-unavailable`。

## 下载、启动与 dsh 命令

官方文档与下载响应头给出的下载地址是 `https://download.deepseek.com/desktop/dsh-latest-linux-x64.AppImage`。这里用三行变量拼出完整地址，拆行只是为了保持每行简短，URL 语义不变。

```bash
H=https://download.deepseek.com
D=$H/desktop
F=dsh-latest-linux-x64.AppImage
curl -L -o dsh.AppImage $D/$F
chmod +x dsh.AppImage
./dsh.AppImage
export PATH=$PATH:$HOME/.local/bin
dsh --version
dsh plugin --profile desktop list
```

前六行依次是下载、加执行权限、以普通用户启动 AppImage。官方文档对 Linux 桌面端与 `dsh` 命令的说明见下面四条。

- 安装命令：在应用菜单的「Manage dsh Command…」里选择 Install，会创建 `~/.local/bin/dsh`，不改动 shell 启动文件。新终端找不到时，把 `~/.local/bin` 加进 PATH 后再运行 `dsh --version`。
- 依赖：`dsh` 命令用 Bash 和 util-linux 的 `setsid`、`setpriv --pdeathsig` 挂载 AppImage 的私有 `launch` 链接。链接缺失时重启应用；移动或重命名文件后，要在新位置启动一次。
- 管理插件：先启动桌面端完成初始化，完全退出后运行 `dsh plugin --profile desktop add <package>`、`list` 或 `remove <package>`，再打开桌面端生效。官方写明，这种命令在桌面端关闭时也能用，未初始化的 desktop profile 会被拒绝。
- 目录选择：Linux 上有 zenity 或 kdialog 时使用原生目录对话框，两者都没有时自动选择改用 browse 模式。

## 版本说明与官方注明的限制

官方 `v0.4.0-rc.1` 发布说明里与 Linux 桌面端直接相关的只有一条，放在「其他变更 / Chores」小节：Linux 桌面端支持从应用菜单安装、修复和移除 dsh 终端命令，并优化应用入口与窗口适配。这条被归为变更条目，不是安全修复。

发布说明里的 AppImage 条目要更早。「支持 Linux 桌面版 x64 AppImage 打包与应用内更新」这句出现在 `v0.3.0-rc.1` 与 `v0.3.0-alpha.1`，两条 Atom 更新时间都是 2026-12-12（UTC）。不能把它当成本次 12 月 28 日上线的变更。

- 固定文件没有降级保护：CI 发布文档写明，网站安装包上传是可选操作，只接受生产环境且构建标记为 `stable` 的包；固定对象没有降级保护，重跑旧版本发布会覆盖较新的安装包。
- 预发布状态：仓库 README 写明 DSH 处于 developer preview，会有破坏性兼容变更。项目使用 MIT 许可证。
- 与 CLI 共享的部分：桌面端与 `dsh` CLI 共享 `$DSH_HOME` 下的会话、设置、凭据与存储，可执行包、插件激活与锁文件各自独立。桌面端配置在 Linux 存放于 `$XDG_CONFIG_HOME/@deepseek-ai/dsh-desktop/desktop/settings.json`。
- 提示与退出：Linux 下标题栏的关闭按钮在托盘指示可用时隐藏窗口，否则最小化；把 `desktop/settings.json` 里的 `linuxTrayEnabled` 设为 `false` 并重启后改为始终最小化。有运行中任务或已武装的定时提醒时，退出前会弹出确认。
- 未给出的数字：官网页面与下载响应头没有列出 glibc 最低版本、显卡要求或实测启动耗时。

## 参考

- [DeepSeek Harness 官网（含 Linux x64 下载链接）](https://www.deepseek.com/harness/)
- [DeepSeek 官网下载页](https://www.deepseek.com/en/download/)
- [官方 Linux x64 AppImage 固定下载地址](https://download.deepseek.com/desktop/dsh-latest-linux-x64.AppImage)
- [deepseek-ai/deepseek-harness Releases Atom](https://github.com/deepseek-ai/deepseek-harness/releases.atom)
- [Release dsh-v0.4.0-rc.1（2026-12-26，Pre-release）](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-rc.1)
- [Release dsh-v0.3.0-rc.1（含 AppImage 打包条目）](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.1)
- [apps/desktop/README.md（桌面端说明）](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/README.md)
- [apps/desktop/packaging/README.md（打包说明）](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/packaging/README.md)
- [apps/desktop/publishing/README.md（发布说明）](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/publishing/README.md)
- [apps/desktop/publishing/ci/README.md（CI 发布与网站上传）](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/publishing/ci/README.md)
- [apps/desktop/scripts/electron-builder-config.mjs（AppImage 配置）](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/scripts/electron-builder-config.mjs)
- [packages/shared-texture/frame-forwarding/README.md（帧转发已知限制）](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/shared-texture/frame-forwarding/README.md)
- [deepseek-ai/deepseek-harness 仓库 README](https://github.com/deepseek-ai/deepseek-harness)
