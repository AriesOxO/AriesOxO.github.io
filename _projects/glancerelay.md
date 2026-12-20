---
layout: project
project: glancerelay
title: 屏脉 GlanceRelay
tagline: "把闲置 Android 手机变成 Windows 或 Mac 的实时性能副屏。"
description: "屏脉在 Windows 或 Mac 采集电脑状态，发送到 Android 横屏仪表盘。支持 Wi-Fi、蓝牙，Windows 与 Android 新增 USB 数据线直连；无需账号或云端监控。微信小程序正在开发中。"
repo: https://github.com/AriesOxO/GlanceRelay
status: active
version: v1.4.0
tags: [Windows, Android, 硬件监控, 开源]
color: "#42d9b5"
order: 4
preview: /assets/images/projects/glancerelay/preview.png
preview_alt: "屏脉 Windows 仪表盘显示处理器、显卡、内存、网络、磁盘和进程数据；设备标识及进程名称已经隐藏"
preview_caption: "Windows 开发验收截图。实时数值随设备变化，私有设备标识已隐藏。"
quick_link: "#开始使用"
quick_label: 开始使用
features:
  - title: 实时硬件面板
    icon: fas fa-chart-line
    excerpt: 每秒更新 CPU、GPU、内存、网络、磁盘和进程指标；支持的传感器也可显示温度、频率和功耗。
  - title: 发现电脑后申请连接
    icon: fas fa-wifi
    excerpt: Android 发现 Windows 或 Mac 后发出申请，电脑核对申请码并同意；保留扫码快捷方式和 Wi-Fi / 蓝牙加密直连。
  - title: 长时间横屏查看
    icon: fas fa-mobile-alt
    excerpt: 手机端支持卡片布局、主题、曲线、常亮与 OLED 护屏设置。
  - title: USB 数据线直连
    icon: fas fa-plug
    excerpt: Windows 与 Android 通过已授权的 USB 数据线传输指标，无需网络共享；电脑自动维护与恢复隧道。
nav:
  - title: 项目起源
    icon: fas fa-lightbulb
  - title: 开始使用
    icon: fas fa-download
  - title: 连接与隐私
    icon: fas fa-shield-alt
  - title: 兼容性与边界
    icon: fas fa-microchip
  - title: 版本与源码
    icon: fas fa-code-branch
---

## 项目起源

我在 Windows 上运行本地大模型时，希望把 CPU、GPU、显存和内存占用一直放在视线里，于是想到用闲置 Android 手机作电脑的性能副屏。先从本地采集和服务做起，再补上手机仪表盘、配对、加密传输和安装卸载流程。

完整背景见[从本地模型监控需求出发：把旧手机变成 Windows 性能屏]({% post_url 2026-12-18-glancerelay-origin %})；模型部署记录见[Windows 本地 Qwen4-35B-A3B 实录]({% post_url 2026-12-18-qwen4-local-model-windows %})。

## 开始使用

