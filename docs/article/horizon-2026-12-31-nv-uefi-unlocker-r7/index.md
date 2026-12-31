---
title: "nv-uefi-unlocker 2.3.0-rc7：整组 GPC 解锁并入主线"
description: "physicsdolphin/nv-uefi-unlocker 发布 v2.3.0-rc7 预发布，把 Turing 整组 GPC 两段式 FLR 解锁写入主线。整理官方发布说明里的提交链路、tx.ini 配置、制盘方式与实证范围。"
createTime: 2026/12/31 09:10:41
date: 2026-12-31
tags:
  - nv-uefi-unlocker
  - 显卡
  - 开源
---

# nv-uefi-unlocker 2.3.0-rc7：整组 GPC 解锁并入主线

nv-uefi-unlocker 是 physicsdolphin 开源的 UEFI 预驱动 NVIDIA 显卡工具，在驱动加载前修改寄存器与 fuse-shadow，从 U 盘启动，断电即复原。项目在 2026 年 12 月 30 日发布预发布版 v2.3.0-rc7，把 Turing 整组 GPC 两段式解锁并入主线。以下按官方发布说明、issue #415 与仓库文档，整理这次变更、提交链路、配置方法和官方注明的范围。

## 这次预发布改了什么

v2.3.0-rc7 是 v2.3.0-rc6 之后的增量预发布，GitHub 标记为 Pre-release，最新稳定版仍是 12 月 7 日发布的 v2.2.1。核心变更是一项：支持 PCIe FLR 的 Turing 显卡，可以用两段式流程尝试回收整行被屏蔽的 GPC，覆盖 TU102、TU104、TU106、TU116、TU117。发布说明写明，除 issue #415 的外部单卡实证与本机 TU106 负控外，其余 Turing 整 GPC 解锁仍是逐卡候选。

整 GPC 层由新键 `gpc_unlock` 控制，可写显式 `GPCx` 列表或 `all-off`，`+def`、`:def` 等后缀会被拒收。`all-off` 自动选中 `STATUS_OPT_GPC` 关闭、且 TPC 行不是全 `[DEF]` 的整行 GPC。GPC 层只清所选 GPC 及对应 PES 的目标位，保留工厂 `[DEF]`，不写任何 TPC shadow。TPC 层随后独立解析，标准全开配对是 `gpc_unlock = all-off` 加 `tpc_unlock = all-off`；只给 `gpc_unlock` 不给 TPC 层，目标 GPC 零个可用 TPC，会触发 `GpcWithoutTpc` 回滚。

除整 GPC 外，rc7 还合入 4 项修复：多根端口 ReBAR 与 GPU-SBR 同设备其他 PCI 功能的断连保护（#411）；无核显单卡机上 GOP 句柄为零时按 8 次、每次 250 毫秒有界重试（#425）；ACPI `_OFF` 根端口按总线号精确锚定，存在歧义就拒绝（#409）；Linux `diag-unlock.py` 的 Ampere 判定报告修复（#412 等）。`ssdiag` 升至 0.9.14，其余改动见发布说明。

## 两段式提交链路

发布说明解释了两段式绕不开的原因。更早的 T10 负结果显示，`GR_TOPO` 与 `RING_ENUM_GPC` 是复位或 DevInit 时锁存的结果寄存器，主机写、PRI ring 重枚举命令都无法原地改写。issue #415 的关键发现是：PCIe FLR 会保留软件覆盖态（`EN_SW_OVERRIDE=1` 与 fuse-shadow 覆盖值），同时让 VBIOS 的 GFW 与 DevInit 重新执行，按改好的影子重新枚举整组 GPC。

[![TU10x 整组 GPC 解锁的提交链路](/imgs/horizon-2026-12-31-nv-uefi-unlocker-r7-fig1-pipeline.svg)](/imgs/horizon-2026-12-31-nv-uefi-unlocker-r7-fig1-pipeline.svg)

*图 1　v2.3.0-rc7 发布说明记载的 TU10x 提交链路。TU11x（GTX 16 与 CMP 30HX）走标准 post-Gen3 FLR，跳过第 4 步。*

