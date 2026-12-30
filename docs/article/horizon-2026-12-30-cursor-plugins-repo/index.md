---
title: "Cursor 开源 plugins 仓库：618 个插件，清单是一份 JSON"
description: "Cursor 公开 cursor/plugins，marketplace.json 列出 618 个插件，README 表格 607 行。附安装命令、github 与 playwright 的 MCP 清单原文，以及第三方插件自动合并条件。"
createTime: 2026/12/30 23:22:28
date: 2026-12-30
tags:
  - Cursor
  - 开源
  - 插件
---

# Cursor 开源 plugins 仓库：618 个插件，清单是一份 JSON

Cursor 在 GitHub 公开了 cursor/plugins 仓库，自述为面向流行开发者工具、框架和 SaaS 产品的官方插件集合。根目录的 `.cursor-plugin/marketplace.json` 列出 618 条插件记录，README 的表格有 607 行。以下按 12 月 30 日仓库默认分支 HEAD 的内容，整理两份清单的口径差异、目录结构、安装命令、两个 MCP 插件的配置，以及第三方插件自动合并的条件。

## 两份清单的口径差异

README 写明每个插件是仓库根目录里的独立目录，自带一份 `.cursor-plugin/plugin.json`，根目录的 `.cursor-plugin/marketplace.json` 列出全部插件。仓库另有 `scripts/` 下的校验脚本和 `.github/workflows/` 下的工作流。仓库页显示默认分支为 main、共 1,122 次提交；commits Atom 的最新一条是 12 月 29 日 20:19（UTC），releases Atom 没有任何发布条目。

根目录只有 17 个插件目录，`third_party/` 下有 601 条。README 表格的作者一栏写 Cursor 的 600 行，Eric Zakariasson 4 行，Lauren Tan、Dylan Gattey、Artlist 各 1 行。

表格第 6 列的 description 注明取自 marketplace，两边同名的记录里描述逐字一致；差别在数量：README 607 行，marketplace.json 618 条，有 12 个名字只出现在 marketplace.json 里（如 greenhouse、outlook、trello、wolfram），README 没有独有的名字。按 name 求交集，两边共有的名字有 606 个，各自的 `source` 路径全部相同。

[![marketplace.json 与 README 表格的条数对比](/imgs/horizon-2026-12-30-cursor-plugins-repo-fig1-counts.svg)](/imgs/horizon-2026-12-30-cursor-plugins-repo-fig1-counts.svg)

*图 1　12 月 30 日 23:00（北京时间）抓取的两份清单条数。第三格「两边同名的插件」按 name 求交集，共 606 个。*

README 的分类列有 Integrations、Productivity、Finance and Legal、Research、Developer Tools、Utilities 六种。`third_party/` 的 590 行里 Integrations 573 行，Productivity 10 行，Finance and Legal 5 行，Research 1 行；根目录的 17 行是 Developer Tools 16 行、Utilities 1 行。

marketplace.json 的大多数条目只有 `name`、`source`、`description` 三个字段，另有 10 条带 `minClientVersions`：9 条把 `cursor` 写成 `never`，只有 questrade 写 `3.13.0`，同时为 `grokbot` 与 `sand` 写了版本下限。

README 表格里有 51 行的 description 含 Grok 字样，marketplace.json 里有 50 条含 Grok，例如 finance 条目写明通过 Plaid 连接银行与投资账户，让 Grok 能回答余额、支出等问题。仓库里没有为这些客户端单列说明文档。

[![仓库目录与代表插件的组件](/imgs/horizon-2026-12-30-cursor-plugins-repo-fig3-layout.svg)](/imgs/horizon-2026-12-30-cursor-plugins-repo-fig3-layout.svg)

*图 2　四个代表插件目录与根目录 marketplace.json 各自存放的文件，按 README「Repository structure」一节的目录树和各目录的 plugin.json 绘制。*

## 安装命令与提交前检查

