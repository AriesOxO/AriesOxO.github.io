---
layout: project
featured: true
simulated: true
project: fnos-fan-control
title: fnos-fan-control
tagline: "为飞牛 NAS 调节风扇转速，让 CPU 和硬盘各用一条温控曲线"
description: "飞牛NAS (fnOS) 的 FPK 风扇控制应用，支持四种运行模式、自定义温控曲线、多风扇区域独立控制、Web 深色主题管理界面，纯 Python 零依赖。"
repo: https://github.com/AriesOxO/fnos-fan-control
status: active
version: v1.1.3
tags: [Python, NAS, fnOS, 硬件控制]
color: "#19be6b"
order: 3
preview: /assets/images/projects/fnos/manual.png
preview_alt: "fnOS 风扇控制器手动模式，模拟数据显示 CPU 温度、硬盘温度、转速和 PWM 占空比"
preview_caption: "v1.1.3 手动调速界面 · 模拟数据"
quick_link: '#下载安装'
quick_label: 下载安装
hero_title: 给 CPU 和硬盘，|各一条温控曲线。
eyebrow: 飞牛 NAS 风扇控制
hero_intro: >-
  把温度、风扇转速和运行模式放到同一页。
  为不同区域选择温度来源与控制曲线，在 Web 界面查看状态和调整设置。
hero_note: x86 · fnOS 1.1.8+ · 安装前确认主板驱动与 PWM 通道支持
hero_image: /assets/images/projects/fnos/editor.png
hero_alt: 单区域六节点温控曲线编辑器，预览温度与 PWM 占空比的对应关系
hero_caption: v1.1.3 单区域曲线编辑界面 · 模拟数据
scenes:
  - title: 随温度变化，调整风扇输出
    text: >-
      为单区域设置 2 到 10 个温度节点，先看曲线预览再保存。
      可以自动生成后微调，刷新页面核对设置，并观察实际温度和转速。
    image: /assets/images/projects/fnos/editor.png
    alt: 六节点温控曲线编辑器，显示温度与 PWM 占空比的对应关系
    caption: v1.1.3 单区域曲线编辑界面 · 模拟数据
  - title: CPU 与硬盘，分别管理
    text: >-
      每个风扇区域可以绑定自己的 PWM 通道、温度来源和控制曲线。
      页面分别展示读数与运行模式；多区域通道和曲线通过配置文件或区域接口设置。
    image: /assets/images/projects/fnos/zones.png
    alt: CPU 与硬盘两个风扇区域的温度、转速和运行模式
    caption: v1.1.3 双区域管理界面 · 模拟数据
  - title: 需要固定输出时，切到手动模式
    text: >-
      默认、自动、手动和全速四种模式各有用途。
      手动设置的是 PWM 占空比，实际转速以 RPM 读数为准。
    image: /assets/images/projects/fnos/manual.png
    alt: 手动模式的温度、RPM 转速和 PWM 占空比调节滑块
    caption: v1.1.3 手动调速界面 · 模拟数据
steps:
  - title: 先确认安装与硬件条件
    text: >-
      使用 x86 平台的 fnOS 1.1.8 或更高版本，先在应用中心安装 python312。
      风扇能否控制还取决于主板接线、驱动与写入权限。
    link: '#兼容性'
    label: 查看兼容范围
  - title: 下载并上传 FPK
    text: >-
      下载安装包，在飞牛应用中心选择手动安装并上传。
      安装向导可设置访问密码，也可留空。
    link: '#下载安装'
    label: 查看安装步骤
  - title: 读到状态后，再调整设置
    text: >-
      从飞牛桌面打开应用，确认能读到温度与转速。
      如果显示仅监控，先排查驱动和通道；调速后持续观察温度与 RPM。
    link: '#使用教程'
    label: 阅读使用教程
downloads:
  - label: 下载 v1.1.3 FPK
    text: 适用于符合安装与硬件要求的 x86 飞牛 NAS
    url: https://github.com/AriesOxO/fnos-fan-control/releases/download/v1.1.3/fan-control-1.1.3.fpk
  - label: 所有发行版本
    text: 查看版本说明与历史安装包
    url: https://github.com/AriesOxO/fnos-fan-control/releases
faq:
  - question: 所有飞牛 NAS 都能调节风扇吗？
    answer: >-
      不能。当前 FPK 面向 x86，开发机验证的芯片为 ITE IT8772E。
      其他硬件通过 hwmon 通用探测，能否控制取决于主板接线、驱动和写入权限。
      仅监控状态表示当前没有可用的控制通道。
  - question: 手动设置的百分比就是实际转速吗？
    answer: >-
      百分比表示 PWM 占空比，不是 RPM 转速百分比。
      不同风扇的起转要求不同，保存设置后应核对实际转速和温度。
  - question: 多区域曲线可以直接在页面编辑吗？
    answer: >-
      当前曲线编辑器用于单区域。多个区域的通道、温度来源和曲线通过
      配置文件或区域接口设置，页面可以查看区域读数并切换运行模式。
  - question: 读取温度或写入 PWM 失败时会怎样？
    answer: >-
      应用根据连续失败次数尝试全速保护或降级到默认模式，并由看门狗检查进程。
      这些机制仍依赖芯片和驱动正确响应，不能替代实机温度与转速检查。
