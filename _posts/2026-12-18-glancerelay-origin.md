---
layout: article
author: meow
title: "屏脉 GlanceRelay 开发记录（一）｜跑本地模型时，我把旧手机做成了性能屏"
date: 2026-12-18
description: "电脑只有 8 GB 显存，模型开始回答后，我想随时看一眼显存和内存还剩多少。手边那台闲置的 Android 手机正好能派上用场。"
categories: [开发记录, 开源项目]
tags: [屏脉, Windows, Android, 工程实践, 开发日志]
type: development-log
project: glancerelay
series: 屏脉 GlanceRelay 开发记录
series_order: 1
---

在 Windows 上跑本地大模型，我想一边看它回答，一边看显存还剩多少。任务管理器能查，可总得给它留块地方。手边正好有台闲置的 Android 手机，横放在显示器旁边，大小倒是合适。这就是我开始做屏脉 GlanceRelay 的缘由。

<!--more-->

> 仪表盘截图取自项目开发与验收过程。设备标识和进程名称已遮盖，硬件指标会随实际电脑及采集条件变化。

[屏脉 GlanceRelay 项目主页]({{ '/projects/glancerelay/' | relative_url }}) · [GitHub 源码](https://github.com/AriesOxO/GlanceRelay) · [正式版下载](https://github.com/AriesOxO/GlanceRelay/releases/latest)

## 从本地模型的资源占用开始

[上一篇]({% post_url 2026-12-18-qwen4-local-model-windows %})里，我在一台只有 8 GB 显存的电脑上跑起了 Qwen4-35B-A3B。模型生成文字时，我还想知道 CPU 和 GPU 各忙到什么程度，内存又用了多少。

手机上只要看几项读数，照搬整个任务管理器反而费眼。我先在 Windows 端采集数据，再把常看的几项摆进 Android 横屏仪表盘。平时用局域网，网络不通时还可以试蓝牙。

## 一台手机，持续显示六类电脑状态

Windows 端每秒采集并发送电脑指标，Android 端将它们组织成卡片和曲线。当前面板包括处理器、显卡、内存、网络吞吐、磁盘容量和活跃进程。硬件支持时还能展示温度、频率、功耗、显存和风扇读数。

![屏脉 Windows 端性能面板，展示处理器、显卡、内存、网络、磁盘和活动进程，设备标识及进程名称已隐藏](/assets/images/posts/glancerelay-origin/windows-dashboard.png)

手机横屏后可以把卡片放在电脑旁边持续观察。Wi-Fi 与蓝牙使用加密连接，连接状态和最近数据也会显示在面板上。

![手机副屏上的硬件状态卡片和实时曲线，设备标识及进程名称已隐藏](/assets/images/posts/glancerelay-origin/phone-connection.png)

## 第一次配对，怎样确认手机收到了数据

> v1.3.0 已支持发现电脑后申请连接、由电脑确认配对，扫码保留为快捷方式。以下记录项目起步时的使用流程，当前入门步骤见[项目页]({{ '/projects/glancerelay/' | relative_url }})，改动背景见[最新开发记录]({% post_url 2026-12-19-glancerelay-130-pairing %})。

1. 在[正式版本页](https://github.com/AriesOxO/GlanceRelay/releases/latest)下载 Windows x64 安装包和 Android APK。一般联网使用选轻量版；需要离线安装时选择完整版。
2. Windows 安装器会检测 .NET 运行环境。若缺失，会先展示依赖和下载地址，等待用户确认后下载安装，再复检。PawnIO 驱动也会在首次启动时检查。
3. 在 Windows 托盘菜单打开“配对手机”，在 Android 应用中选择“配对”，扫描电脑显示的二维码。
4. 两台设备都连接可信的同一个局域网。应用默认优先 Wi-Fi，Wi-Fi 不可达时尝试蓝牙；也可以在连接设置中指定连接方式。
5. 等手机显示“已连接”，再看曲线有没有开始更新。遇到暂时读不到的指标，屏脉会在原位显示一条横线。

![Android 配对步骤示意图，二维码图案为不可扫描的插图，不含真实配对信息](/assets/images/posts/glancerelay-origin/pairing-flow.svg)

配对二维码和复制出的配对信息都含有私密密钥。只在自己的设备间传递，不要公开截图或上传到问题报告。

## 两种连接方式的状态

Wi-Fi 适合平常同一家庭或工作网络里的持续连接。Windows 端使用 HTTPS 和证书固定，手机只需扫描配对信息即可取得当前连接配置。

![屏脉通过 Wi-Fi 加密连接，手机显示正在更新的电脑状态；设备标识和进程名称已隐藏](/assets/images/posts/glancerelay-origin/wifi-connection.png)

蓝牙提供另一条直接连接路径，不要求手动配对 Windows 系统设备。协议通过随机挑战和密钥认证，再用 AES-GCM 加密传输。

![屏脉通过蓝牙加密直连，手机仪表盘显示连接状态；设备标识和进程名称已隐藏](/assets/images/posts/glancerelay-origin/bluetooth-connection.png)

两种连接都由自己的 Windows 电脑把数据直接发给配对过的手机。屏脉没有账号系统，也不收集遥测或把性能数据上传到云端。

## 安装、卸载与选择版本

安装版可以在 EXE 与 MSI 之间选择轻量或离线版本，也提供 ZIP 免安装方式。EXE 和 MSI 都会检测环境；轻量版缺少 .NET 时询问用户，再下载、校验和安装缺失依赖。安装目录可由用户选择。

![Windows 安装向导允许选择屏脉程序的安装位置，截图中的本机目录已被替换为示意路径](/assets/images/posts/glancerelay-origin/install-location.png)

卸载时可以从 Windows 开始菜单中右键选择“卸载”，也可运行安装目录的 <code>Uninstall.exe</code> 或使用 Windows 设置。卸载前先确认，再调用系统卸载流程；应用不会删除配对配置、共享运行时或 PawnIO 驱动。

![Windows 11 开始菜单搜索屏脉时，主程序右键菜单和应用详情均显示卸载入口](/assets/images/posts/glancerelay-origin/start-menu-uninstall.png)

## 维护时始终坚持的边界

### 看不到的数据，就如实标出来

如果能看到显卡占用，却读不到温度或功耗，可以先查传感器、驱动和运行权限。Windows 端会在安装或首次运行时检查 PawnIO。有些主板和显卡本身就不提供相应读数。

### 连接保持本地直连

Wi-Fi 连接依赖同一可互通的局域网，蓝牙依赖两台设备的蓝牙能力。防火墙、访客网络隔离或部分路由器设置可能阻止连接。若 IP、网卡身份或证书改变，可能需要重新扫码。

### 长时间显示考虑 OLED

手机可以横屏常亮，仪表盘支持主题、卡片布局和护屏设置。护屏会做像素移动、空闲变暗或纯黑显示，降低静态界面的影响；软件措施不能保证消除 OLED 硬件老化或烧屏风险。

### 卸载不碰用户数据

卸载服务和应用，不等于清除所有配对状态或共享组件。明确保留配置、共享运行时和驱动，用户可以更换版本而不必重新搭配所有环境。

## 项目现状与后续维护

截至 2026 年 12 月，项目首个正式版本为 v1.1.0，提供 Windows x64 EXE/MSI/ZIP 和 Android APK。最新文件、校验清单与变更说明会更新在[正式发布页](https://github.com/AriesOxO/GlanceRelay/releases/latest)，源码按 GPL-3.0-only 发布。

后续我会在这个项目页与配套的[开发记录系列]({{ '/projects/glancerelay/#journal' | relative_url }})持续更新经过验证的功能变化、兼容边界和维护决定。项目的下载和操作步骤则维护在[屏脉 GlanceRelay 项目主页]({{ '/projects/glancerelay/' | relative_url }})，避免新版本发布后本文的教程链接失效。

当前验证主要覆盖 Windows 11 x64 和 Android 设备。不同驱动、传感器、手机省电策略、第三方 ROM 和蓝牙适配器可能表现不同；后续遇到可复现差异时，会记录设备条件和验证结果，不把单机体验扩展成全设备兼容承诺。