仓库 README 只描述仓库结构，安装命令写在各插件的 README 里。GitHub 集成与 Playwright 集成的 README 都在安装一节给出聊天框里的斜杠命令：

```text
/add-plugin github
```

```text
/add-plugin playwright
```

GitHub 插件的 README 另给了图形界面路径：Cursor Settings → Plugins，搜索 GitHub，点 Install，再填入 GitHub personal access token。README 列出的 PAT 权限有 Repositories、Issues、Pull requests、Actions，细粒度令牌还必须包含 Metadata；README 写明工具调用按所用令牌的权限执行，令牌暴露时应在 GitHub 设置里轮换或吊销。

仓库用于判断新第三方插件能否自动合并的脚本，README 示例是在仓库里对基准分支与 PR 的 head 提交做比较：

```sh
S=scripts/check-new-plugin-pr.mjs
node $S origin/main <head>
```

脚本原文的参数名是 `<base>` 与 `<head>`。前者是 main 的最新提交，README 的示例写作 `origin/main`；后者是 PR 的 head 提交。脚本只用 git 对象比较两者，不检出也不运行 PR 里的代码。注释写明符合条件时打印插件名并以 0 退出，否则列出每条原因并以 1 退出。Validate plugins 工作流在 `pull_request` 时用 Node.js 22 安装 ajv、ajv-formats 等依赖，运行 `scripts/validate-plugins.mjs`，另外几步是 node 测试与对 pstack 目录的校验。

## github 与 playwright 两个 MCP 插件的配置

两个集成插件的 `plugin.json` 里，`version` 都是 `1.0.0`，`license` 字段都是 MIT，`minClientVersions.cursor` 都是 `3.13.0`，`mcpServers` 都指向同目录的 `./mcp.json`。

github 的 `mcp.json` 原文件 13 行。`github` 这台服务器的 `type` 是 `http`，`url` 是 `https://api.githubcopilot.com/mcp/`，字段列表到 `headers` 为止，里面只有一项 `Authorization`：取值是 `Bearer` 加一个空格，再加插件变量 `${GITHUB_PERSONAL_ACCESS_TOKEN}`。令牌经这个请求头转发，原文件里没有其他字段。

github 的 `plugin.json` 把 `GITHUB_PERSONAL_ACCESS_TOKEN` 列为必填变量，类型为 string，说明文字提示从 GitHub 的设置页创建细粒度或经典 PAT，并选好 agent 要用的权限范围。该插件目录的 CHANGELOG 只有 1.0.0 一条初始发布记录，三条改动依次是加入指向上述 URL 的 github MCP 服务器、声明该变量、经 Authorization 头转发。

Playwright 插件对接的是 Microsoft 的 `@playwright/mcp` 包。它的 `mcp.json` 原文件 8 行，`mcpServers.playwright` 只有 `command` 与 `args` 两个字段：`command` 是 `npx`，`args` 是两元素数组 `["-y", "@playwright/mcp@latest"]`。这台服务器没有 `url` 与请求头，原文里 `-y` 与包名分作两项。

```json
"mcpServers": {
  "playwright": {
    "command": "npx",
    "args": ["-y",
      "@playwright/mcp@latest"]
```

Playwright 的 README 说明这是本机 stdio MCP，Cursor 以 `npx -y @playwright/mcp@latest` 启动它；运行 Cursor 的机器要装 Node.js 并让 `node` 在 PATH 里，`-y` 跳过 npx 的安装确认，避免 stdio 下卡在交互提示处。README 写明首次运行会下载 Playwright 的浏览器二进制，约需一分钟并需要网络访问，之后的运行复用缓存。

[![github 与 playwright 的连接方式](/imgs/horizon-2026-12-30-cursor-plugins-repo-fig2-mcp.svg)](/imgs/horizon-2026-12-30-cursor-plugins-repo-fig2-mcp.svg)

*图 3　两个集成插件 mcp.json 的连接方式与 plugin.json 的版本要求，取自仓库的 plugin.json、mcp.json 与 README。*

## README 写明的第三方插件自动合并条件

