---
layout: article
last_modified_at: 2026-12-28
title: 图解小辣 Agent 设计与实现
description: 从架构选型到实测复盘，用八个真实业务问题和二十一张图讲懂辣评助手。
permalink: /laping-agent/
tags: [辣评, AI, Go, Vue]
---

给小说比赛做一个助手，怎样让它能查两张榜，又不会从一句“能改名吗”里听出一条改名命令？这套图解从辣评 v2.1.7 讲起，更新到 2026 年 12 月 28 日的主线修复。一次真实联调中，小辣明明查到了 44 条评论，却只回了一句追问。[第二篇讲新流程如何判断查齐]({% post_url 2026-12-27-xiaola-planning %})，[第八篇用七组离线回放验证修复]({% post_url 2026-12-27-xiaola-evaluation %})。

第一次做助手，建议从第一篇顺读。已有聊天入口，想接业务数据，可以先看第二、四、五篇。准备让助手改数据，先读第六、七篇，再用第八篇检查遗漏。

## 一　搭起一个能查数据的助手

[01 · 架构选型]({% post_url 2026-12-27-xiaola-architecture %})　先用两种业务判断什么时候需要框架

[02 · 多步查询]({% post_url 2026-12-27-xiaola-planning %})　跟着一次提问看工具怎样接力

## 二　让助手找对依据和对象

[03 · 页面与记忆]({% post_url 2026-12-27-xiaola-boundaries %})　让同名作品和上一轮对话对得上

[04 · 规则检索]({% post_url 2026-12-27-xiaola-knowledge %})　用照片数量解释找资料和追问的顺序

[05 · 榜单追问]({% post_url 2026-12-27-xiaola-rankings %})　区分列表位置、名次与统计范围

## 三　让每次状态变化有据可查

[06 · 笔名修改]({% post_url 2026-12-27-xiaola-profile %})　让误判和并发改名停在保存之前

[07 · 消息回执]({% post_url 2026-12-27-xiaola-inbox %})　新消息插队后仍然打开原来那封信

## 四　复盘一次故障与修复

[08 · 实测复盘]({% post_url 2026-12-27-xiaola-evaluation %})　从真实联调失败到七组修复回放

[返回辣评项目]({{ '/projects/laping-platform/' | relative_url }})
