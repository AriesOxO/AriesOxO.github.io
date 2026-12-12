---
layout: project
featured: true
demo: terminal
preview_caption: 终端示例，确认后才会执行命令。
title: piz
tagline: "用日常语言描述任务，检查生成的终端命令，再决定是否执行。"
description: "piz 是一款 Rust 编写的 CLI 工具，将自然语言翻译为 Shell 命令。支持多 LLM 后端、三层安全防护、本地缓存、命令纠错、交互式对话，跨平台开箱即用。"
repo: https://github.com/AriesOxO/piz
status: active
version: v0.3.3
tags: [Rust, CLI, AI, LLM]
color: "#e8590c"
project: piz
order: 2
quick_link: '#快速安装'
quick_label: 快速安装
features:
  - title: 自然语言驱动
    icon: fas fa-magic
    excerpt: 根据当前操作系统、Shell 和项目类型生成候选命令。
  - title: 三层安全防护
    icon: fas fa-shield-alt
    excerpt: 通过模型提示、本地检查和风险分级，提醒你在执行前核对影响范围。
  - title: 多 LLM 后端
    icon: fas fa-brain
    excerpt: 可选 OpenAI、Claude、Gemini 和本地 Ollama，也支持兼容服务。
  - title: 跨平台开箱即用
    icon: fas fa-laptop-code
    excerpt: Windows / macOS / Linux 统一体验，Homebrew、Cargo、一键脚本多种安装方式
related_tag: piz
nav:
  - title: 它能做什么？
    icon: fas fa-terminal
  - title: 快速安装
    icon: fas fa-download
  - title: 核心能力一览
    icon: fas fa-list
  - title: 安全机制
    icon: fas fa-shield-alt
  - title: 支持的 LLM 供应商
    icon: fas fa-brain
  - title: 技术指标
    icon: fas fa-chart-bar
---

## 它能做什么？

```bash
$ piz 查看磁盘使用情况
  ➜ df -h
  [Y] 执行  [n] 取消  [e] 编辑  [r] 重新生成

$ piz 找出所有大于100M的文件
  ➜ find . -size +100M -type f

$ piz 查看3000端口被谁占用
  ➜ lsof -i :3000
```

以上是类 Unix 环境下的示例。实际输出取决于模型和当前环境。结果不合适时，可以编辑命令，或在确认菜单中选择重新生成。

## 快速安装

**Homebrew（macOS / Linux）：**

```bash
brew install AriesOxO/tap/piz
```

**一键安装脚本：**

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/AriesOxO/piz/main/install.sh | bash

# Windows (PowerShell)
iwr -useb https://raw.githubusercontent.com/AriesOxO/piz/main/install.ps1 | iex
```

**Cargo（全平台）：**

```bash
cargo install piz
```

首次运行自动进入交互式配置向导，选择 LLM 供应商、填入 API Key 即可使用。

## 核心能力一览

| 能力 | 说明 |
|------|------|
| 🗣 自然语言 → 命令 | 描述需求，检查候选命令 |
| 🔧 命令纠错 | `piz fix` 自动诊断失败命令，修复重试最多 3 轮 |
| 💬 交互式对话 | `piz chat` 多轮对话模式，支持上下文跟进 |
| 📖 命令解释 | `piz -e 'command'` 逐参数拆解命令含义 |
| 🎯 多候选方案 | `-n 3` 生成多个命令方案，自主选择 |
| ⚡ 本地缓存 | 按模型、包管理器和终端环境区分命令，默认保留 48 小时 |
| 🐚 Shell 集成 | `piz init` 让 cd/export/source 在当前 Shell 生效，内置 p/pf/pc 快捷别名 |
| 🔄 自动更新 | `piz update` 一键升级，后台静默检查新版本 |

## 安全机制

piz 会提示模型只处理命令请求，再在本地检查生成结果并评估风险。
普通交互模式下，你可以选择执行、编辑、重新生成或取消。
开启自动确认后，工具可能跳过被判为低风险的命令的确认步骤。
涉及文件改动时，请先检查当前目录、目标路径和影响范围。

## 支持的 LLM 供应商

可以配置 OpenAI、Claude、Gemini 和本地 Ollama。
使用兼容 OpenAI 协议的服务时，还可选择 DeepSeek、硅基流动和 OpenRouter 等预设。

## 技术指标

| 指标 | 数据 |
|------|------|
| 开发语言 | Rust（2021 版） |
| 常规 CI 测试 | Ubuntu、Windows |
| 发布构建 | Linux 和 macOS 的 x64、ARM64，以及 Windows x64 |
| 本页对应版本 | v0.3.3 |
| 许可证 | MIT |

[阅读 v0.3.3 的缓存设计取舍]({% post_url 2026-12-13-piz-cache %})
