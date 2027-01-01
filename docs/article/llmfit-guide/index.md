---
title: "llmfit：本地大模型选型工具，挑模型、算显存、测速度"
description: "llmfit 是本地大模型选型工具：探测本机硬件，从数百个模型里挑出装得下、跑得动的那一个，还能反推所需显卡、预算硬盘与实测速度；附优缺点及与同类工具的分工对比。"
createTime: 2027/01/01 21:05:00
date: 2027-01-01
tags:
  - llmfit
  - 本地大模型
  - 开源工具
---

# llmfit：本地大模型选型工具，挑模型、算显存、测速度

在自己机器上跑开源大模型，第一步常是赌局。挑个 14B 的量化版下载二十多 GB，加载时才发现显存溢出；退到小模型，又嫌它答得笨或跑得慢。llmfit 把这一步变成查表：它探测本机 CPU、内存、显卡和加速后端，从内置目录里算出哪些模型装得下、该用哪档量化、大概能跑多快，再按分数排好。

它只做选型规划。**模型权重和推理仍然交给 Ollama、llama.cpp、MLX、LM Studio 或 vLLM**，llmfit 自己不加载模型，也不启动集群。

[![从硬件探测经模型匹配到 TUI、CLI、Web 三种出口，再落到挑模型、实测与集群规划](/imgs/llmfit-what-it-does.png)](/imgs/llmfit-what-it-does.png)

*图 1　沿四段依次读：它读到哪些硬件、匹配怎么算、从哪种界面拿结果、最后能落到什么动作。*

## 这台机器能跑什么，该下哪个量化

不带参数运行 `llmfit`，进交互式 TUI。顶部是探测到的硬件，下面是一张几百款模型的打分表，列出分数、预估 tok/s、推荐量化、运行模式、内存占用和用途分类。按 `Enter` 看单个模型详情，按 `d` 直接下载。

```sh
llmfit
llmfit fit --perfect -n 5
```

读表先看两列：**Fit 等级**和**推荐量化**。官方 `how-it-works.md` 把 Fit 定义成模型所需内存除以内存池可用量，≤60% 为 Perfect，≤85% 为 Good，≤98% 为 Marginal，超过 98% 判 Too Tight。停在 98% 是给内存分配器留碎片余量。工具会沿量化阶梯往下找，直到某一档装进当前显存和内存。

[![量化阶梯逐档下降，右侧为四维打分与四档内存占用率阈值](/imgs/llmfit-how-it-picks.png)](/imgs/llmfit-how-it-picks.png)

*图 2　两栏对应先后两步：先找到装得下的量化档位，再看装得下的里面谁排前面；四档阈值按内存池占用率划分。*

这个等级有两个前提，直接决定会不会白下。估算默认按 8192 token 上下文计算，喂几万字长文档时 KV cache 会成倍膨胀，表上的 Perfect 到真实加载时可能直接失败。内存按探测到的总量算，不扣其他进程已经占掉的部分，开着浏览器和 IDE 时余量比表里更小。拿不准就把上下文调大再算一次，或者留够余量选低一档量化。

装得下的里面谁排前面，由用途权重决定。llmfit 把质量、速度、适配度、上下文四项加权：Chat 给速度 0.35，Reasoning 给质量 0.55。表里的 `◆` 是最佳权衡模型，没有别的模型能同时在质量、速度和内存三项上压过它，拿不定主意先从这个标记里挑。按 `s` 还能切到 `Qual+`、`Speed+`、`Room+`，分别偏质量、偏速度、给别的程序留内存。

```sh
llmfit recommend --json --use-case coding --limit 3
llmfit search "qwen3 8b"
llmfit info Qwen/Qwen3-32B
```

`info` 用来核对单个模型：它为这个模型选了哪档量化、估算依据是什么、本机该用什么命令验证，都会展开。筛选按键有 `/` 按名称或参数量搜索、`f` 只留装得下的档位、`U` 按用途筛、`R` 只看 llama.cpp、MLX 或 vLLM 能跑的，`D` 管理下载目录和历史。

## 预估的 tok/s 能不能信

同一列速度数字，来源可能差很远。llmfit 在 `Conf` 列标了五级：`local` 本机实测、`comm` 同硬件社区实测、`calib` 校正后公式、`est` 纯公式、`n/a` 无数据。匹配到社区实测时显示 `✓`，`info` 会打印 Estimate Basis，把公式用的带宽和效率参数摊开。