features:
  - title: 四种运行模式
    icon: fas fa-sliders-h
    excerpt: 默认/自动/手动/全速，灵活切换满足不同场景需求
  - title: 自定义温控曲线
    icon: fas fa-chart-line
    excerpt: 2~10 节点精细控制，自动生成 + 手动微调，SVG 实时预览
  - title: 多层安全防护
    icon: fas fa-shield-alt
    excerpt: 看门狗、异常降级、pwm_enable 自愈、PWM 输出下限
  - title: Web 管理界面
    icon: fas fa-desktop
    excerpt: 深色主题、实时监控、响应式布局，支持密码认证
related_tag: fnos-fan-control
nav:
  - title: 解决什么问题？
    icon: fas fa-question-circle
  - title: 下载安装
    icon: fas fa-download
  - title: 使用教程
    icon: fas fa-book
  - title: 安全机制
    icon: fas fa-shield-alt
  - title: 兼容性
    icon: fas fa-microchip
  - title: REST API
    icon: fas fa-plug
  - title: 更新日志
    icon: fas fa-history
  - title: 技术指标
    icon: fas fa-chart-bar
---

## 解决什么问题？

闲置时希望 NAS 安静一些，长时间读写时又要顾及硬盘温度。这个工具把 CPU 和硬盘温度、风扇转速以及 PWM 占空比放在同一页。单区域可以拖动滑块调速或编辑曲线，多区域可以分别选择运行模式。

以下截图来自 v1.1.3 的 Web 界面，使用模拟数据。读数仅用于演示界面，具体设置要根据风扇规格和实机测量决定。

## 下载安装

### 下载 v1.1.3

