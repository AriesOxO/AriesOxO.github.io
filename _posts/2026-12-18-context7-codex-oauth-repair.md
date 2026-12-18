---
layout: article
author: meow
comments: true
title: Context7 查询失败后，我怎样恢复了文档查询
description: "记录一次 Codex 中 Context7 查询失败的排查：检查 stdio 配置，切换远程 OAuth，处理配置写入权限，并用真实查询验证恢复。"
categories:
  - 工具分享
tags:
  - Codex
  - MCP
  - AI
type: troubleshooting
---

2026 年 12 月 18 日，我在 macOS 上用 Codex 查询 Context7 文档。
库搜索成功了，取文档却连续失败。我起初想到重新登录，检查配置后才发现：
当前连接是本地 stdio，无法直接进行 OAuth 登录。最终切换到远程 OAuth，
完成浏览器授权后，实际文档查询恢复了。

<!--more-->

## 查询失败，先看错误是什么

这次遇到的错误先后是：

```text
TimeoutError: The operation was aborted due to timeout
TypeError: fetch failed
```

它们说明请求没有正常完成，没有直接提示需要登录。我也检查了代理环境变量和
`scutil --proxy`，但没有最终定位本地链路失败的根因。

排查时，我把几种现象分开看：

| 现象 | 能确认的事 |
| --- | --- |
| 库搜索成功，文档查询失败 | 两次请求的结果不同，仍需单独验证文档查询 |
| 超时或 `fetch failed` | 请求失败，不能据此认定账号未登录 |
| 远程 OAuth 接口返回 401 和认证要求 | 接口已响应，需要完成授权 |

## 先确认当前连接方式

在终端查看 Context7 的配置：

```bash
codex mcp get context7
```

当时的关键输出是：

```text
transport: stdio
command: npx
args: -y @upstash/context7-mcp
```

这表示 Codex 启动本地 Context7 服务，通过标准输入输出与它通信。
Context7 的官方说明明确指出，stdio 不支持 OAuth；本地连接使用 API key 认证。
所以，直接给这份配置执行 `codex mcp login context7`，无法完成预期的 OAuth 登录。

## 切换到远程 OAuth，再完成授权

这次我选择了官方远程 OAuth 接口。以下命令在本次使用的 Codex CLI 中，
将同名服务改为远程连接，并自动启动了授权流程：

```bash
codex mcp add context7 --url https://mcp.context7.com/mcp/oauth
```

在浏览器登录 Context7 并授权后，终端返回：

```text
Successfully logged in.
```

如果需要单独发起或重新进行登录，可以执行：

```bash
codex mcp login context7
```

这里还有一个容易混淆的插曲：第一次修改时，Codex 无法写入
`~/.codex/config.toml`，报了 `Operation not permitted`。
这是执行环境的文件写入权限问题，当时全局配置仍未改变。
获得写入权限后，重新执行添加命令才完成切换。

## 登录成功后，再查一次真实文档

我先检查配置和认证状态：

```bash
codex mcp get context7
codex mcp list
```

新的连接方式是 `streamable_http`，服务状态为 `enabled`，认证方式为 `OAuth`。
接着，我使用本机保存的 OAuth 凭据请求新接口：初始化和文档查询都返回了
HTTP 200，JSON-RPC 没有错误，响应中也确实包含文档正文。

已启动的旧会话仍然报错，所以修改全局配置后，还需要重建 MCP 连接或重启 Codex，
让会话使用新配置。仅凭配置已经写入或终端显示登录成功，还不能判断查询已经恢复。

这次验证了远程 OAuth 连接可用，原先本地请求失败的根因仍未确定。
以后再遇到类似问题，我会先确认错误和连接方式，修改配置后用同一类文档查询验收。

## 参考

- [Codex 官方 MCP 配置与登录说明](https://learn.chatgpt.com/docs/extend/mcp)
- [Context7 官方 OAuth 说明](https://github.com/upstash/context7/blob/master/packages/mcp/README.md#oauth-authentication)
