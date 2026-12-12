---
title: "fnOS 风扇控制开发日志（二）：架构设计与核心实现"
date: 2026-03-29
categories: [Python, NAS, 开发记录]
tags: [fnOS, 风扇控制, 架构设计, hwmon, sysfs, 开发日志]
project: fnos-fan-control
series: fnOS 风扇控制开发日志
series_order: 2
description: "从 hwmon 通道探测到分区配置，拆解 fnOS 风扇控制器的温度读取、曲线插值和异常处理，区分运行时兼容与落盘迁移。"
---

一块主板上可能有两颗风扇芯片，而且它们都叫自己的第一个通道 `pwm1`。这篇拆开控制器的三个步骤，看看它怎么识别通道、把温度换算成 PWM 占空比，再把设置保存到正确的区域。

<!--more-->

## 核心设计哲学：sysfs 就是抽象层

做硬件控制最容易掉进去的坑是**过度抽象**。一开始我也想过给不同芯片写 Driver 类，搞一套继承体系：

```python
# 反面教材：过度设计
class FanDriver(ABC): ...
class IT8772Driver(FanDriver): ...
class NCT6776Driver(FanDriver): ...
```

后来想明白了——Linux `hwmon` 子系统已经做了这件事。不管底层是 ITE IT8772E 还是 Nuvoton NCT6776，在 `/sys/class/hwmon/` 下看到的接口都是统一的：

```
/sys/class/hwmon/hwmonX/
├── name            # 芯片名称
├── pwm1            # PWM 值 (0-255)
├── pwm1_enable     # 控制模式 (1=手动, 2=自动)
├── fan1_input      # 转速 (RPM)
├── temp1_input     # 温度 (毫摄氏度)
└── temp1_label     # 温度标签
```

所以我把通道管理建立在这组文件接口上。

### 硬件探测的实现

`Hardware.detect_hwmon_paths()` 扫描 hwmon 目录，把 CPU 传感器、硬盘传感器和 PWM 控制芯片分别记录下来。探测 PWM 时，程序检查 `pwm1` 到 `pwm8`，再看有没有同编号、能读到正转速的 `fanN_input`。

探测完所有芯片，才知道有没有重名的通道。下面是 `_build_channel_index()` 的命名规则，略去了转速映射。

```python
channels = [ch for chip in chips for ch in chip["pwm_channels"]]
has_conflict = len(channels) != len(set(channels))
for index, chip in enumerate(chips):
    prefix = f"chip{index}_" if has_conflict else ""
    chip["global_pwm_channels"] = [
        prefix + ch for ch in chip["pwm_channels"]
    ]
```

这样一来，只有一颗芯片的机器可以沿用 `pwm1`。两颗芯片同时提供 `pwm1` 时，配置里就能分别指定 `chip0_pwm1` 和 `chip1_pwm1`。探测到文件后，还要确认驱动支持写入，以及对应风扇能正常响应。

### 温度读取的优先级策略

CPU 温度的读取需要一点技巧。不同平台的温度 label 不一样：

| 驱动 | 依次匹配的标签 |
|------|---------------|
| coretemp | Package id |
| k10temp | Tdie、Tccd1、Tctl |
| zenpower | Tdie、SVI2_P_Core |

匹配不到时尝试 `temp1_input`，`cpu_thermal` 也走这条路径。硬盘读数来自 `drivetemp`，安装脚本会配置开机加载该模块。

## 温控核心：线性插值 + 多层保护

### 温控曲线的工作原理

用户定义一组温度-转速节点，比如：

```
30°C → 20%
50°C → 40%
65°C → 70%
80°C → 100%
```

实际温度落在两个节点之间时，用**线性插值**计算 PWM 值：

```python
def interpolate(temp, curve):
    """线性插值计算 PWM 值"""
    if temp <= curve[0]['temp']:
        return curve[0]['pwm_percent']
    if temp >= curve[-1]['temp']:
        return curve[-1]['pwm_percent']

    for i in range(len(curve) - 1):
        t0, p0 = curve[i]['temp'], curve[i]['pwm_percent']
        t1, p1 = curve[i+1]['temp'], curve[i+1]['pwm_percent']
        if t0 <= temp <= t1:
            ratio = (temp - t0) / (t1 - t0)
            return p0 + ratio * (p1 - p0)
```

例如 55°C 在 50°C 和 65°C 之间，走过了这段区间的三分之一。插值得到 50% 的 PWM 占空比，写入前还要换算到 0–255。风扇实际转速则由转速传感器反馈。

### 控制循环

`fan_controller.py` 的主循环每 N 秒（默认 2 秒）执行一次：

```
读取所有温度 → 遍历每个区域 → 根据模式计算 PWM → 写入 sysfs
```

关键设计决策：**单线程遍历所有区域**。NAS 通常只有 1-3 个风扇区域，单线程足够，避免了多线程同步的复杂度。温度数据一次读取后所有区域共享，减少 sysfs 读次数。

### 多层安全机制

这是整个项目最重要的部分。硬件控制程序如果出问题，后果可能是硬件损坏。我设计了 5 层保护：

