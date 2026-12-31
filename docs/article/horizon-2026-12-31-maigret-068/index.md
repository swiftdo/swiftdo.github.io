---
title: "Maigret 0.6.8：在线站点超 3.1 万，误报率 0.17%"
description: "12 月 31 日发布的 maigret 0.6.8 把启用站点从 10,335 个扩到 3.1 万以上，新增 8 个引擎与 --confidence 置信度标注，PDF 报告改为可选安装，Web 界面可选密码。"
createTime: 2026/12/31 23:38:40
date: 2026-12-31
tags:
  - Maigret
  - OSINT
  - Python
---

# Maigret 0.6.8：在线站点超 3.1 万，误报率 0.17%

Maigret 是一个按用户名在大量网站排查账号的 Python 命令行工具。北京时间 12 月 31 日下午，作者 soxoj 发布 maigret 0.6.8：发布说明称启用站点从 0.6.7 的 10,335 个增至 3.1 万个以上，随机用户名误报率 0.17%，并新增置信度标注、8 个站点引擎和 Web 界面密码选项。

## 0.6.8 的变更

官方发布说明与 CHANGELOG 的 0.6.8 条目日期为 2026-12-31，列出以下几项。

- 启用站点数。发布说明称在线站点超过 31,000 个，0.6.7 为 10,335 个。
- 新增 8 个引擎，分别是 MyBB、Discuz!、PeerTube、Misskey、DLE、Chevereto、Invision Community 和 SMF。
- 误报率。随机用户名上的误报率为 0.17%，测定日期为 12 月 25 日。检测改为只认真实资料页才有的特征，并停用失效站点与只给登录页的站点，停放域名、机器人验证页和登录页不再算作找到账号。发布说明注明，该数字与 0.6.7 的统计口径不可比。
- 置信度标注。新增 `--confidence` 参数，按证据强度给找到的账号标上 `high`、`medium` 或 `low`。
- PDF 报告改为可选安装，命令为 `pip install 'maigret[pdf]'`。发布说明称默认安装因此减少 11 个依赖包。
- Web 界面可选密码。设置环境变量 `MAIGRET_WEB_PASSWORD` 后，Web 界面会要求输入密码，该功能默认关闭。
- 退出码。一次没有检查任何站点的搜索，退出码从 0 改为 2。
- 中断保留。按 Ctrl+C 中断时，已检查部分的报告会保留。
- 代理。扫描发出的每条请求现在都经过 `--proxy`，从 Web 界面发起的扫描同样遵循代理参数。

## 发布版本、许可证与文件

PyPI 上 maigret 0.6.8 于 12 月 31 日 09:05 UTC 上传，GitHub Releases 的 v0.6.8 标签页显示发布时间 09:05:10 UTC，releases.atom 记录 09:08:07 UTC。发布页没有标注预发布字样。

项目位于 soxoj/maigret 仓库，pyproject.toml 写明版本 0.6.8、许可证 MIT，要求 Python 3.10 及以上，PyPI 页面的元数据同样为 `>=3.10,<4.0`，官方安装文档推荐 Python 3.11。README 写明开源版采用 MIT 许可证，可免费用于商业用途，同时注明站点检查会随时间失效，需要持续维护。

官方 sites.md 的数据更新于 2026 年 12 月 31 日，写明支持 32,773 个站点，其中 31,753 个处于启用状态。检查类型里 66.39% 依赖页面文本标记，32.66% 只看状态码，0.95% 看响应跳转地址。

[![Maigret AI 分析模式的终端动图首帧](/imgs/horizon-2026-12-31-maigret-068-ai-analysis-frame.png)](/imgs/horizon-2026-12-31-maigret-068-ai-analysis-frame.png)

*图 1　README 中 `--ai` 模式终端录屏的首帧，画面显示对 511 个站点开始搜索。动图原图出自 soxoj/maigret 官方 README。*

## 安装与最小用法

README 与官方安装文档列出的前置条件是 Python 3.10 或更高版本以及 pip，初次运行需要联网访问被检查站点，无需 API key。官方安装文档另列 pipx 或 uv 的隔离安装方式与 Linux 的 Snap 包，v0.6.8 的发布资产里附有 Windows 可执行文件 maigret_standalone.exe。

```bash
pip install maigret
maigret YOUR_USERNAME
```

默认只检查流量排名前 500 的站点。加 `-a` 扫描全部站点，用 `--tags` 按类别或国家代码筛选；官方文档写明这些标签是站点分类与两位国家代码，并非语言代码。

```bash
maigret user --html
maigret user --json ndjson
maigret user --csv
maigret user --tags photo,dating
maigret user --confidence
maigret user -a \
  --timeout 60 --retries 2
```

`--confidence` 在终端里给每条找到的账号加上前缀，依次是 `[conf high]`、`[conf medium]` 或 `[conf low]`。官方文档说明，JSON 报告无论是否加该参数，都会把置信度写进结果字段 `status.confidence`。该等级描述的是证据强弱，并非概率：多数站点同时有资料标记与“查无此人”标记，只凭状态码判定的站点在提取到资料数据时才会标为 high。官方文档还写明 low 不等于假，high 也可能指向同名者。

