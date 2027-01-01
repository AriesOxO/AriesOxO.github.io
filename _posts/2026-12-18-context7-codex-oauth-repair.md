---
layout: article
author: meow
comments: true
title: "Codex 用 Context7 能搜到库，查文档却一直超时"
description: "在 macOS 上用 Codex 查文档，搜库成功，下一步却接连超时。改用远程 OAuth 后，我又查了一次文档，确认返回的正文能读。"
categories:
  - 工具
tags:
  - AI
  - MCP
type: troubleshooting
---

2026 年 12 月 18 日，我在 macOS 上用 Codex 查文档。Context7 很快就找到了库，接着取文档却连着失败。
我想先重新登录，打开配置才发现，当前用的是本地 stdio，没法直接走 OAuth。
后来把连接改到远程，去浏览器里授权，再查一次，终于拿到了正文。


<!--more-->

## 查询失败，先看错误是什么

终端先后报了两个错。

```text
TimeoutError: The operation was aborted due to timeout
TypeError: fetch failed
```

它们说明请求没有正常完成，没有直接提示需要登录。我也检查了代理环境变量和
`scutil --proxy`，但没有最终定位本地链路失败的根因。

几种报错能说明的事情各不相同。

| 现象 | 能确认的事 |
| --- | --- |
| 库搜索成功，文档查询失败 | 两次请求的结果不同，仍需单独验证文档查询 |
| 超时或 `fetch failed` | 请求失败，不能据此认定账号未登录 |
| 远程 OAuth 接口返回 401 和认证要求 | 接口已响应，需要完成授权 |

## 先确认当前连接方式

我先在终端里查了 Codex 用哪种方式连接 Context7。

```bash
codex mcp get context7
```

输出里有几行决定了接下来怎么做。

```text
transport: stdio
command: npx
args: -y @upstash/context7-mcp
```

这表示 Codex 启动本地 Context7 服务，通过标准输入输出与它通信。
Context7 的官方说明明确指出，stdio 不支持 OAuth；本地连接使用 API key 认证。
所以，直接给这份配置执行 `codex mcp login context7`，无法完成预期的 OAuth 登录。

## 切换到远程 OAuth，再完成授权

我改用官方的远程 OAuth 接口。在我当时安装的 Codex CLI 上，
这条命令改掉了同名服务的连接方式，也自动打开了授权流程。

```bash
codex mcp add context7 --url https://mcp.context7.com/mcp/oauth
```

在浏览器里登录并授权后，终端给出了确认信息。

```text
Successfully logged in.
```

以后需要重新登录，可以单独运行这条命令。

```bash
codex mcp login context7
```

第一次改配置时还碰到一个权限问题。Codex 写不进
`~/.codex/config.toml`，报了 `Operation not permitted`。
这是执行环境的文件写入权限问题，当时全局配置仍未改变。
获得写入权限后，重新执行添加命令才完成切换。

## 登录成功后，再查一次真实文档

授权后，我先核对连接方式和登录状态。

```bash
codex mcp get context7
codex mcp list
```

新的连接方式是 `streamable_http`，服务状态为 `enabled`，认证方式为 `OAuth`。
接着用本机保存的 OAuth 凭据请求新接口。初始化和文档查询都返回了
HTTP 200，JSON-RPC 没有错误，响应中也确实包含文档正文。

已启动的旧会话仍然报错，所以修改全局配置后，还需要重建 MCP 连接或重启 Codex，
让会话使用新配置。仅凭配置已经写入或终端显示登录成功，还不能判断查询已经恢复。

这次验证了远程 OAuth 连接可用，原先本地请求失败的根因仍未确定。
以后再遇到类似问题，我会先确认错误和连接方式，修改配置后用同一类文档查询验收。

## 参考

- [Codex 官方 MCP 配置与登录说明](https://learn.chatgpt.com/docs/extend/mcp)
- [Context7 官方 OAuth 说明](https://github.com/upstash/context7/blob/master/packages/mcp/README.md#oauth-authentication)
