---
title: "RAGFlow 一夜合并 13 条提交：含 SDK 新过滤与 IMAP 附件导入"
description: "infiniflow/ragflow 的 main 分支在 12 月 31 日凌晨合并 13 个提交，涉及 SDK 块过滤、IMAP 附件导入、Word 与 XLS 解析。整理提交清单与官方 Go 版单进程部署要求。"
createTime: 2026/12/31 11:14:04
date: 2026-12-31
tags:
  - RAGFlow
  - 开源
  - Go
---

# RAGFlow 一夜合并 13 条提交：含 SDK 新过滤与 IMAP 附件导入

RAGFlow 是 infiniflow 开源的 RAG 引擎，当前以 Go 重写。北京时间 12 月 31 日上午，它的 main 分支在约一分钟内合并 13 个提交，涉及 SDK、解析器、同步器与 PDF 处理。本文按官方提交记录、README 与部署文档，整理这批改动和 Go 版的运行方式。

## 这次合并的 13 条提交

GitHub 的 main 分支提交订阅源显示，这 13 条提交的时间戳落在 2026-12-31T03:01:46Z 到 03:02:55Z 之间，约一分钟内，对应北京时间 11 点 01 分起。GitHub 只给出标题和提交时间，下面每条先列英文原标题，再写标题字面意思。

- `feat(sdk): filter document chunks by availability (#24458)`，按可用性筛选文档分块。
- `fix(sdk): validate pipeline_version_id in create_dataset`，创建数据集时校验该字段。
- `fix(sdk): accept explicit None for optional list filters (#24473)`，可选列表过滤参数接受显式 None。
- `fix(sdk): preserve shadowed keys`，可见部分为保留被遮蔽的键，后续内容因订阅源标题长度被截断。
- `fix(syncer): import IMAP attachments named only in Content-Type (#24472)`，导入只由 Content-Type 命名的 IMAP 附件。
- `fix(syncer): treat Google dailyLimitExceeded and RESOURCE_EXHAUSTED`，标题在此截断，可见部分是对这两个 Google 接口错误的处理。
- `fix(parser): keep footnotes and endnotes of Word documents (#24457)`，保留 Word 文档的脚注与尾注。
- `fix(parser): open XLS files whose workbook stream name is in capitals`，打开工作簿流名大写的 XLS 文件。
- `fix(parser): preserve UTF-16 documents containing replacement`，标题在 replacement 处截断，未显示完整。
- `fix(pdf): route ActualText Latin-1 corruption inside CJK runs to OCR`，标题在 OCR 之后截断。
- `fix(deepdoc): skip table boxes in NaiveVerticalMerge`，标题截断，可见部分是合并表格时跳过表格框。
- `fix(agent): compare large integers accurately in Switch conditions`，Switch 条件里准确比较大整数。
- `feat: animate tree disclosure chevrons (#24108)`，为树形展开箭头加动画。

同一订阅源里还列着当天更早的两条提交，分别在 02:13 与 02:26 UTC，一条同步 build.sh，另一条即上面最后一组 DeepDoc 表格修复，后者对应 `dev-20261231` 标签的说明。

## 这次变更加入的项目

[![RAGFlow README 的 Agent 工作流演示首帧](/imgs/horizon-2026-12-31-ragflow-go-13-commits-agentic-workflow.png)](/imgs/horizon-2026-12-31-ragflow-go-13-commits-agentic-workflow.png)

*图 1　官方 README 的演示动图「Agentic workflow demonstration」首帧，截图来自 infiniflow/ragflow 仓库。*

RAGFlow 的 README 把自己描述为开源 RAG 引擎，由统一的上下文引擎和预置 Agent 模板组成，可以把复杂数据转成面向 LLM 的上下文层。官方列出的关键能力包括：对非结构化文档的知识抽取；基于模板并可人工干预的分块；把文档或数据集编译成 Wiki、图谱、PageIndex、思维导图、时间线与 Skills 等产物的 Knowledge Compilation；按 Low 到 Ultra 四档思考深度调节的 Agentic Retrieval；带可追溯引用的回答，以及可配置 LLM 与 embedding 模型的 RAG 编排。

