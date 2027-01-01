---
title: "Motty 0.5.24：SSH 客户端 VNC 支持 VeNCrypt 0.2"
description: "Motty 0.5.24 发布说明写明 VNC 新增更多 RealVNC 与 VeNCrypt 安全模式、连接后可查看认证与加密方式；同步设置可单独同步出站代理；README 记有各平台安装包与 Go 1.26 源码要求。"
createTime: 2027/01/01 23:13:59
date: 2027-01-01
tags:
  - Motty
  - SSH
  - 开源
  - 远程桌面
---

# Motty 0.5.24：SSH 客户端 VNC 支持 VeNCrypt 0.2

Motty 是一个用 Go 写的桌面 SSH 客户端，终端、SFTP 文件面板、端口转发、VNC 与 RDP 远程桌面和 AI 助手放在同一个窗口里，另有在 Docker 里运行的浏览器版。官方仓库在 2027 年 1 月 1 日发布 v0.5.24，更新说明列出 4 项新功能、7 项改进和 8 项修复。

## 0.5.24 的更新内容

仓库发布页把这个版本标为 Latest。更新说明按新功能、改进、修复三类列出条目。

- VNC 支持更多 RealVNC 和 VeNCrypt 安全模式，连接后可以查看实际使用的认证与加密方式。
- Android 设备的监控页可以查看资源占用和进程。
- 同步设置可以单独同步全局出站代理；WebDAV 与 S3 可设置保留的备份版本数。
- 全屏远程桌面可以从顶部工具栏最小化。

改进与修复共 15 条。改进有 3 项：终端的回退字体可从所有已安装字体里选，用来补齐中日韩字符；路径补全可连续按 Tab 进入只有一个候选的目录；AMD GPU 监控优先显示产品名称。

修复有 8 项。跳板机登录可用已配置的密码应答静态密码提示；远程容器检测能识别 Podman 提供的 `docker` 兼容命令；X11 转发窗口的重绘与关闭行为得到修复。长段 ASCII 之后的旧编码文字不再识别错误，编码转换遇到无法表示的字符时不再丢掉后续文字。另有 4 处：BusyBox `ps` 主机进程列表、导入 SSH 配置时的 `IdentityFile none`、Android 文件列表受设备时区影响、SCP 浏览目录遇到无权访问的条目仍显示可读文件。

[![Motty README 中的界面截图](/imgs/horizon-2027-01-01-motty-0524-readme-hero.png)](/imgs/horizon-2027-01-01-motty-0524-readme-hero.png)

*图 1　README 的截图：左边是 SFTP 文件面板，中间是跑着部署命令的终端，右边是读取同一终端的 AI 助手，标出「Read terminal」调用。图片来源：t8y2/motty 仓库 assets/readme-hero.png。*

## README 写明的 VNC 能力与不支持项

README 的远程桌面一节写明，VNC 支持 RFB 3.3、3.7、3.8，包括 RealVNC 的 5.0 版本横幅；安全方式列出 None、VNC Authentication、RealVNC RSA-AES 系统账户登录，编码支持 Raw、CopyRect、RRE、Hextile 与 ZRLE，并支持桌面缩放、指针、键盘与文字剪贴板。

[![Motty README 中的主机列表截图](/imgs/horizon-2027-01-01-motty-0524-readme-hosts.png)](/imgs/horizon-2027-01-01-motty-0524-readme-hosts.png)

*图 2　README 中的主机列表：主机按 Staging、CI、Production 分组，每行带地址、标签与连接状态，右上角是 Import 与 New Host。图片来源：t8y2/motty 仓库 assets/readme-hosts.png。*

docs/remote-desktop.md 写得更细。安全类型包括 RSA-AES（类型 5、6、129、130）、基于证书的 VeNCrypt 0.2（X509None、X509Vnc、X509Plain，TLS 1.2 及以上）、Apple Remote Desktop 与 UltraVNC MS-Logon II。RealVNC 服务器使用 Always on 加密和 UNIX password 认证时，客户端以系统用户名与密码登录；RA2 与 RA256 用 AES-128-EAX 或 AES-256-EAX 加密整个会话。状态栏会显示协商后的模式，安全详情列出本次连接实际使用的认证方式、加密算法、TLS 版本与服务器指纹。

该文档列出的 VNC 不支持项有：匿名 VeNCrypt/TLS、Tight/JPEG 编码、非文字剪贴板、音频、文件传输与更改远程分辨率。KasmVNC 以非标准格式发送指针事件，无法操作；TigerVNC 及遵循 RFC 6143 的服务器可用。

官方 VNC 页面标注的验证范围是：在 Linux 的 Xvnc 与 Docker 中的 TigerVNC 上测过，包括经 SSH 隧道连接；对 RealVNC Server 7.13.1.57 另做了一次不需要凭据的探测，只验证了版本协商、RSA-AES 的服务器证明与系统账户认证方式。物理键盘、输入法、macOS 屏幕共享与 Windows VNC 服务器仍待手动测试。

## 安装包与最小运行命令

发布说明为每个平台列出安装包。macOS 有 Apple Silicon 与 Intel 两种 `.dmg`；Windows x64 与 ARM64 有安装器和便携 `.zip`；Linux x64 与 ARM64 有 `.deb`、`.rpm`、`.tar.gz` 与 `.AppImage`。发布页附 SHA256SUMS 与 SIGNATURES 两个文件。

