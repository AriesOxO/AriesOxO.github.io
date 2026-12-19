---
layout: project
title: 店务通
description: 基于 Node.js、SQLite 和 Playwright 的多平台商家管理服务，提供经营概览、历史查询、定时同步、钉钉通知和淘宝低星评价只读同步。
tags:
  - Node.js
  - SQLite
  - Playwright
  - Docker
project: dianwutong
tagline: 把多门店经营数据放到同一页，保留查询、同步和异常的依据
order: 5
featured: false
simulated: true
repo: 'https://github.com/AriesOxO/dianwutong'
status: active
version: v0.2.6
color: '#14845e'
preview: /assets/images/projects/dianwutong/desktop-overview.png
preview_alt: 店务通桌面概览，三个演示门店的经营数据和平台同步状态
preview_caption: v0.2.6 本地运行截图；门店、金额和授权状态均为合成演示数据
quick_link: 'https://github.com/AriesOxO/dianwutong/releases/tag/v0.2.6'
quick_label: 查看开源版本
features:
  - title: 经营数据与历史
    icon: fas fa-chart-line
    excerpt: 按门店和平台查看当天与区间数据，区分缺失、真实零值和预计口径。
  - title: 可恢复的同步任务
    icon: fas fa-clock
    excerpt: 持久任务队列、到期补偿和人工重试，保留成功结果与失败明细。
  - title: 独立平台会话
    icon: fas fa-shield-alt
    excerpt: 按平台和应用会话分配浏览器与远程桌面，关闭时回收资源。
  - title: 验证与开源协作
    icon: fas fa-code
    excerpt: 119 项本地回归，Node.js 22/24 CI、密钥扫描与 MIT 开源发行。
---

店务通把多个外卖平台、多个门店的经营数据放到同一页，提供历史查询、
分时同步和钉钉通知。我用这个项目练习从业务边界、数据语义到任务恢复的
完整交付，并把遇到的问题整理成九篇开发记录。

## 为什么做店务通

同一个营业日，门店可能需要分别进入淘宝闪购、美团外卖和京东秒送，核对
不同口径的金额与订单。我的第一步是统一查询和保存的入口，同时保留平台、
日期、数据来源与失败状态。预计收入、财务待结算和未提供指标分别展示，
方便回看和核对。

目前项目按 MIT 许可证开源，已发布
[v0.2.6](https://github.com/AriesOxO/dianwutong/releases/tag/v0.2.6)。
本文中的界面图片取自本地运行页面，门店、金额和授权状态均为合成演示数据。

## 怎样组织实现

后端使用原生 Node.js HTTP 服务，前端使用静态 HTML、CSS 和 JavaScript，
SQLite 保存用户归属、平台授权、营业日期与任务状态。Playwright 提供服务端
浏览器；容器中的远程桌面按平台和应用会话分配独立租约。

这次优化逐步抽出了数据保存、请求校验、浏览器队列、任务调度和远程桌面
模块。平台适配器仍保留在服务文件中，后续拆分需要保持现有数据与接口契约。
详细取舍见[架构记录](/dianwutong/02-architecture/)。

## 怎样判断改动有效

历史同步曾把已有经营指标覆盖为空；后台刷新曾清空未保存输入；慢任务会
错过下一分钟的计划；取消和注销还会碰到资源启动竞态。我为这些具体条件
保留回归，并核对最后的数据库状态与页面回显。

v0.2.6 的本地回归为 119 项全部通过。GitHub CI 的 Node.js 22/24、安全
扫描与容器任务通过，容器中验证了独立桌面、noVNC 静态页面、Chromium、
归属和资源回收。它们覆盖本地接口与基础运行链路，真实商家、账单、通知和
完整 VNC 客户端仍需要对应环境的验收。

| 指标 | 0.2.5 基线 | 优化快照 |
| --- | ---: | ---: |
| 看板 P50 | 200ms | 54.12ms |
| 看板 P95 | 306.78ms | 108.64ms |
| 响应体 | 252,599B | 65,048B |
| 概览 DOM 节点 | 4,420 | 439 |

对比使用相同的 31 门店、92 平台、10,920 条模拟记录，两版各预热 3 次，
再交错测量 25 次。结果来自 Windows 本机，不作为生产 SLA；测量方法与
图表见[性能记录](/dianwutong/07-performance/)。

## 第一次运行

准备 Node.js 22.14 或更新版本及 npm 10 或更新版本。在仓库目录执行：

```bash
git clone https://github.com/AriesOxO/dianwutong.git
cd dianwutong
npm ci
npx playwright install chromium
```

复制 `.env.example` 为 `.env`，填写自己的管理员账号、强口令和随机加密
密钥，再执行 `npm start`。Windows 使用 `Copy-Item .env.example .env`。
生产环境使用 HTTPS 与支持 WebSocket 的反向代理；升级前备份数据和密钥。
完整步骤及兼容范围以[源码 README](https://github.com/AriesOxO/dianwutong#readme)为准。

## 从起点到开源的九篇记录

1. [把多平台经营数据放到一个看板](/dianwutong/01-origin/)：收敛第一版需求。
2. [一次同步会经过哪些边界](/dianwutong/02-architecture/)：职责与技术取舍。
3. [登录成功以后，怎样复用会话](/dianwutong/03-platform-sessions/)：授权与桌面隔离。
4. [昨天还在的收入为何被抹掉](/dianwutong/04-data-history/)：三值语义与历史查询。
5. [到点就运行为什么不够](/dianwutong/05-scheduler/)：持久任务与取消恢复。
6. [后台刷新不该打断输入](/dianwutong/06-interaction/)：草稿、焦点与手机交互。
7. [看板从 200ms 到 54ms](/dianwutong/07-performance/)：可复核的容量对比。
8. [119 项回归怎样建立](/dianwutong/08-testing/)：实际操作与隔离验证。
9. [从私有仓库到开源发行](/dianwutong/09-open-source/)：协作、CI 与开发复盘。

## 当前边界与后续维护

低星评价当前只读同步和查询，自动申诉尚未实现。京东当天的待结算采用
预计口径，页面和通知有明确标记；美团同日多账单的取值仍需要真实样本确认。
此前淘宝评价的 RGV587 人机验证阻塞也不能由模拟测试证明已解除。

后续维护将优先补齐真实账号验收和平台样本，保持失败与未知状态可观察，
并在相同回归约束下继续拆分适配器。我使用 Codex 协助审查和实现，把分工
边界、验证证据与仍未完成的范围都保留在开发记录中。