TU10x（RTX 20 系）的流程分五步：编辑 GPC、PES、TPC 影子并读回；复原原厂签名并发起 FLR；post-FLR 复核 `STAT_GPC`、`RING_ENUM_GPC`、`GR_TOPO`、PES、TPC 等读回；Pass 2 二次点火；回写 ReBAR 相关寄存器并重放 Quadro 覆盖。TU11x 沿用 rc6 的 clean post-Gen3 FLR，不需要 Pass 2。

Pass 2 的必要性来自 FLR 本身。发布说明记载，Turing 的 `FEAT_PLM`、`SS0`、`SS1` 会被 FLR 清零，所以第二次点火要重新置位 PCI BME，按需用 FWSEC 重建 WPR2，用新的 DMA 缓冲重建 WprMeta，再重跑同一份 Booter 载荷，恢复 `FEAT_PLM`、`SS0`、`SS1` 后回写 ReBAR 寄存器。Pass 2 使用与之前相同的金标载荷，不需要新的两段式资产。任一步读回不符，就恢复全部 GPC、PES、TPC 影子，纠正 FLR，返回 `ETpcEdit`，且不在同一会话重试。

## 准备与最小配置

README 写明的前置条件：目标机使用 UEFI 启动；准备一个 FAT32 U 盘并先备份其中文件；关闭 Secure Boot，或为自签 EFI 信任证书。发布包不附带 NVIDIA 固件，制盘脚本会下载指定版本并校验。Windows 需要 PowerShell 5 及以上，Linux 版需要 glibc 2.34 及以上，首次生成需要联网。

从 Releases 下载 rc7 压缩包并解压后，在目标机（要解锁的那台机器）的解压目录运行制盘脚本。脚本按本机显卡代际生成并下载对应固件，结果放在本地 `usbroot/`，把其中内容复制到 U 盘根目录。

```powershell
.\make-usbroot.ps1
```

```bash
bash make-usbroot.sh
```

在另一台机器上制盘时用 `-Family` 指定代际，例如 RTX 20 系写 `-Family 20`。脚本会探测本机已有的 FAT32 分区并询问是否直接安装，不加询问可传 `-NoInstallPrompt`；脚本不创建、不调整分区，不写系统 ESP，也不添加 NVRAM 启动项。

整组 GPC 路径要求 TX 构建 `BOOTX64.EFI.2.3.0-rc7` 与对应金标载荷：TU10x 用默认 all-gates 12 写 `v67-tu10x-four-plm.bin`，TU11x 用四门的 `v67-tu11x-four-plm.bin`。配置写在 `tx.ini`，发布说明给出的推荐值是三项：

```ini
i_know_what_i_am_doing = 5
gpc_unlock = all-off
tpc_unlock = all-off
```

`tx.ini` 文档写明，`i_know_what_i_am_doing` 取 0 到 30 秒，裸键默认 5 秒，是确认倒计时的时限。只想解锁指定位置的，可写 `gpc_unlock = GPCx` 配 `tpc_unlock = GPCx.TPCy`。解析或取值错误（拼错键值、重复键、UTF-16 编码）会拒绝引导，不做任何 GPU 写入。

## 官方记录的实证与限制

发布说明记录的唯一整组 GPC 实机实证来自 issue #415。报告者 Tamat21 在一张 Palit GeForce RTX 2060 GamingPro OC 6 GB（TU104-150-A1，`10de:1e89`）上，让原厂整行禁用的 GPC0 易失复活：30 SM、1,920 CUDA、6 个 GPC 中的 5 个，变为 44 SM、2,816 CUDA、6 个 GPC 全开。寄存器 `STAT_GPC` 从 `0x1` 变为 `0x0`，`RING_ENUM_GPC` 从 5 变为 6；工厂 `[DEF]` 的 `GPC4.TPC0` 与 `GPC5.TPC1` 保持关闭，44 SM 是这张卡的健康上限。WMMA FP16 转 FP32 从 29.76 升至 77.83 TFLOPS，完整断电约 5 秒后回到 30 SM。

