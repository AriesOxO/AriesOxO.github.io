---
layout: article
author: meow
title: 屏脉 GlanceRelay 开发记录（四）｜v1.4.0：给性能副屏加一条 USB 数据线通道
date: 2026-12-20
description: "手机放在电脑旁，数据连接却反复中断。记录屏脉 v1.4.0 怎样用 USB 数据线传输指标、自动恢复隧道，以及这次实机验证覆盖到哪里。"
tags:
  - 屏脉
  - Windows
  - Android
  - 工程实践
type: development-log
categories:
  - 开发记录
project: glancerelay
series: 屏脉 GlanceRelay 开发记录
series_order: 4
---

上一篇把首次配对改成了[手机申请、电脑确认]({% post_url 2026-12-19-glancerelay-130-pairing %})。继续使用时，我遇到了另一个更直接的问题：手机已经连接，数据也在刷新，却又断开、重连，反复循环。性能副屏通常就放在电脑旁，手边还有数据线，于是这次给屏脉补上了一条 USB 传输通道，让仪表盘多一个可以使用的连接选择。

<!--more-->

## 接上数据线，怎样开始查看

[v1.4.0 已正式发布](https://github.com/AriesOxO/GlanceRelay/releases/tag/v1.4.0)。Windows 服务端、macOS 服务端和 Android 客户端统一升级到 1.4.0，这次 USB 实机验证使用的是 Windows 与 Android。

1. 在 Android 手机开启 USB 调试，用支持数据传输的数据线连接电脑，在手机弹出的提示中授权这台电脑。
2. 启动 Windows 版屏脉，打开“配对手机”，点击“USB 数据线直连”。电脑会检查手机是否就绪并建立数据隧道。
3. 用 Android 版屏脉扫描 USB 专用二维码。手机保存配置并切换到 USB 模式，界面显示“USB 数据线 · 已连接”。
4. 观察曲线和指标是否持续刷新。需要切换连接方式时，在手机设置中选择自动、Wi-Fi 或蓝牙。

Windows 的轻量版和离线版都已经包含 USB 工具及原始许可。首次连接仍需要手机对应的 USB 驱动，以及手机上的 USB 调试授权。只支持充电的数据线无法完成这条连接。

数据经过 USB 线传输，不需要开启网络共享，也不要求手机和电脑接入同一个局域网。首次安装时，轻量版补齐运行环境所需的网络，与连接成功后传输监控数据是两个独立步骤。

## 为什么选择复用原来的数据协议

屏脉已经有 HTTPS 数据服务、证书固定和配对密钥校验。如果为了数据线再设计一套消息格式，采集、认证和客户端解析都要多维护一份。我选择保留这些已经存在的能力，用 ADB 的反向端口映射把手机上的本地连接送到电脑服务。

手机在 USB 模式下访问 `127.0.0.1:47631`，这条连接经手机的 adbd、USB 数据线和电脑上的 ADB，最终到达电脑的 HTTPS 服务。应用层继续使用原来的数据协议，协议版本保持为 1。电脑身份、证书指纹和配对密钥也继续参与校验。

这里的本地地址属于手机自己。真正把手机与电脑接起来的是 USB 隧道；单独把电脑地址改成 `127.0.0.1`，并不能建立连接。

电脑端明确选择 USB 设备，避免误用无线调试连接。手机未授权、同时连接多台 USB 手机，或者数据端口被其他调试映射占用时，界面会给出对应提示。实现可以查看 [UsbBridge.cs](https://github.com/AriesOxO/GlanceRelay/blob/v1.4.0/desktop/UsbBridge.cs) 和 [Android 连接管理](https://github.com/AriesOxO/GlanceRelay/blob/v1.4.0/android/src/cn/pulsedesk/monitor/ConnectionManager.java)；ADB 的映射方向见[官方说明](https://android.googlesource.com/platform/packages/modules/adb/+/refs/heads/main/docs/user/adb.1.md)。

## 隧道丢失后，谁负责恢复

建立一次映射还不够。手机调试服务重启或者连接中断后，映射可能消失；如果电脑还把旧状态当成已连接，手机只会继续尝试一个已经失效的入口。

启用 USB 模式后，电脑端会持续检查设备与映射状态。映射丢失时重新建立，端口冲突时保留原因并等待重试。Android 端显示重连状态，连接恢复后继续接收指标。电脑退出时，只清理由当前服务创建且仍指向目标端口的映射。

USB 连接提示也与实际通道保持一致：二维码明确选择 USB 模式，手机显示数据线连接，避免用户误以为仍在使用 Wi-Fi。原有配对配置和其他连接方式继续保留。

## 这次实机验证说明了什么

我在 Windows 电脑和一台真实 Android 手机上检查了指标传输与恢复。手机连接通过应用的调试入口发起，观察的是原生客户端收到的数据和状态。

| 检查 | 实际结果 |
| --- | --- |
| USB 持续传输 | 301 秒内收到 192 份不同的真实快照，序号保持递增，未发生非预期断开 |
| USB 传输恢复 | 重启手机 adbd 后，电脑重新建立映射，客户端约 9 秒恢复接收 |
| 配对与访问边界 | USB 配对与接口检查 7 项、认证与 USB 自测 13 项通过 |
| 正式构建 | Windows、Android 和 macOS 双架构由同一已确认源码构建，正式 APK 签名与统一校验清单通过 |

301 秒是这次观察窗口，不能直接推导出几小时或几天的稳定性。恢复测试使用 adbd 重启，尚未覆盖实际拔线后的所有手机和驱动组合；也没有把调试入口启动说成手机触摸操作验收。

macOS 本次提供 Apple Silicon 与 Intel 两种 1.4.0 安装包。使用 USB 通道需要自行提供 ADB，Mac USB 连接尚未做实机验证。

## 下载和使用说明一起更新

这次发布同时更新了 README、独立使用指南和 Windows ZIP 内的“使用说明.txt”，把 USB 首次连接、授权提示与断线排查放到同一套说明里。Android 正式 APK 沿用原签名，安装序号递增为 8；普通覆盖升级保留配置。

微信小程序正在开发中。

完整安装包与 SHA-256 清单见 [v1.4.0 正式发布页](https://github.com/AriesOxO/GlanceRelay/releases/tag/v1.4.0)。当前入门步骤放在[屏脉项目主页]({{ '/projects/glancerelay/' | relative_url }})，USB 操作细节见[项目使用说明](https://github.com/AriesOxO/GlanceRelay/blob/v1.4.0/docs/development/使用说明.md)。
