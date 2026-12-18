---
layout: project
project: glancerelay
title: 屏脉 GlanceRelay
tagline: "把闲置 Android 手机变成 Windows 电脑的实时性能副屏。"
description: "屏脉在 Windows 采集电脑硬件状态，并在 Android 仪表盘中实时呈现。支持局域网 Wi-Fi 与蓝牙直连、硬件曲线、横屏常亮和护屏设置，不使用账号或云端监控。"
repo: https://github.com/AriesOxO/GlanceRelay
status: active
version: v1.1.1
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
  - title: Wi-Fi 与蓝牙直连
    icon: fas fa-wifi
    excerpt: Windows 电脑向已配对的 Android 手机发送加密数据，自动模式优先 Wi-Fi，必要时切换蓝牙。
  - title: 长时间横屏查看
    icon: fas fa-mobile-alt
    excerpt: 手机端支持卡片布局、主题、曲线、常亮与 OLED 护屏设置。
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

1. 从 [GitHub 最新正式版](https://github.com/AriesOxO/GlanceRelay/releases/latest)下载一份 Windows x64 EXE 或 MSI，以及 Android APK。轻量版适合可联网安装，离线版包含运行时。Windows 与 Android 安装包分开提供。
2. 在 Windows 按安装向导选择应用目录。若轻量版缺少 .NET 运行时，安装程序会展示缺失项和官方地址，等待确认后下载、校验并安装，再复检环境。
3. 首次启动时按提示检查 PawnIO 硬件访问驱动。在系统托盘菜单选择“配对手机”。
4. 在 Android 应用中选择“配对”并扫描电脑上的二维码。两台设备连接同一个可信局域网时，自动模式会优先尝试 Wi-Fi。
5. 看到连接状态变为已连接且数据持续更新后，可以横放手机，并在设置中调整卡片、主题和护屏。

配对二维码和配对文本包含私密密钥。只在自己的设备间传递，不要贴到公开网页或问题报告。

## 连接与隐私

Wi-Fi 使用 HTTPS 与证书固定。蓝牙使用随机挑战、双向密钥认证和 AES-GCM 加密。连接由自己的 Windows 电脑直接提供，不经项目云服务。应用不要求账号，也不上传性能数据。

传感器指标取决于电脑硬件、驱动和运行权限。无法获得的值会显示“—”。需要管理员权限或 PawnIO 的情况按 Windows 启动提示处理，不保证每一台设备都能读取所有传感器。

## 兼容性与边界

- 电脑端支持 Windows x64。轻量安装需要可用网络获取缺少的 .NET 运行环境；完整离线包自带运行时。
- 手机端支持 Android 8.0 及以上版本。不同系统的后台、省电与蓝牙策略可能影响长期连接。
- Wi-Fi 要求设备之间网络可互通；访客网络隔离或防火墙规则可能阻止局域网连接。蓝牙提供另一条直接连接方式。
- OLED 护屏功能可以移动画面、空闲时变暗或显示纯黑，但不能保证消除硬件老化风险。
- 卸载需要用户确认。应用卸载会保留配对配置、共享运行时与 PawnIO 驱动。

## 版本与源码

当前版本为 [v1.1.1](https://github.com/AriesOxO/GlanceRelay/releases/tag/v1.1.1)。从 v1.1.0 或同名测试版升级时，请手动下载对应安装包。升级后，Windows 可从托盘检查更新，Android 可从「设置 → 关于屏脉」查看下载进度、重试或继续安装。详情见[GlanceRelay v1.1.1 更新]({% post_url 2026-12-18-glancerelay-update %})。今后版本、安装包、变更说明和 SHA-256 文件校验清单都从[最新正式版页面](https://github.com/AriesOxO/GlanceRelay/releases/latest)获取。这里维护相对长期稳定的项目介绍和入门步骤。

项目自有代码采用 [GPL-3.0-only](https://github.com/AriesOxO/GlanceRelay/blob/main/LICENSE.md)。LibreHardwareMonitor、PawnIO 等第三方组件保留各自许可，详见[第三方组件说明](https://github.com/AriesOxO/GlanceRelay/blob/main/THIRD_PARTY_NOTICES.md)。功能变更和兼容结论会在本页的[屏脉开发记录](#journal)中持续补充。
