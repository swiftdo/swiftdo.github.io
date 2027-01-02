---
title: "nv-uefi-unlocker rc8：ReBAR 自动选路与 42 写金标"
description: "nv-uefi-unlocker 发布 v2.3.0-rc8 预发布版：ReBAR 激活与 BAR1 放置改为自动选路的多路线流程，新增 Turing config 路线与 GA102 42 写金标，稳定版仍是 v2.2.1。"
createTime: 2027/01/02 08:07:21
date: 2027-01-01
updateTime: 2027-01-02
tags:
  - nv-uefi-unlocker
  - NVIDIA
  - ReBAR
  - UEFI
  - 开源
---

# nv-uefi-unlocker rc8：ReBAR 自动选路与 42 写金标

nv-uefi-unlocker 是一个用 Rust 写的 UEFI 预驱动 NVIDIA 显卡解锁工具，面向 GTX 16 与 RTX 20、30、40 系列。项目在 2027 年 1 月 1 日（UTC）发布 v2.3.0-rc8 预发布版。

这版把 ReBAR 激活与 BAR1 放置改为可自动选路的多路线流程，新增的 Turing `config` 路线经 PCIe 配置空间写入，不需要 SBR。

本版还新增一项硅上尚未验证的 30 系写入方案。GitHub 上标记为最新稳定版的仍是 v2.2.1。

## 本版改了什么

Release 说明写明，rc8 是 v2.3.0-rc7 之后的增量预发布，改动集中在 ReBAR 与工具链两侧：

- 新增 Turing 的 `rebar_route = config` 路线，经 PCIe 配置空间写 `0x610`、`0xbbc`、`0xbc0`。发布说明称它不碰 BAR0 XVE 页、不做 SBR、不需要 payload，首选 PciIo 扩展配置，不可用时回退到严格校验的 ECAM，写后逐项读回，失败按逆序恢复。
- 新增 ini 键 `rebar_route = auto`，按资产家族给出候选路线，同复位域内可在 `xve_pair` 失败后回退到 `cya_cfg`。缺省仍为沿用旧盘的 `xve_pair`。
- 新增 ini 键 `rebar_realloc = auto`，先做只读的 InPlace、Move、Expand 规划，没有合法放置时，在尚未写入任何寄存器的情况下升级到回收兄弟根端口窗口的 `best-effort-with-reclaim`。
- 30 系新增可选的 42 写 all-AON 金标，发布说明写明这条写链在硅上标为 UNPROVEN，默认的 1 写金标保持不变。
- 新增默认关闭的 `devid_swap`，以及 Ampere、Ada 的 `ecc`、`msix`、`rebar_cap`、`sriov` 四个需显式开启的实验臂。`ssdiag` 升至 0.9.16，`falcgen` 升至 0.3.4，`diag-unlock.py` 同步了 Linux OVR 生命周期与 Pascal 只读扫描。

[![rc8 新增的 ReBAR 配置键、家族候选顺序与三条激活路线](/imgs/horizon-2027-01-01-nv-uefi-unlocker-rc8-fig1-rebar.svg)](/imgs/horizon-2027-01-01-nv-uefi-unlocker-rc8-fig1-rebar.svg)

*图 1　上半列出 rc8 两个自动档键的取值与候选顺序，下半对比三条激活路线的写入口和是否需要 SBR。内容来自发布说明与 docs/rebar-routes.md。*

仓库在 rc8 的文档里也写明，`config` 路线本身已在 2027 年 1 月 2 日的 Z170-A 加 TU106 实机上验证，auto 的家族解析与回退链只经过 txini 单测和 diag、tx 双构建检查，跨家族自动回退尚未逐项在实机触发。

## 新路线的适用与边界

`config` 路线限 Turing。本版把 `auto` 的家族候选写成三行：Turing 的 tu10x 与 tu11x 为 `config`、`xve_pair`、`cya_cfg`；Ampere 的 ga102 为 `xve_pair`、`cya_cfg`，带 `rebar_cap` 时只剩 `xve_pair`；Ada 与未知家族只用 `xve_pair`。旧的 `ecam` 与占位的 `sec2_cfg` 永远不会被自动选中。

发布说明强调 `config` 的探测是零写的，一旦探测通过并选中，复位策略固定为不做 SBR，运行期失败按恢复、回滚、交棒流程结束，不会在同一次启动里跨复位域切回 `xve_pair`。发布说明还写明，自动回退与回收属于实验能力，多级桥链与 reclaim 的真机覆盖仍然有限。

## 安装与看日志的命令

- 解压发布包到目标机，准备 FAT32 U 盘，目标机须 UEFI 启动并关闭 Secure Boot，或按 FAQ 自签并信任 EFI 证书。
- Windows 制盘需要 PowerShell 5 及以上，Linux 版需要 glibc 2.34 及以上，首次生成需要联网下载固件。
- 把 `usbroot/` 里的内容复制到 U 盘根目录，从一次性启动菜单进入，版本屏按空格或回车开始，日志写在 U 盘根目录的 `loader.log`。

