---
layout: project
project: glancerelay
title: 屏脉 GlanceRelay
seo_title: 屏脉 GlanceRelay - 用旧安卓手机监控 Windows 和 macOS 的硬件温度与游戏 FPS
english_url: /projects/glancerelay/en/
tagline: "把闲置 Android 手机变成 Windows 或 Mac 的实时性能副屏。"
description: "屏脉在 Windows 或 Mac 采集电脑状态，发送到 Android 横屏仪表盘。支持 Wi-Fi、蓝牙及 Windows 与 Android 的 USB 数据线直连，无需账号或云端监控。切到游戏模式，还能查看帧率变化。"
repo: https://github.com/AriesOxO/GlanceRelay
status: active
version: v1.5.4
tags: [Windows, macOS, Android, 硬件监控, 开源]
color: "#42d9b5"
order: 4
preview: /assets/images/projects/glancerelay/preview.png
preview_alt: "屏脉 Windows 仪表盘显示处理器、显卡、内存、网络、磁盘和进程数据；设备标识及进程名称已经隐藏"
preview_caption: "Windows 开发验收截图。实时数值随设备变化，私有设备标识已隐藏。"
quick_link: "#开始使用"
quick_label: 开始使用
hero_title: '让闲置手机，|成为电脑的性能副屏。'
eyebrow: 电脑性能副屏 · Windows / Mac + Android
hero_intro: >-
  玩游戏时看 FPS，跑本地模型时看显存。把旧安卓手机横放在显示器旁，就能随时查看 CPU 和 GPU 温度、内存占用和网速。无需账号，数据在电脑和手机之间直传。
hero_note: Android 8.0+ · Wi-Fi / 蓝牙 / USB 的连接条件分别说明
hero_caption: Windows 与 Android 开发验收截图；设备标识与进程名称已隐藏，实时指标随设备变化。
scenes:
  - title: 电脑忙起来，状态仍在眼前
    text: >-
      运行模型、游戏或其他任务时，用手机查看处理器、显卡、内存、网络与磁盘。
      支持的传感器还可以显示温度、频率和功耗，无法读取的值显示为“—”。
    image: /assets/images/projects/glancerelay/preview.png
    alt: 屏脉已有 Windows 仪表盘展示 CPU、GPU、内存、网络和磁盘状态
    caption: Windows 开发验收截图；私有设备标识已隐藏，数值随设备变化。
  - title: 发现电脑，核对后连接
    text: >-
      Android 发现附近的 Windows 或 Mac 后发出连接申请，
      电脑核对申请码并同意；已有配对可以重连，也保留扫码快捷方式。
    image: /assets/images/posts/glancerelay-130-pairing/first-connection.png
    alt: 屏脉 Android 首次连接设置，显示发现附近电脑与查找蓝牙电脑入口
    caption: Android 首次连接设置界面；发现电脑后按两端提示核对申请码。
  - title: 选择适合当前设备的连接方式
    text: >-
      Wi-Fi 用于网络可互通的可信局域网，蓝牙提供另一条直接连接路径。
      Windows 与 Android 还可通过已授权的 USB 数据线传输指标，无需网络共享。
    image: /assets/images/posts/glancerelay-origin/wifi-connection.png
    alt: 屏脉已有 Wi-Fi 连接界面，展示两端直接连接的操作入口
    caption: 项目已有 Wi-Fi 连接截图；USB 使用条件与实测范围另见说明。
steps:
  - title: 安装电脑与手机两端
    text: >-
      从同一正式版下载适合电脑的安装包和 Android APK。
      Windows 提供轻量与离线安装，Mac 按 Apple Silicon 或 Intel 选择。
    link: https://github.com/AriesOxO/GlanceRelay/releases/latest
    label: 查看最新安装包
  - title: 发现电脑并核对申请
    text: >-
      两端接入互通的可信局域网，或开启蓝牙。
      手机选择电脑并申请，电脑核对申请码后同意连接。
    link: '#开始使用'
    label: 阅读配对步骤
  - title: 横放手机，调整显示
    text: >-
      确认连接成功且数据持续更新，再调整卡片布局、主题、常亮与 OLED 护屏。
      需要 USB 时，先满足调试授权、数据线和驱动要求。
    link: '#用-usb-数据线连接'
    label: 查看 USB 连接条件