README 的最新更新栏写明，2026-12-07 发布 RAGFlow 1.1.0，2026-11-06 发布 1.0.0，更早的 rc1 在 9 月 29 日。官方发布说明页对 1.1.0 的摘要包括界面重设计、新增 MiniMax M3.1-Flash、MiniMax M4、Unlimited-OCR-2、PaddleOCR-VL-1.8 等模型支持、新增 12 家模型供应商和 3 家网页搜索供应商，以及加入独立的单进程模式以减少部署资源。1.0.0-rc1 的说明写明这一版用 Go 全面重写，消息队列从 Redis 迁到 NATS，缓存与检查点改用 Kvrocks。

## Docker 部署与健康检查

官方 README 给出的本地部署分 Docker 和源码两种，Docker 用于快速评估、集成测试与生产部署，源码用于开发调试。

- 起步配置建议 4 核 CPU、16 GB 内存、50 GB 可用磁盘，实际需求随文档引擎、数据量、解析任务和并发变化。
- 需要 Docker 24.0.0 及以上、Docker Compose v2.26.1 及以上。
- 默认文档引擎是 Elasticsearch，需把宿主机 `vm.max_map_count` 调到至少 262144；改用 Infinity 时通常不需要。
- 默认镜像 `infiniflow/ragflow:v1.1.0`，`.env` 还列出华为云与阿里云的镜像源写法。

```bash
# 1 切到 v1.1.0 标签
cd ragflow/docker
git checkout v1.1.0
F=docker-compose.yml
docker compose -f $F up -d
```

README 启动步骤的第二步是 `cd ragflow/docker`，第三步是 `git checkout v1.1.0`，第四步启动服务时把 compose 文件名改成变量 F 传入，避免单行超过代码区宽度。第一步克隆仓库的原文是 `git clone https://github.com/infiniflow/ragflow.git`，在仓库根目录执行即可，在文章里不单独成行。如果默认仓库拉取镜像失败，`.env` 给出的镜像源是 `registry.cn-hangzhou.aliyuncs.com/infiniflow/ragflow:v1.1.0` 与华为云 `swr.cn-north-4.myhuaweicloud.com` 下的对应地址，标签保持 v1.1.0。启动后官方给的检查命令如下，返回 HTTP 200 即 API 可用，默认配置下浏览器打开服务器 IP 即可省略端口 80。

```bash
U=http://localhost
curl -f $U/api/v1/system/healthz
docker logs --tail 50 ragflow-cpu
```

健康检查的官方原句是 `curl -f http://localhost/api/v1/system/healthz`，第一行是官方健康检查命令，为了让每行放进代码区，把主机地址放进变量 U 后拼接，请求路径不变；若改了 `SVR_WEB_HTTP_PORT`，主机地址要带上改后的端口。启动失败时用第二条命令看容器日志。

默认镜像不含 embedding 模型。`.env` 注明启用本地 embedding 服务要把 `COMPOSE_PROFILES` 里的 `tei-cpu` 或 `tei-gpu` 解开注释，默认模型 Qwen/Qwen3-Embedding-0.6B，加载需要 25GB 内存或显存。

## Go 进程与依赖服务的分工

[![RAGFlow README 的系统架构图](/imgs/horizon-2026-12-31-ragflow-go-13-commits-ragflow-structure.jpg)](/imgs/horizon-2026-12-31-ragflow-go-13-commits-ragflow-structure.jpg)

*图 2　官方 README 的系统架构图，画有 Admin、API、Ingestion、DeepDoc 等模块与接入方向；图中 Ingestion 等名称沿用自早于 Go 重写的版本，实际进程划分以 docker/README 为准。*

[![Go 版单进程部署的组成部分](/imgs/horizon-2026-12-31-ragflow-go-13-commits-fig1-stack.svg)](/imgs/horizon-2026-12-31-ragflow-go-13-commits-fig1-stack.svg)

*图 3　按 README 与 docker/README 整理的默认组成。文档引擎可在 .env 更换，图中列出默认值。*

docker/README 写明，开源版镜像在单个 `bin/ragflow_server` 进程里跑全部服务：数据库迁移，启动 Admin 并初始化超级用户，启动 API，再并行运行 Ingestor、Syncer 与 Chatter。入口脚本渲染配置、启动 nginx，并把服务参数原样透传，不需要选择服务的开关。DeepDoc 推理在进程内执行，不另起独立服务；DeepDoc 的版面分析、OCR 与表格识别在 1.0 开源版里用 CPU 推理。