官方 README 给出的制盘命令：

```powershell
.\make-usbroot.ps1
```

```bash
bash make-usbroot.sh
```

rc8 的 `tx.ini` 配置照发布说明写成：

```ini
rebar = auto
rebar_route = auto
rebar_realloc = auto
```

FAQ 写明可选的 `tx.ini` 放在 U 盘根目录，例如 `\tx.ini`，同一个开关在 ini 与 marker 两处都设会被拒绝引导。

30 系要试 42 写金标时，制盘时把 `-Ga102Payload` 设为 `aon-all`：

```powershell
.\make-usbroot.ps1 `
  -Ga102Payload aon-all
```

进入系统后，Windows 用发布页附带的 `ssdiag` 0.9.16 检查，Linux 在源码仓库运行 `sudo python3 tools/diag-unlock.py`。

发布说明称，ReBAR 成功后应能在日志里看到 `REBAR-ROUTE-AUTO: selected` 与 `REBAR-CONFIG` 或 XVE pair 的读回行，以及 `PRESERVE-SELECT` 的信息行。休眠与 S4 恢复需要重放 loader 后再验证。

## 官方口径的自测与已知限制

发布说明记录的验证结果包括六项。主机测试 `cargo xt --offline --locked` 为 805 通过、0 失败、1 忽略。`ssdiag` 189 项通过，`falcgen` 50 项通过另有 34 项忽略，Python 工具测试 335 项通过。

文档链接检查覆盖 576 个 Markdown 文件，无新增坏链，另有 2 条已知基线。EFI 构建门中只读版以退出码 2、diag 版以退出码 3、TX 版以退出码 0 结束，均与预期一致。QEMU 加 OVMF 的无 GPU 负控通过。

[![rc8 发布说明列出的测试结果与适用范围](/imgs/horizon-2027-01-01-nv-uefi-unlocker-rc8-fig2-validate.svg)](/imgs/horizon-2027-01-01-nv-uefi-unlocker-rc8-fig2-validate.svg)

*图 2　各项数字取自 Release v2.3.0-rc8 的「验证与构建产物」一节，底部为同一节的限制说明。*

同一份说明还列出若干未验证或已有限制的部分。42 写 GA102 金标在硅上仍标 UNPROVEN，`ecc` 只在 GA102 与 GA104M 上实测。`rebar_cap` 的 16 GiB 到 256 GiB 与 `sriov` 的活 VF 都是单卡实测，32G 启动未测。

`acpi_widen_map = direct` 的页表安装未实机验证，Pascal 的只读扫描只采集拓扑与熔丝，发布说明写的是它不当作解锁工具。

通用约束是所有解锁状态均为易失，每次启动都要重放。S3 恢复会绕过 loader，README 建议改用 S4 或冷启。遇到中止或恢复验证失败时完全断电，不在同一会话重试。

这些社区数据来自观众自测。一张 RTX 4060 Laptop 的截图（N=16384，PyTorch 事件计时）显示 BF16 从 31.14 升到 53.86，FP16 加 FP32 累加从 31.12 升到 54.33，FP8 从 62.14 升到 117.71，INT8 基本不动。

README 的兼容表同时列有 80 条开核记录，其中 52 条标为成功，图内注明读回是唯一判据，状态易失，每 boot 重放。

[![README 收录的 RTX 4060 Laptop 解锁前后精度对比截图](/imgs/horizon-2027-01-01-nv-uefi-unlocker-rc8-official-community-rtx4060laptop.png)](/imgs/horizon-2027-01-01-nv-uefi-unlocker-rc8-official-community-rtx4060laptop.png)

*图 3　原始截图由观众「我想变成light」提供，README 引用的社区记录写的是截图未标单位、只据该图记录、不外推全型号。*

许可证为 GPL-2.0-only。README 注明 NVIDIA 固件与 VBIOS 版权归 NVIDIA，不在仓库里分发，制盘脚本在本地下载并校验。

## 参考

- [GitHub Release v2.3.0-rc8](https://github.com/physicsdolphin/nv-uefi-unlocker/releases/tag/v2.3.0-rc8)
- [nv-uefi-unlocker 仓库 README](https://github.com/physicsdolphin/nv-uefi-unlocker)
- [docs/rebar-routes.md：三种 ReBAR 激活路线与 auto 回退设计](https://github.com/physicsdolphin/nv-uefi-unlocker/blob/main/docs/rebar-routes.md)
- [docs/faq.md：常见问题与安全约束](https://github.com/physicsdolphin/nv-uefi-unlocker/blob/main/docs/faq.md)
- [docs/compatibility.md：兼容性矩阵](https://github.com/physicsdolphin/nv-uefi-unlocker/blob/main/docs/compatibility.md)