早期版本用静态 JSON 提供数据、估算被质疑失准，是 1.0 改造的起因，维护者在 Discussion #708 承认了这一点。1.0 改为启动时花约 100 ms 实测本机内存带宽，替掉原先写死的 50 GB/s，并加了每周 CI 回放社区实测：维护者发布说明给出的中位 estimated/measured = 0.87，偏差超 2× 判构建失败（维护者口径）。

改造之后偏差仍在。GitHub issue #1483 报告 Radeon 890M 统一内存上 gpt-oss-20b 估 53.8 tok/s、实测约 28 tok/s，估算值甚至超过工具自己测出的带宽上限（单次用户 issue 报告）。表里的速度以单请求生成吞吐为主，并发排队和首字延迟不在估算范围内。

所以别把 `est` 行当承诺。选中模型后跑一次 `llmfit bench` 拿本机实测；TUI 里按 `I` 可批量测本地服务的 TTFT 和 tok/s，按 `b` 看同硬件用户的社区实测榜，按 `r` 从正在运行的 Ollama、llama.cpp、MLX、LM Studio 或 vLLM 刷新已安装模型，按 `a` 只看已安装。自己的实测加 `--share` 能以 PR 回捐给社区。

```sh
llmfit bench --all
llmfit bench --share
```

## 想跑某个模型，得配什么硬件

TUI 里选中模型按 `p`，或用命令行 `llmfit plan`，计算方向就反过来了。输入上下文长度、量化格式和目标速度，它给出最低与推荐的显存、内存、CPU 核数，还列出可行路径和升级差值。比如想让 4B 模型在 8192 上下文下跑到 25 tok/s，命令一跑就知道现有机器差多少，是加内存能解决，还是得换显卡；买新卡、配迷你主机之前先用它倒推一遍，比照着模型卡上的参数猜靠谱。

```sh
llmfit plan "Qwen/Qwen3-4B-MLX-4bit" \
  --context 8192 --target-tps 25 --json
```

同一个思路还能反过来用：换卡前先看目标配置能跑什么。用 `--memory`、`--ram`、`--cpu-cores` 覆盖探测值，整张表按目标硬件重算，不必等机器到手再装一遍。虚拟机、显卡直通或 `nvidia-smi` 失灵导致探测认错时，也靠这组参数纠正。TUI 里按 `S` 做同样的事，顶部出现 `SIM` 徽标，按 `Ctrl-R` 恢复真实硬件。

```sh
llmfit --memory=24G --ram=64G --cpu-cores=8 fit
llmfit --memory=24G --cli
```

Apple Silicon 这类统一内存机器上，`--ram` 会连带更新显存；只想单独改显存就用 `--memory`。

## 顺手还能做的几件事

下之前算一笔硬盘账：`llmfit storage --keep 3` 按想保留的模型数估算 SSD 容量，`--selection largest` 看最占地方的组合，`--os-reserve`、`--scratch`、`--headroom` 留出系统和临时空间。

```sh
llmfit storage --keep 3 --selection largest --json
```

`llmfit recommend --json` 可以直接喂给脚本或 Agent。`llmfit serve` 起一个 REST API 和 Web 控制台，`/api/v1/system` 返回节点硬件，`/api/v1/models/top` 返回这台机器上最合适的几个可运行模型；官方也提供多架构 Docker 镜像 `ghcr.io/alexsjones/llmfit`。

```sh
llmfit serve --host 0.0.0.0 --port 8787
curl -G http://localhost:8787/api/v1/models/top \
  -d limit=5 -d min_fit=good
```

机器多起来后还有集群模式：`cluster init --kubernetes` 或 `--ray-url` 读空闲 GPU，`cluster plan <家族>` 和 `cluster place -w ...` 算 vLLM 的张量并行、流水线并行、副本数与并发会话数。它只出规划，不往集群下发启动指令，而且仍标为 preview，`cluster init` 只在执行那一刻取一次快照，多节点互联和每卡运行时开销未校准，官方要求把多节点 tok/s 当理论上限读。

[![六类使用场景分别对应 llmfit、recommend、plan、内存覆盖、storage 与 serve 六条入口](/imgs/llmfit-use-cases.png)](/imgs/llmfit-use-cases.png)

*图 3　按自己的念头找到对应命令，右侧是返回值；实测与集群规划两条延伸路径放在底部。*

## 优点与缺点

优点集中在三处：硬件参数本地自动探测，覆盖 CUDA、Apple Silicon、ROCm、oneAPI，不用手抄显卡型号或量化系数；挑模型和反推硬件两个方向都能算，装机前后都用得上；从筛选、下载、实测到 JSON 输出是一条链，不必换掉正在用的推理程序。