**第一层：PWM 输出下限**

```python
ABSOLUTE_MIN_PWM = 26  # 约为满量程的 10%
```

程序给 PWM 指令设了下限。不同风扇的起转要求有差异，实际运行还要检查 RPM。

**第二层：温度读取失败保护**

```
连续 3 次失败 → 所有区域全速运转 (PWM=255)
连续 5 次失败 → 降级到默认保守曲线
```

宁可吵一点，也不能让硬件过热。

**第三层：PWM 写入异常保护**

写 sysfs 文件可能因为各种原因失败（驱动问题、权限问题）。连续 3 次写入失败后，该区域自动降级。

**第四层：pwm_enable 自愈**

有些 BIOS 会定期把 `pwm_enable` 从 1（手动）改回 2（自动）。控制循环每次执行时都会检查并修正这个值。

**第五层：看门狗**

主进程之外有一个独立的 Bash 看门狗进程。如果主进程意外崩溃，看门狗每隔 5 秒检查一次进程，检测到退出后尝试恢复 `pwm_enable=2`，让 BIOS 接管风扇控制。

```
正常退出：SIGTERM → cleanup() → restore_safe_state()
异常崩溃：看门狗轮询检测 → restore_safe_state()
卸载：uninstall 脚本 → 扫描恢复所有 pwm_enable=2
```

## Web 管理界面

### 后端：12 个 REST API

基于 Python 标准库的 `http.server`，用 `ThreadingMixIn` 支持并发请求。

```
GET  /api/status         # 实时温度、转速、PWM、模式
GET  /api/config         # 当前配置
POST /api/config         # 更新配置
GET  /api/hardware       # 硬件探测结果
POST /api/mode           # 切换运行模式
POST /api/curve/generate # 自动生成温控曲线
GET  /api/logs           # 事件日志（最近 100 条）
POST /api/auth/login     # 登录认证
```

安全方面：POST body 限制 4KB 防止滥用，可选密码认证（Cookie + Header 双模式），所有异常捕获不泄露堆栈信息。

### 前端：单文件 SPA

整个前端是一个 `index.html` 文件，包含 HTML + CSS + JavaScript。

页面结构：

```
┌─ 顶部状态栏（应用名 + 运行状态指示灯）──────┐
├─ 告警条（降级/硬件未探测/连接中断）──────────┤
├─ 状态卡片 4 列（CPU温度/硬盘温度/转速/PWM）─┤
├─ 运行模式切换（4 个按钮）────────────────────┤
├─ 温控曲线（SVG 图 + 折叠编辑器）─────────────┤
├─ ▶ 高级设置（折叠面板）──────────────────────┤
├─ ▶ 运行日志（折叠面板）──────────────────────┤
└─ ▶ 使用说明（折叠面板）──────────────────────┘
```

深色主题配色：背景 `#0f1923`，卡片 `#1a2736`，强调色 `#00b4d8`。温度数字会变色：<50°C 绿色 / 50-65°C 橙色 / >65°C 红色。

交互亮点：
- 实时轮询刷新（按配置的轮询间隔）
- 连接失败时指数退避重试（上限 30 秒）
- 温控曲线 SVG 实时预览
- Toast 通知反馈操作结果

## 配置系统的设计

配置采用 JSON 格式，支持两种版本：

**v1 扁平格式**（向后兼容，单风扇场景）：

```json
{
  "mode": "auto",
  "poll_interval": 2,
  "temp_source": "cpu",
  "curve": [
    {"temp": 30, "pwm_percent": 20},
    {"temp": 80, "pwm_percent": 100}
  ]
}
```

**v2 zones 格式**（多区域场景）：

```json
{
  "zones": [
    {
      "id": "zone_cpu",
      "name": "CPU 风扇",
      "channels": ["pwm1"],
      "temp_source": "cpu",
      "mode": "auto",
      "curve": [{"temp": 30, "pwm_percent": 25}, {"temp": 70, "pwm_percent": 90}]
    },
    {
      "id": "zone_disk",
      "name": "硬盘风扇",
      "channels": ["pwm2"],
      "temp_source": "disk",
      "mode": "auto",
      "curve": [{"temp": 30, "pwm_percent": 25}, {"temp": 70, "pwm_percent": 90}]
    }
  ]
}
```

`normalize_config()` 可以把旧配置临时包装为单区结构，读取时不改文件。第一次调用 `update_zone()` 更新区域时，配置管理器会把 `zones` 保存到磁盘。即使只有一个风扇区域，切换模式也可能触发这次迁移。

后来我遇到一个和这个细节有关的问题。界面还在提交全局曲线，控制循环却已经在读区域曲线。我在[第四篇修复记录]({% post_url 2026-12-13-fnos-fan-control-v1.1.3-fixes %})里写了如何复现和验证。

## 下一篇预告

下一篇聊多设备适配的实战经验：不同芯片的坑、FPK 打包的注意事项、测试策略，以及项目的整体复盘。

---

> 项目地址：[fnOS-fan-control on GitHub](https://github.com/AriesOxO/fnOS-fan-control)（MIT 许可证）