[![发布说明里的寄存器读回截图](/imgs/horizon-2026-12-31-nv-uefi-unlocker-r7-rc7-gpc0-matrix.png)](/imgs/horizon-2026-12-31-nv-uefi-unlocker-r7-rc7-gpc0-matrix.png)

*图 2　v2.3.0-rc7 发布说明附带的寄存器读回截图。GPC0 整行 TPC 都是 [OFF]，右侧标注 GPC disabled；GPC4、GPC5 各有一个红色 [DEF] 工厂缺陷位。图片来源：nv-uefi-unlocker 发布页。*

主线记录的其余证据范围如下。本机负控是一张满血 TU106 RTX 2070，零目标写入跑通了 FLR、复核、Pass 2 与 ReBAR 回写全链，拓扑保持 3 GPC、18 TPC、36 SM，但这只验证机制，不证明 TU106 能真实解锁。Tesla T10（`10de:1e37`）的 `DEVCAP` 第 28 位为 0，不宣告 FLR，走不了两段式。

[![Turing 整组 GPC 解锁的实证范围](/imgs/horizon-2026-12-31-nv-uefi-unlocker-r7-fig2-matrix.svg)](/imgs/horizon-2026-12-31-nv-uefi-unlocker-r7-fig2-matrix.svg)

*图 3　发布说明证据表里的卡型与状态。逐卡候选一行含 TU102、TU106、TU116、TU117。*

发布说明与 FAQ 写明的已知限制：

- 只回收健康的 `[OFF]` TPC，保留 `[DEF]` 与 CP。发布说明记载，#415 那张卡强开 2 个 `[DEF]` TPC 后，分别在 5 到 6 秒内驱动崩溃，或 15 秒内出现 5,224 个错误。
- 无 FLR 的卡不适用。实验标记 `\tx-gpc-sbr-test.txt` 用父桥 SBR 替代 FLR 时，SBR 会清掉软件覆盖态且不刷新拓扑，随即回滚。
- 所有解锁状态都是易失的，每次引导由 loader 重放。S3 唤醒不经过 loader，应使用 S4 或冷启动。遇到 STOP、异常或未验证的 FLR，官方要求完全断电后正常启动，不要在同一会话重试。
- 回退方法是换回上一版 `BOOTX64.EFI`，并删掉 `tx.ini` 中的 `gpc_unlock`、`tpc_unlock`。主线不写 ESP、VBIOS 与 NVRAM。许可证为 GPL-2.0-only。
- 系统内核对可用 Windows 的 `ssdiag` 0.9.14 或 Linux 的 `diag-unlock.py`。发布说明提到，#415 那张卡上 GPU-Z 只显示 2,304 CUDA，而驱动与 CUDA 报 2,816，以驱动、CUDA、ssdiag 为准。

发布说明记录的自测数据：主机测试 669 项通过、0 失败、1 项忽略；ssdiag 回归 166 项通过；Python 回归 205 项通过。发布准备阶段没有 GPU 写入，也没有真实硬件事务。发布说明写明本版是预发布，面向验证与回传日志。

## 参考

- [v2.3.0-rc7 发布说明](https://github.com/physicsdolphin/nv-uefi-unlocker/releases/tag/v2.3.0-rc7)
- [nv-uefi-unlocker 仓库与 README](https://github.com/physicsdolphin/nv-uefi-unlocker)
- [issue #415：TU104 RTX 2060 整组 GPC0 两段式 FLR 报告](https://github.com/physicsdolphin/nv-uefi-unlocker/issues/415)
- [官方文档：tx.ini 可选聚合配置](https://github.com/physicsdolphin/nv-uefi-unlocker/blob/main/docs/tx-ini.md)
- [官方文档：常见问题 FAQ](https://github.com/physicsdolphin/nv-uefi-unlocker/blob/main/docs/faq.md)
- [官方文档：Turing TPC 解锁潜力表](https://github.com/physicsdolphin/nv-uefi-unlocker/blob/main/docs/turing-tpc-unlock-matrix.md)
- [报告者 Tamat21 的复现仓库](https://github.com/Tamat21/tu104-gpc0-software-unlock)