**[下载 fan-control-1.1.3.fpk](https://github.com/AriesOxO/fnos-fan-control/releases/download/v1.1.3/fan-control-1.1.3.fpk)** · [所有版本](https://github.com/AriesOxO/fnos-fan-control/releases)

本版修复单区域手动调速保存问题，包含 v1.1.2 的温控曲线修复。

### 安装前提

- x86 平台，fnOS 1.1.8 或更高版本。
- 在飞牛应用中心安装 `python312`，应用本身只用 Python 标准库。

### 安装步骤

**第一步：下载 FPK 安装包**

点击上方下载链接，保存 `.fpk` 文件到本地。

**第二步：上传安装**

打开飞牛管理界面 → 应用中心 → 点击右上角「手动安装」→ 上传 `.fpk` 文件。

**第三步：配置密码（可选）**

安装向导中会提示设置访问密码。如果不需要密码认证，留空即可。

**第四步：访问管理界面**

安装完成后，在飞牛桌面点击应用图标。确认页面能读到风扇转速和温度后再调速。如果显示「仅监控」，请先核对主板驱动和通道支持情况。

### 卸载与重装

卸载前备份自定义曲线和区域配置。重装时若出现「检查用户组失败」，先核实旧应用已卸载，再查看[仓库的重装说明](https://github.com/AriesOxO/fnos-fan-control/blob/v1.1.3/README.md#卸载与重装)。清理流程会删除应用目录与设置。

### 自行打包

```bash
git clone https://github.com/AriesOxO/fnos-fan-control.git
cd fnos-fan-control

# 上传到 fnOS 服务器打包
scp -r src/ user@nas:/tmp/fpk-src/
ssh user@nas 'cd /tmp/fpk-src && fnpack build'
```

## 使用教程

### 运行模式详解

- **默认** 使用内置保守曲线，适合初次安装。
- **自动** 按自定义曲线随温度调节。
- **手动** 固定 PWM 占空比，实际转速以 RPM 读数为准。
- **全速** 将目标占空比调至 100%。

<img src="/assets/images/projects/fnos/auto.png" width="1720" height="1730"
  style="height: auto;" loading="lazy"
  alt="模拟数据下的自动调速，50°C 对应 45% PWM 占空比">

### 自定义温控曲线

1. 在单区域面板选择「自动模式」，点击「编辑曲线」。
2. 设置温度范围并点击「生成」，也可以手动增减节点，保留 2 到 10 个。
3. 按温度升序调整各节点，查看预览，再点击「保存曲线」。
4. 刷新后核对曲线，并观察对应温度下的实际转速。

<img src="/assets/images/projects/fnos/editor.png" width="1720" height="1270"
  style="height: auto;" loading="lazy"
  alt="模拟数据下的六节点曲线编辑器与预览图">

### 多风扇区域控制

如果你的 NAS 有多个风扇，可以为每个风扇区域独立配置：

- **独立绑定 PWM 通道** — 每个区域指定控制哪个物理风扇
- **独立选择温度来源** — CPU 温度、硬盘温度或最高值
- **独立温控曲线** — 不同位置的风扇可以用不同策略

多个区域已配置时，界面分别显示读数和运行模式。上面的曲线编辑器用于单区域，当前多区域的通道和曲线需通过配置文件或区域接口设置。

<img src="/assets/images/projects/fnos/zones.png" width="1720" height="1462"
  style="height: auto;" loading="lazy"
  alt="模拟数据下的 CPU 与硬盘双区域状态及模式切换">

### 密码认证

安装时可设置访问密码，支持两种认证方式：

- **Cookie 模式** — 浏览器登录后自动保持会话
- **Header 模式** — API 调用时在请求头传入密码，便于自动化集成

## 安全机制

软件保护依赖芯片和驱动正确响应。不同风扇的最低起转要求有差异，调速后要确认 RPM 和实际温度。

| 机制 | 触发条件 | 处理方式 |
|------|---------|---------|
| PWM 输出下限 | 写入目标值 | 最低 26/255，约 10% |
| 温度读取失败保护 | 连续 3 次读取失败 | 立即全速运转 |
| 温度持续失败降级 | 连续 5 次读取失败 | 降级到默认模式 |
| PWM 写入失败降级 | 连续 3 次写入失败 | 自动降级 |
| pwm_enable 自愈 | 每个控制周期 | 自动校验并修正芯片控制寄存器 |
| 看门狗 | 主进程崩溃 | 每 5 秒检查一次，尝试恢复自动控制 |

## 兼容性

### 支持的主板芯片

开发机验证的型号为 ITE IT8772E。其他型号通过 hwmon 通用探测，实际支持情况取决于主板接线、驱动和写入权限。

| 芯片系列 | 适配参考型号 |
|---------|-----------|
| ITE | IT8772E（开发测试机型）、IT8786E、IT8688E |
| Nuvoton | NCT6775、NCT6776、NCT6779、NCT6798、NCT6687 |
| Fintek | F71882FG、F71868A |
| 其他 | 探测 pwm1 至 pwm8 |

### CPU 温度传感器

| 平台 | 驱动 | 智能匹配策略 |
|------|------|-------------|
| Intel | coretemp | 优先 Package id 0 |
| AMD Ryzen | k10temp | 按 Tdie、Tccd1、Tctl 顺序匹配 |
| AMD (第三方) | zenpower | 优先 Tdie |
| ARM / 通用 | cpu_thermal | temp1_input |

传感器识别范围与安装包支持的平台不同。当前 FPK 只面向 x86。

## REST API

提供完整的 HTTP API，便于自动化集成和二次开发：

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/status` | GET | 实时状态（温度、转速、PWM、模式、区域） |
| `/api/config` | GET / POST | 读取 / 更新配置 |
| `/api/hardware` | GET | 硬件探测结果（芯片、传感器） |
| `/api/mode` | POST | 切换运行模式（可指定区域） |
| `/api/curve/generate` | POST | 自动生成温控曲线 |
| `/api/zones/{id}/mode` | POST | 切换指定区域模式 |
| `/api/zones/{id}/config` | POST | 更新指定区域配置 |
| `/api/logs` | GET | 获取事件日志 |
| `/api/auth/login` | POST | 密码认证登录 |

## 更新日志

### v1.1.3（最新）
- 修复单风扇区域配置下手动转速未保存到区域配置的问题
- [阅读配置迁移与回归测试复盘]({% post_url 2026-12-13-fnos-fan-control-v1.1.3-fixes %})

### v1.1.2
- 修复单区域配置迁移后温控曲线保存丢失的问题
- 桌面入口改为直接打开应用根路径，移除多余的访问路径配置

### v1.1.1
- 修复 manifest URL 尖括号导致应用中心安装失败
- 修复 v2 配置格式下启动崩溃
- 移除设置界面多余配置项

### v1.1.0
- 加入可选的 Web 访问密码和安装向导配置

### v1.0.1
- 多设备适配：通用 hwmon 探测，支持 ITE/Nuvoton/Fintek 全系列
- 多风扇区域独立控制
- 温控曲线编辑器优化：折叠/展开、节点摘要标签
- 默认模式改为保守曲线
- GitHub Actions 自动构建 FPK

### v1.0.0
- 首个正式版本

## 技术指标

| 指标 | 数据 |
|------|------|
| 开发语言 | Python 3.11+（零外部依赖，仅标准库） |
| 自动化测试 | v1.1.3 共 122 项，覆盖配置、硬件、控制与 Web 接口 |
| CI | GitHub Actions 自动构建 FPK |
| 许可证 | MIT |