剩下的边界要记牢。质量分是规则加权，按参数量分档、叠加模型家族和新旧程度，再按量化损失扣分，`bench` 测的只是速度。想比较装得下的里面谁更聪明，得看外部榜单或自己出题试。模型目录编译时嵌进二进制，新模型要等 llmfit 升级才进得来。

## 和同类工具比，差在哪

同类工具回答的问题不同，按层看最清楚。

[![按选型规划、单文件校验、推理运行三层拆开 llmfit、whichllm、CanIRun.ai、llama-fit-params、gguf-parser 与各类运行时的分工](/imgs/llmfit-vs-alternatives.png)](/imgs/llmfit-vs-alternatives.png)

*图 4　先看自己卡在哪一层，再看同层工具的差别；层与层之间多是配合。*

#### 同样做选型：llmfit、whichllm、CanIRun.ai

最容易纠结的是 llmfit 与 whichllm。两者都探测本机，llmfit 答「这台机器装得下什么、还差多少硬件」；whichllm 是 Python CLI，按 Artificial Analysis 与 LiveBench 的合并榜单排序，可切编程、数学、视觉等 profile，给 8 tok/s 以下的方案扣分，还会把 MoE 专家放进系统内存、给出 `llama-server` 的 `--n-cpu-moe` 参数，用 `whichllm run` 直接下载开聊。它更偏「装得下的里面哪个值得跑」。两者的质量权重都带主观取舍，谁排第一都得自己验。

CanIRun.ai 是零安装的网页入口，浏览器侧检测硬件，给 55 款以上精选模型打 S 至 F 等级；判适配靠 GPU 型号查规格表，读不到真实空闲显存，适合买前比机器或快速看一眼。

#### 已经选定某个 GGUF 文件

已确定某个 GGUF 文件时，运行时的答案更准：`llama-fit-params` 按真实空闲显存自动缩上下文、分配卸载层数并打印 `llama-server` 参数；`gguf-parser` 分块读远程 GGUF 元数据，不下载完整文件就能估算内存分配，官方称通常相差约 100 MiB。

LM Studio、Jan、Ollama 也会给粗粒度的 fit 提示，但它们才真正加载权重、分配 KV cache 并生成 token。顺序是先拿 llmfit 做减法，再交给运行时加载和实测。

按场景挑：

- 已有机器，想筛模型、算升级：llmfit
- 筛完想按真实榜单再挑一个，并直接开聊：加 whichllm
- 买前比机器，或图零安装：CanIRun.ai
- 只核对一个具体 GGUF 怎么放：llama-fit-params 或 gguf-parser
- 真要聊天或起服务：Ollama、LM Studio 或 vLLM

## 怎么装上开始用

Homebrew、WinGet、Scoop、MacPorts、uv 和预编译二进制都有，选一条：

```sh
brew install AlexsJones/llmfit/llmfit
curl -fsSL https://llmfit.axjns.dev/install.sh | \
  sh -s -- --local
uvx llmfit
```

第一行是 macOS 与 Linux 的预编译包，接着两行免 sudo 装到 `~/.local/bin`，最后一行不安装直接跑一次。先跑 `llmfit doctor` 确认硬件没认错，再进 TUI 挑模型、用 `info` 核对、下载后 `bench` 验一次真实速度，省得白下二十多 GB。

## 参考

- [llmfit README.zh.md](https://github.com/AlexsJones/llmfit/blob/main/README.zh.md)
- [llmfit CLI 与自动化](https://github.com/AlexsJones/llmfit/blob/main/docs/cli.md)
- [llmfit TUI 指南](https://github.com/AlexsJones/llmfit/blob/main/docs/tui.md)
- [llmfit How it Works](https://github.com/AlexsJones/llmfit/blob/main/docs/how-it-works.md)
- [llmfit Benchmarking Guide](https://github.com/AlexsJones/llmfit/blob/main/docs/benchmarking.md)
- [llmfit Cluster Mode](https://github.com/AlexsJones/llmfit/blob/main/docs/cluster.md)
- [llmfit 1.0 发布说明（Discussion #708）](https://github.com/AlexsJones/llmfit/discussions/708)
- [whichllm README](https://github.com/Andyyyy64/whichllm/blob/main/README.md)
- [CanIRun.ai README](https://github.com/midudev/canirun.ai/blob/main/README.md)
- [llama.cpp fit-params README](https://github.com/ggml-org/llama.cpp/blob/master/tools/fit-params/README.md)
- [gguf-parser-go README](https://github.com/gpustack/gguf-parser-go)