README 的源码部署章节与此对应。Docker Compose 默认带起 Elasticsearch、MySQL、MinIO、Kvrocks、NATS 与 ClickHouse，其他文档引擎和元数据库通过 `.env` 切换。DeepDoc 模型、cl100k 词表与 embedding 分词器资源由 `download_dev_deps.py` 下载到仓库，Go 服务从仓库根目录启动时自动找到，换目录启动则需设 `DEEPDOC_MODEL_DIR`。完整源码流程要先装 Go 1.27、Clang 20、LLD 20、CMake 4.0 以上和 PCRE2 开发文件，执行 `uv run tools/scripts/download_dev_deps.py`，再 `./build.sh --all`，用 `docker compose` 拉起依赖后运行 `./bin/ragflow_server`。`go.mod` 声明的版本为 go 1.27.4，pyproject.toml 的版本号是 1.1.0，许可证为 Apache-2.0。

## 官方注明的限制与注意事项

官方文档里明说的限制集中在以下几处，均出自 README、docker/README、源码启动文档与发布说明。

- 平台：docker/README 与源码启动文档都写明 macOS 暂不受 Go 后端支持，Docker 部署用 Linux x86-64 主机，预构建镜像从 v1.0.0 起另有 Linux ARM64 版本；源码构建用的原生 ONNX Runtime 归档只面向 Linux x86_64，启动用的打包 Infinity 分析器需要 Linux ARM64 或带 AVX2、FMA3 的 x86-64-v3 CPU。
- 默认端口：Nginx 对外 80 与 443，Go API 为 9380，Admin 为 9381，MCP 可选监听 9382；ES 对外 1200，MySQL 3306，MinIO 9000 与 9001，Kvrocks 6379，NATS 4222，ClickHouse 9900 与 8123。`MEM_LIMIT` 默认 8,073,741,824 字节，约 7.52 GiB，是单容器的上限。
- 默认密码：`.env` 顶部列出 Elasticsearch、MySQL、MinIO 等的默认口令，docker/README 要求在 Admin 服务可被其他主机访问前改掉 `ADMIN_DEFAULT_PASSWORD`。该值只在创建首个超级用户时生效，之后修改不会改变已有账号的密码；Admin 端口 9381 默认发布到宿主机。
- 凭证加密：`RAGFLOW_CONNECTOR_KEY` 默认不设置，数据源连接器凭证以明文存储；设置后迁移会加密已有凭证，密钥丢失则凭证无法读取，需要在连接器更新 API 里重新填写。
- 升级：发布说明称从 v0.27.2 升到 1.0.0-rc1 的迁移不可逆，升级前要备份全部数据，旧部署须已是 v0.27.2；Go 实现不再支持已弃用的 API，Python SDK 不受影响。v1.0.0 的升级说明写明 rc3 数据完全兼容、可直接升级，v0.27.2 的数据迁移在容器启动时自动执行，早于 v0.27.2 的版本需按文档迁移。
- 已知问题：v1.0.0-rc1 发布说明列出的已知问题包括 DeepDoc 只支持 CPU 环境、本地沙箱不再支持、Team/Me 权限模型尚未支持。
- 发版标签：12 月 31 日的提交同时生成了 `dev-20261231` 标签，标题是「fix(deepdoc): skip table boxes in NaiveVerticalMerge to preserve per-…」，GitHub Releases 页把 `nightly` 标为 Pre-release，`v1.1.0` 标为 Latest，`.env` 与 README 仍指向 v1.1.0。

## 参考

- [infiniflow/ragflow README](https://github.com/infiniflow/ragflow/blob/main/README.md)
- [infiniflow/ragflow main 分支提交记录](https://github.com/infiniflow/ragflow/commits/main)
- [infiniflow/ragflow Releases](https://github.com/infiniflow/ragflow/releases)
- [docker/README.md](https://github.com/infiniflow/ragflow/blob/main/docker/README.md)
- [docker/.env](https://github.com/infiniflow/ragflow/blob/main/docker/.env)
- [Launch Service from Source](https://github.com/infiniflow/ragflow/blob/main/docs/develop/launch_ragflow_from_source.md)
- [构建 Go Docker 镜像与平台支持](https://github.com/infiniflow/ragflow/blob/main/docs/develop/build_docker_image.mdx)
- [RAGFlow 官方发布说明](https://ragflow.io/docs/release_notes)
- [Agent 插件清单](https://github.com/infiniflow/ragflow/blob/main/.agents/plugins/marketplace.json)
