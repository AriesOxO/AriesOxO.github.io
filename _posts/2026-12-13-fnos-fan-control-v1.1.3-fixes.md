---
author: meow
comments: true
title: "fnOS 风扇控制开发日志（四）｜v1.1.3：为什么保存成功，刷新后却变回原值？"
date: 2026-12-13
categories:
  - 开发记录
  - NAS
tags:
  - fnOS
  - 风扇控制
  - Python
  - 开发日志
project: fnos-fan-control
series: fnOS 风扇控制开发日志
series_order: 4
description: "从单区域配置迁移追踪 fnOS 风扇控制器的保存问题，比较 v1.1.2 和 v1.1.3 的修复，展示曲线落盘与手动转速回读两种回归测试。"
---

只配置一个风扇区域，切换一次模式，配置文件就可能换了结构。界面照常提示保存成功，刷新却又读到旧值。追踪温控曲线和手动转速的读写路径后，我给这两个问题选了不同的修复位置。

<!--more-->

## 一次模式切换改变了什么

[架构篇]({% post_url 2026-03-29-fnos-fan-control-dev-blog-2-architecture %})写过，早期的配置把曲线和手动转速放在顶层。支持多区域后，每个区域可以设置自己的曲线。即使界面上只有一个区域，磁盘上也可能是两种格式中的任意一种。

| 设置 | 旧版扁平配置 | 新版单区域配置 |
|---|---|---|
| 模式 | `mode` | `zones[0].mode` |
| 温控曲线 | `curve` | `zones[0].curve` |
| 手动 PWM 占空比 | `manual_pwm_percent` | `zones[0].manual_pwm_percent` |

读取旧文件时，`normalize_config()` 临时包装出一个默认区域。真正改变文件的是切换模式时的一次写入。控制器调用 `update_zone()` 保存模式，这时才把原来的字段放进 `zones`。

旧界面仍向 `/api/config` 提交顶层字段。后端将新值合并到配置，校验器发现已有 `zones`，就从区域里取值。于是请求顺利结束，区域里的旧值也原样留了下来。

## v1.1.2 把曲线写回唯一区域

我保留了曲线编辑器原来的请求方式，在配置管理器中加了一条明确的规则。只有当前恰好一个区域、请求包含曲线且没提交整个区域列表时，才把新曲线合并进该区域。

```python
zones = self._config.get("zones", [])
if len(zones) == 1 and "curve" in partial and "zones" not in partial:
    merged["zones"] = [{**zones[0], "curve": partial["curve"]}]
```

这样既保留了区域原有的模式、通道和温度来源，也不会在多区域时擅自替用户选一个风扇。这个版本还简化了飞牛桌面入口，点击图标就能打开管理界面。

## v1.1.3 让滑块明确指定区域

随后我发现手动模式下的滑块也会丢设置。这次界面已能从加载的配置里拿到区域 ID，后端又有现成的区域更新接口，直接给请求指明目标就够了。

<img src="/assets/images/projects/fnos/manual.png" width="1720" height="1144"
  style="height: auto;" loading="lazy"
  alt="模拟数据下的手动模式，滑块设为 65%">

*图中为 v1.1.3 前端和模拟读数。65% 表示 PWM 占空比，实际转速要看 RPM 读数。*

加载的配置有且只有一个区域时，滑块把目标值提交到 `/api/zones/{id}/config`，成功后同步页面里的区域值。加载的是旧版扁平配置时，界面仍保留原有的全局提交路径。

## 怎么确认改动真的留了下来

我把两种验证分别写进配置测试和 Web 接口测试。

1. **重新打开配置文件。** 在老格式下保存曲线，重新创建配置管理器读回。随后切换到自动模式，触发区域迁移，再保存另一条曲线。再次从磁盘读入，检查曲线已变，模式仍是 `auto`。
2. **通过另一个请求读回。** 向默认区域提交 `manual_pwm_percent: 65`，先检查更新响应，再发起独立的 `GET /api/config`，检查 `zones[0].manual_pwm_percent` 也是 65。

这两条测试覆盖的范围不同。第一条验证重新加载文件后的值，第二条验证服务运行期间的接口读写一致性。第二条还没有覆盖浏览器从旧配置打开后、不刷新就切换模式再拖动滑块的完整过程。这是后续值得补的一条端到端用例。

这次复盘让我给配置迁移多加了一个检查步骤。除了用旧文件启动程序，还要从旧界面改一个值，经过一次迁移，再从真正使用它的地方读回来。

## 下载与代码

- [项目说明与安装步骤](/projects/fnos-fan-control/#下载安装)
- [下载 v1.1.3 FPK](https://github.com/AriesOxO/fnos-fan-control/releases/download/v1.1.3/fan-control-1.1.3.fpk)
- [曲线保存修复与测试](https://github.com/AriesOxO/fnos-fan-control/commit/4963ae8)
- [手动模式修复与测试](https://github.com/AriesOxO/fnos-fan-control/commit/530bd51)