README 的 Auto-merging new third-party plugins 一节列出 `auto-merge-new-plugins.yml` 工作流不经人工审阅合并 PR 的条件，要求以下各条同时成立：

- PR 只在一个新的 `third_party/<name>/` 目录里加文件，并向 `.cursor-plugin/marketplace.json` 加一条条目、向 README 表格加一行，不改动其他文件或工作流。
- 新目录只含 `.cursor-plugin/plugin.json`、`mcp.json`、`README.md`、`CHANGELOG.md`、`LICENSE` 和 `assets/` 下的图片，不含符号链接和可执行文件。
- 插件没有 skills、rules、hooks、commands、agents，每个 MCP 服务器是固定的 `https://` 地址，而非本地命令。
- README 行的描述与 marketplace 条目一致，且 Validate plugins 工作流通过。
- 评审机器人在该 PR 的 head 提交上发布了 `plugin-review/tests` 这一 context 的 `success` 状态，且这是该 context 最新的状态。

README 写明其余情况（包括草稿）等待人工处理。评审机器人的做法是连接提交方的 MCP 服务器、列出工具并发起一次只读调用，然后在 head 提交上写入状态。

写状态需要对该仓库有写权限的账号，或装有 commit statuses 权限的 GitHub App，来自 fork 的贡献者无法自行提交。工作流还要求状态创建者的登录名在仓库变量 `PLUGIN_REVIEW_BOT_LOGINS` 里，该变量未设置时不会自动合并任何插件。README 给出的状态示例命令把路径写在 `gh api repos/cursor/plugins/statuses/<head-sha>` 一行，这里把它拆成了变量：

```sh
P=repos/cursor/plugins/statuses
gh api "$P/<sha>" \
  -f state=success \
  -f context=plugin-review/tests \
  -f description="<text>"
```

`description` 的说明文字在 README 原文中是示例，写的是连接成功、列出 12 个工具、只读调用通过。工作流注释写明它不检出也不运行 PR 里的代码，只读取 PR 的提交作为 git 对象，并在 main 分支的脚本上做检查。仓库根目录没有 LICENSE 文件（raw 地址返回 404），README 末尾标 MIT；插件目录内各自带有 LICENSE，例如 github 目录的是 MIT License。

## 参考

- [cursor/plugins 仓库 README](https://github.com/cursor/plugins/blob/main/README.md)
- [marketplace.json](https://github.com/cursor/plugins/blob/main/.cursor-plugin/marketplace.json)
- [github 插件 README](https://github.com/cursor/plugins/blob/main/third_party/github/README.md)
- [github 插件 plugin.json](https://github.com/cursor/plugins/blob/main/third_party/github/.cursor-plugin/plugin.json)
- [github 插件 mcp.json](https://github.com/cursor/plugins/blob/main/third_party/github/mcp.json)
- [github 插件 CHANGELOG](https://github.com/cursor/plugins/blob/main/third_party/github/CHANGELOG.md)
- [github 插件 LICENSE](https://github.com/cursor/plugins/blob/main/third_party/github/LICENSE)
- [playwright 插件 README](https://github.com/cursor/plugins/blob/main/third_party/playwright/README.md)
- [playwright 插件 plugin.json](https://github.com/cursor/plugins/blob/main/third_party/playwright/.cursor-plugin/plugin.json)
- [playwright 插件 mcp.json](https://github.com/cursor/plugins/blob/main/third_party/playwright/mcp.json)
- [auto-merge-new-plugins.yml](https://github.com/cursor/plugins/blob/main/.github/workflows/auto-merge-new-plugins.yml)
- [validate-plugins.yml](https://github.com/cursor/plugins/blob/main/.github/workflows/validate-plugins.yml)
- [scripts/check-new-plugin-pr.mjs](https://github.com/cursor/plugins/blob/main/scripts/check-new-plugin-pr.mjs)
- [scripts/validate-plugins.mjs](https://github.com/cursor/plugins/blob/main/scripts/validate-plugins.mjs)