faq:
  - question: 旧手机能当硬件监控副屏吗？需要 AIDA64 吗？
    answer: >-
      准备一部 Android 8.0 及以上手机，安装屏脉电脑端和手机端即可。
      无需另买监控屏或安装 AIDA64。手机显示屏脉的监控卡片，不能用来拖放电脑窗口。
  - question: 游戏卡顿了一下，怎样回看当时的 FPS 和显卡负载？
    answer: >-
      先在电脑端开启帧率采集。手机切到「游戏」，点最近 30 秒内的帧间隔峰值，
      对照附近的 CPU、GPU 和内存读数。Mac 需要系统提供 Metal 帧率工具，应用也要能输出有效数据。
  - question: 需要注册账号或上传电脑数据吗？
    answer: >-
      不需要账号，应用不上传性能数据，也不经项目云服务中转。
      配对二维码和文本包含私密密钥，只在自己的设备之间传递。
  - question: 支持哪些电脑和手机？
    answer: >-
      电脑端提供 Windows x64、Apple Silicon arm64 和 Intel x64 的 Mac 安装包；
      手机端支持 Android 8.0 及以上。
      Mac 使用临时签名，尚未完成 Apple 公证，Intel 硬件兼容仍需实机验证。
  - question: USB 数据线直连有哪些条件？
    answer: >-
      Android 需要开启 USB 调试并授权电脑，使用支持数据传输的数据线，
      首次连接可能需要手机对应的 USB 驱动。
      已完成 Windows 与 Android 实机验证；Mac USB 尚未完成实机验证，需自行提供 ADB。
  - question: 为什么有的温度或功耗显示为“—”？
    answer: >-
      传感器指标取决于硬件、驱动和运行权限，无法获得的值会显示为“—”。
      Windows 启动时按提示处理管理员权限或 PawnIO 要求，
      不保证每台设备都能读取全部传感器；省电和后台策略也可能影响连接。
downloads:
  - label: Windows 电脑端
    text: x64 · 轻量与离线 EXE / MSI，按运行环境选择
    url: https://github.com/AriesOxO/GlanceRelay/releases/latest
  - label: Mac 电脑端
    text: Apple Silicon / Intel · 查看签名与兼容说明后安装
    url: https://github.com/AriesOxO/GlanceRelay/releases/latest
  - label: Android 手机端
    extension: apk
    text: Android 8.0+ · 下载与电脑端同一正式版的 APK
    url: https://github.com/AriesOxO/GlanceRelay/releases/latest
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

## 用手机看游戏帧率和电脑温度

玩游戏时遇到卡顿，等你切出窗口，帧率可能已经恢复。Windows 用户可以在托盘的「服务选项」里打开「游戏帧率」，Mac 用户可以从菜单栏指定应用。手机上点「游戏」，再点帧间隔曲线上的尖峰，就能回看卡顿附近的硬件读数。

[看一次卡顿的截图和分析]({% post_url 2026-12-24-glancerelay-153-game %}) · [下载与安装](#开始使用) · [English guide](/projects/glancerelay/en/)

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

完整操作和断线排查见 [使用说明](https://github.com/AriesOxO/GlanceRelay/blob/main/docs/development/使用说明.md)，实现与实测结果见[USB 数据线开发记录]({% post_url 2026-12-20-glancerelay-140-usb %})。

设置按钮、侧栏和下拉框按文字长度排列，点击下拉文字或箭头均可展开选项。小窗口中的卡片设置分行排列，滑块与数值保持对应，内容可在面板内滚动；增大字号后控件同步增高。电脑与手机前后截图、主题与护屏调整见[界面布局开发记录]({% post_url 2026-12-21-glancerelay-141-controls %})。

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
- v1.5.4 的微信小程序仍是候选版，尚未上架。使用候选版时，先更新电脑端并重新连接，再在手机上点「游戏」查看帧率。

## 版本与源码

[最新正式版](https://github.com/AriesOxO/GlanceRelay/releases/latest)提供安装包、更新说明和 SHA-256 校验清单。

想了解界面为什么这样设计，可以对照 [v1.4.1 的改版前后截图]({% post_url 2026-12-21-glancerelay-141-controls %})。连接方式的演变见 [v1.4.0 USB 直连]({% post_url 2026-12-20-glancerelay-140-usb %})和 [v1.3.0 配对流程]({% post_url 2026-12-19-glancerelay-130-pairing %})。

项目自有代码采用 [MIT 许可证](https://github.com/AriesOxO/GlanceRelay/blob/main/LICENSE.md)。LibreHardwareMonitor、PawnIO 等第三方组件保留各自许可，详见[第三方组件说明](https://github.com/AriesOxO/GlanceRelay/blob/main/THIRD_PARTY_NOTICES.md)。功能变更和兼容结论会在本页的[屏脉开发记录](#journal)中持续补充。