1. 从 [GitHub 最新正式版](https://github.com/AriesOxO/GlanceRelay/releases/latest)下载对应电脑端安装包，以及 Android APK。Windows x64 提供轻量和离线 EXE / MSI；Mac 提供 Apple Silicon arm64 与 Intel x64 `.pkg`。
2. 按安装向导安装并启动电脑端。Windows 轻量版会检查 .NET 运行环境，首次启动检查 PawnIO；Mac 安装后打开菜单栏应用。
3. 使用 Wi-Fi 时，让手机与电脑接入互通的可信局域网。在 Android 点击“发现附近电脑”，选择电脑并申请；也可以开启两端蓝牙后查找蓝牙电脑。
4. 电脑收到提示后，核对两端申请码并点击“同意连接”。扫码仍是直接配对的快捷方式；已有配对的电脑再次发现后直接重连。
5. 看到连接状态变为已连接且数据持续更新后，可以横放手机，并在设置中调整卡片、主题和护屏。

配对二维码和配对文本包含私密密钥。只在自己的设备间传递，不要贴到公开网页或问题报告。

### 用 USB 数据线连接

在 Android 开启 USB 调试，用支持数据传输的数据线连接电脑并授权。打开 Windows 电脑端“配对手机”，点击“USB 数据线直连”，再用 Android 版屏脉扫描 USB 专用二维码。手机显示“USB 数据线 · 已连接”且数据持续刷新后即可查看，无需网络共享。Windows 轻量版和离线版均包含 USB 工具；首次使用需要手机对应的 USB 驱动。

完整操作和断线排查见 [v1.4.0 使用说明](https://github.com/AriesOxO/GlanceRelay/blob/v1.4.0/docs/development/使用说明.md)，实现与实测结果见[USB 数据线开发记录]({% post_url 2026-12-20-glancerelay-140-usb %})。

## 连接与隐私

Wi-Fi 使用 HTTPS 与证书固定。USB 经 ADB 数据隧道传输，保留 HTTPS、电脑身份和配对密钥校验。蓝牙使用随机挑战、双向密钥认证和 AES-GCM 加密。免扫码申请在电脑同意前不发放配对信息，结果通过临时密钥交换加密。连接由自己的电脑直接提供，不经项目云服务；应用不要求账号，也不上传性能数据。

传感器指标取决于电脑硬件、驱动和运行权限。无法获得的值会显示“—”。需要管理员权限或 PawnIO 的情况按 Windows 启动提示处理，不保证每一台设备都能读取所有传感器。

## 兼容性与边界

- 电脑端支持 Windows x64。轻量安装需要可用网络获取缺少的 .NET 运行环境；完整离线包自带运行时。
- Mac 提供 Apple Silicon 与 Intel 安装包，包含运行时；使用临时签名，尚未完成 Apple 公证，Intel 硬件兼容仍需实机验证。
- 手机端支持 Android 8.0 及以上版本。不同系统的后台、省电与蓝牙策略可能影响长期连接。
- Wi-Fi 要求设备之间网络可互通；访客网络隔离或防火墙规则可能阻止局域网连接。蓝牙提供另一条直接连接方式。
- USB 需手机开启 USB 调试并授权电脑；本轮实机验证使用 Windows 与 Android。macOS 使用 USB 通道需自行提供 ADB，尚未完成 Mac USB 实机验证。
- OLED 护屏功能可以移动画面、空闲时变暗或显示纯黑，但不能保证消除硬件老化风险。
- 卸载需要用户确认。应用卸载会保留配对配置、共享运行时与 PawnIO 驱动。
- 微信小程序正在开发中。

## 版本与源码

当前版本为 [v1.4.0](https://github.com/AriesOxO/GlanceRelay/releases/tag/v1.4.0)，Windows、Mac 和 Android 使用统一版本。此次新增 Windows 与 Android 的 USB 数据线直连，完善隧道恢复与连接提示，并同步使用说明；正式 APK 沿用原签名，普通覆盖升级保留配置。最新变化见[USB 数据线开发记录]({% post_url 2026-12-20-glancerelay-140-usb %})，此前配对流程见[v1.3.0 开发记录]({% post_url 2026-12-19-glancerelay-130-pairing %})。安装包、变更说明和 SHA-256 文件校验清单均从[最新正式版页面](https://github.com/AriesOxO/GlanceRelay/releases/latest)获取。

项目自有代码采用 [GPL-3.0-only](https://github.com/AriesOxO/GlanceRelay/blob/main/LICENSE.md)。LibreHardwareMonitor、PawnIO 等第三方组件保留各自许可，详见[第三方组件说明](https://github.com/AriesOxO/GlanceRelay/blob/main/THIRD_PARTY_NOTICES.md)。功能变更和兼容结论会在本页的[屏脉开发记录](#journal)中持续补充。