```sh
brew install --cask motty
```

Windows 用 Scoop 时，先执行 `scoop bucket add t8y2` 加上仓库地址 `https://github.com/t8y2/scoop-bucket`，再运行下面的安装命令。

```powershell
scoop install t8y2/motty
```

浏览器版以 Docker 镜像 `t8y2/motty-web` 或 `ghcr.io/t8y2/motty` 发布，提供 amd64 与 arm64 两种架构。README 与官方 Docker 文档都给出下面的 `docker run` 命令：映射 8090 端口，用 `MOTTY_PASSWORD` 设置登录密码，数据放在 `/data` 卷里。文档注明，Compose 列表写法里这个密码值的引号会被当作密码的一部分，要用映射写法。

```sh
docker run -d --name motty \
  -p 8090:8090 \
  -e 'MOTTY_PASSWORD=change-me' \
  -v motty-data:/data \
  t8y2/motty-web:latest
```

从源码构建需要 Go 1.26 或更新版本，并把 Viva 框架检出到仓库旁边的 `../viva` 目录。下面的克隆命令把仓库地址前缀存进变量 `$U`，等价于官方写法。README 写明的构建环境为带 Metal 与 Xcode 命令行工具的 macOS、Windows 10/11，或带 X11 或 Wayland（GTK 3）的 Linux。

```sh
# 两个仓库共用前缀，存入 $U
U=https://github.com
# 依次克隆两个仓库
git clone $U/t8y2/motty
git clone $U/vivaui/viva
cd motty
go run ./cmd/motty
```

## 官方文档写明的备份与运行限制

官方文档的备份与同步页面标注 1 月 1 日更新。除加密导出 `.mottybak` 外，可按记录同步到 WebDAV、S3 兼容存储、GitHub Gist、Gitee 代码片段，或 Gitea、GitLab、CNB 仓库。每条记录带混合逻辑时钟，删除记录保留 90 天，多台电脑互不覆盖。该页写明，标签页、窗口布局、快捷键、字体、密钥路径与云凭据只保存在本机，不参与同步。

同步的版本保留有明确数字：在 WebDAV 和 S3 上，每次替换云端备份时，被替换的加密副本保留为带日期的文件，默认保留最近 10 份，可在同步设置里调到 1 至 100，旧文件要等上传成功之后才删除。GitHub Gist、Gitea 与 GitLab 依赖各自的版本历史，Gitee 代码片段只保留当前一份。执行「Restore remote」会丢掉本机尚未同步的改动，并在 `config.db` 旁边留下 `config.db.before-restore` 作为安全副本。

官方文档还逐条写明以下限制。

- WebDAV 下载支持 AList/OpenList 的 302 重定向，最多跟随 5 次；其他来源收不到 WebDAV 凭据、Cookie 与 Referer，HTTPS 下载不会跳转到 HTTP。上传与连接检查不接受跨主机跳转。
- 使用坚果云时，要在它的网页或客户端里先建同步文件夹，密码填第三方应用密码；官方页把这条写在 WebDAV 一类服务下，没有说所有云同步的远端地址都要 HTTPS。
- 浏览器版的文件面板只显示远程文件，没有本地文件列表；远程转发目标由容器所在网络拨出；不检查也不下载更新，升级要换镜像并保留数据卷。镜像以 uid 1000 运行，挂载主机目录时 `data` 目录须归 1000:1000 所有。页面不提供关联 Markdown 笔记、OpenSSH 配置同步、终端输出日志、ZMODEM/XMODEM/YMODEM/trzsz 传输、背景图、自定义外部编辑器，以及导入其他客户端会话文件这些桌面版功能。
- Mosh 会话在 SSH 完成认证后经 UDP 运行终端，没有 SFTP 文件面板、端口转发、远程监控、X11 或 ssh-agent 转发，也没有在服务器上运行的助手命令；需要这些功能时，官方建议该主机保持 SSH。
- Android ADB 依赖本机的 `adb` 程序，设备要开启 USB 调试并授权本机；无线地址要连上才可用。

## 参考

- [t8y2/motty 发布页 v0.5.24](https://github.com/t8y2/motty/releases/tag/v0.5.24)
- [t8y2/motty 发布记录 releases.atom](https://github.com/t8y2/motty/releases.atom)
- [t8y2/motty 仓库 README](https://github.com/t8y2/motty)
- [docs/remote-desktop.md：VNC 与 RDP 的能力与限制](https://github.com/t8y2/motty/blob/main/docs/remote-desktop.md)
- [docs/mosh.md：Mosh 终端说明](https://github.com/t8y2/motty/blob/main/docs/mosh.md)
- [官方文档：Docker 浏览器版](https://motty.page/en/docs/guides/docker)
- [官方文档：安装](https://motty.page/en/docs/guides/install)
- [官方文档：备份与同步](https://motty.page/en/docs/data/backup-and-sync)
- [官方文档：VNC](https://motty.page/en/docs/remote-desktop/vnc)
- [官方文档：串口、Telnet、ADB 与本地终端](https://motty.page/en/docs/connections/other-protocols)