面向脚本或自动化调用，README 建议请求机器可读的报告并读取文件，而非解析终端输出：

```bash
maigret user -J ndjson -fo ./out
maigret user -J ndjson -fo ./out \
  --no-color --no-progressbar \
  --print-errors
```

官方文档写明用户名以位置参数传入，没有对应的 `--username` 选项；默认超时 30 秒，临时失败的请求默认尝试一次，并发连接默认 100，三项分别可用超时、重试、最大连接数参数调整。Web 界面用 `maigret --web 5000` 启动，随后在浏览器打开本地 5000 端口（`127.0.0.1:5000`）。

## 官方注明的依赖变更与限制

本版 Notes 一节还列出多处行为变化，其中几条会改变既有用法：

- curl-cffi 被限制在 `>=0.16,<0.17.1`。发布说明写明 0.17.1 会让使用 TLS 指纹的站点更常触发验证，发行版暂时应保留 0.17.0。
- 不再读取 `~/.netrc`。若代理密码存在该文件里，需要改写进代理 URL。
- 当前目录的 settings.json 不能再修改 `db_update_meta_url` 与 `openai_api_base_url`，这两项要写进 `~/.maigret/settings.json`。
- 非法参数值（未知的 `--site`、`--tags`，格式错误的代理地址，或 settings.json 里的网关地址）会在启动时直接中止。
- `--xmind`、`--graph` 与 PDF 报告在缺少可选依赖包时，会在搜索开始前报错退出。

其余限制散见 README、官方文档与仓库的 TROUBLESHOOTING.md：

- PDF 报告依赖系统级图形库。官方安装文档给出的依赖链是 xhtml2pdf、svglib、rlPyCairo、pycairo 到 libcairo2，因此 PDF 支持被放进 `maigret[pdf]` 可选包；不装该包运行 `--pdf` 会打印警告并继续，其他格式不受影响。
- 站点数据库每次运行会从 GitHub 检查更新，24 小时内只查一次；有新版本时下载到 `~/.maigret/data.json` 替代内置库，离线或下载失败则退回内置库。
- 部分站点有反爬拦截。仓库 TROUBLESHOOTING.md 写明托管机房或云服务器 IP 常被 403 拦截，建议换网络、提高超时、降低并发或改用住宅代理；多数公共 WAF 也会拦截 Tor 出口，走 Tor 时出错项会比住宅线路更多，错误会显示为 UNKNOWN。
- `--ai` 模式需要设置 `OPENAI_API_KEY`，或在 settings 里改接口地址，把整理后的搜索结果发给模型生成摘要。
- 递归搜索默认开启，用账号页面里出现的其他用户名继续搜索，可用 `--no-recursion` 关闭。
- README 的免责声明写明工具仅用于教育与合法用途，使用者需自行遵守所在地法律。
- README 的商用说明写明站点检查会随时间失效、需要维护，另提供付费的私有数据库与用户名检查 API。

[![maigret 0.6.8 启用站点与误报率的官方口径](/imgs/horizon-2026-12-31-maigret-068-fig1-coverage.svg)](/imgs/horizon-2026-12-31-maigret-068-fig1-coverage.svg)

*图 2　官方发布说明与 sites.md 给出的两组数字：启用站点从 0.6.7 的 10,335 个增至 31,753 个；随机用户名误报率 0.17%，测定于 12 月 25 日。*

[![置信度等级的判定依据与用法](/imgs/horizon-2026-12-31-maigret-068-fig2-confidence.svg)](/imgs/horizon-2026-12-31-maigret-068-fig2-confidence.svg)

*图 3　官方文档对 confidence levels 的定义：high、medium、low 三档分别依据提取到的资料数据、页面标记，以及仅有状态码时的判断。*

## 参考

- [soxoj/maigret GitHub 仓库](https://github.com/soxoj/maigret)
- [README（英文）](https://github.com/soxoj/maigret/blob/main/README.md)
- [CHANGELOG 0.6.8](https://github.com/soxoj/maigret/blob/main/CHANGELOG.md)
- [Releases v0.6.8](https://github.com/soxoj/maigret/releases/tag/v0.6.8)
- [官方站点数据库 sites.md](https://github.com/soxoj/maigret/blob/main/sites.md)
- [pyproject.toml](https://github.com/soxoj/maigret/blob/main/pyproject.toml)
- [TROUBLESHOOTING.md](https://github.com/soxoj/maigret/blob/main/TROUBLESHOOTING.md)
- [官方文档：Confidence levels](https://maigret.readthedocs.io/en/latest/features.html#confidence-levels)
- [官方文档：Installation](https://maigret.readthedocs.io/en/latest/installation.html)
- [官方文档：Command-line options](https://maigret.readthedocs.io/en/latest/command-line-options.html)
- [官方文档：Settings](https://maigret.readthedocs.io/en/latest/settings.html)
- [PyPI：maigret](https://pypi.org/project/maigret/)
