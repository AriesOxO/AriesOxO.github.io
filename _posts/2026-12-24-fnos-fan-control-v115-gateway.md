---
layout: article
title: fnOS 风扇控制开发日志（五）｜v1.1.5，HTTPS 桌面白屏怎么修
author: meow
date: 2026-12-24
description: "fnOS 风扇控制器接入统一网关，用 Unix Socket 和相对 API 路径修复 HTTPS 桌面中的白屏。记录入口配置、权限校验、122 项测试和 1.1.5 的实机安装结果。"
cover: /assets/images/posts/fnos-fan-control-v115-gateway/cover.png
image: /assets/images/posts/fnos-fan-control-v115-gateway/cover.png
tags:
  - fnOS
  - NAS
  - Python
  - 风扇控制
type: development-log
category: 开发记录
project: fnos-fan-control
series: fnOS 风扇控制开发日志
series_order: 5
---

风扇控制器 1.1.5 已经在 fnOS 1.2.1202 上重新安装，桌面内部窗口能正常显示温度、转速和温控曲线。这次改动处理的是 HTTPS 访问下的白屏。应用入口接入飞牛统一网关后，浏览器沿用桌面的访问域名，页面和 API 都从 `/app/fan-control/` 进入。

<!--more-->

<figure>
  <img src="{{ '/assets/images/posts/fnos-fan-control-v115-gateway/cover.png' | relative_url }}"
    width="1600" height="840"
    alt="fnOS 风扇控制器 1.1.5 更新封面，配有修复后的真实桌面窗口"
    fetchpriority="high">
  <figcaption>这次更新把风扇控制器接入 fnOS 统一网关。封面中的界面来自实机。</figcaption>
</figure>

> 页面仍由 Web 技术渲染，在 fnOS 的 iframe 窗口里打开。统一网关负责会话校验和请求转发，应用通过 Unix Socket 提供服务。原有 9511 端口继续保留，桌面入口使用网关路径。

## HTTPS 桌面为什么打开一片空白

[上一篇配置保存排障]({% post_url 2026-12-13-fnos-fan-control-v1.1.3-fixes %})处理了刷新后设置变回原值的问题。这次连页面都打不开。桌面能显示应用图标，点击后弹出窗口，里面却没有温度和风扇数据。换成 HTTPS 地址或反向代理域名，问题仍然存在。

浏览器报出了 `Mixed Content`。桌面页面使用 HTTPS，旧入口却把 iframe 指向应用的 HTTP 9511 端口。同一个域名下，两种协议仍然会形成混合内容。MDN 将 HTTP iframe 列为应阻止的混合内容，浏览器会拦截这类请求。

下面用示例域名表示当时的请求关系，域名已替换。

```text
桌面页面  https://nas.example.com:99/
旧入口    http://nas.example.com:9511/
```

给桌面配置 HTTPS，保护的是桌面这一段访问。应用入口仍然使用 HTTP 时，浏览器还会遇到同样的拦截。反向代理域名也要对应到正确的应用入口和后端服务，单独换域名解决不了这条请求路径的问题。

当时也注意到系统里显示的访问路径为空。这个现象需要结合入口配置判断；真正定位白屏的证据，是浏览器拒绝了 iframe 请求。页面没有加载起来，自然也就看不到里面的数据。

<figure>
  <img src="{{ '/assets/images/posts/fnos-fan-control-v115-gateway/request-flow.svg' | relative_url }}"
    width="900" height="940" loading="lazy"
    alt="旧入口从 HTTPS 桌面访问 HTTP 9511 端口被阻止，新入口沿用桌面 HTTPS 域名，经统一网关转发到 app.sock">
  <figcaption>请求路径对比。示例域名用于说明协议关系，红色箭头表示旧 iframe 请求被浏览器拦截。</figcaption>
</figure>

## 把桌面入口交给统一网关

飞牛的[应用入口文档](https://developer.fnnas.com/docs/core-concepts/app-entry/)区分了端口服务和统一网关。端口服务适合独立访问；需要复用系统访问域名和用户上下文时，可以使用统一网关。

这正好符合风扇控制器的需求。用户已经登录飞牛桌面，再点应用图标，就应该在当前桌面窗口里查看状态。应用不需要另外维护一套 HTTPS 证书和外部入口。

按照[统一网关文档](https://developer.fnnas.com/docs/core-concepts/gateway-registration/)，入口要同时声明 URL 前缀和 Socket 文件名。1.1.5 的 `app/ui/config` 保留管理员入口限制，关键字段改为下面这些。

```json
{
  ".url": {
    "fan-control.Application": {
      "title": "风扇控制器",
      "icon": "images/icon_{0}.png",
      "type": "iframe",
      "protocol": "",
      "gatewayPrefix": "/app/fan-control",
      "gatewaySocket": "app.sock",
      "url": "/app/fan-control/",
      "allUsers": false,
      "control": { "accessPerm": "readonly" }
    }
  }
}
```

`gatewayPrefix` 定义系统注册的路径，`gatewaySocket` 只填文件名。应用要在安装目录的 `${TRIM_APPDEST}/app.sock` 监听 HTTP 请求。网关入口会忽略 `protocol` 和 `port`，因此只修改协议字段无法完成接入。

现在，浏览器请求桌面同源的 `/app/fan-control/`，飞牛校验当前会话，再把请求转给本机的 Unix Socket。HTTPS 在系统入口处理，浏览器不再直接访问应用的 HTTP 9511 端口。

这里的“内部打开”有一个明确边界。界面仍然是 Web 页面，使用 fnOS 提供的 iframe 应用窗口。它沿用桌面的访问地址，无需另开浏览器标签页，也无需用户填写反向代理域名。

## 页面进来了，API 也要走同一个前缀

前端原来使用 `fetch('/api/status')`。开头的斜杠会让浏览器从域名根目录请求 `/api/status`，它不会自动接上应用的网关前缀。页面能显示以后，这种写法还会让数据请求走错地方。

这次把通用 API、登录和认证状态查询都改成相对路径。核心改动只有一行。

```javascript
const r = await fetch('api/' + path, opts);
```

入口 URL 以 `/` 结尾，浏览器会把 `api/status` 解析为 `/app/fan-control/api/status`。服务端收到请求后，先检查管理员身份和路径，再剥离 `/app/fan-control`，交给原有的 `/api/status` 处理逻辑。

<figure>
  <img src="{{ '/assets/images/posts/fnos-fan-control-v115-gateway/api-path.svg' | relative_url }}"
    width="900" height="640" loading="lazy"
    alt="相对路径 api/status 在应用入口下解析为 /app/fan-control/api/status，服务端移除网关前缀后交给原有 /api/status 路由">
  <figcaption>前端保留网关前缀，后端复用原有 API。末尾斜杠影响相对 URL 的解析。</figcaption>
</figure>

服务端还补了没有末尾斜杠时的重定向，保留查询参数。这能让手动输入 `/app/fan-control` 的请求先回到标准入口，避免后续相对路径解析出错。

## 网关之外，还补了哪些安装和退出细节

网关确认用户已登录，应用仍要决定谁可以操作风扇。Unix Socket 服务要求网关提供的 `X-Trim-Isadmin` 为 `true`，入口原有的 `allUsers: false` 和 `accessPerm: readonly` 也保留下来。

应用密码仍然可选。设置密码后，TCP 和网关入口都要通过应用密码验证；未设置时，TCP 保持原有的无密码访问方式。管理员 Header 只在 Unix Socket 服务中使用，TCP 服务不会把这个字段当成密码凭证。

主进程增加一个线程运行 Unix Socket 服务，原来的 TCP 服务继续运行。两个服务共用控制器和配置管理器，收到 SIGHUP 时同时重载密码。SIGTERM 退出时，另一个线程调用 `shutdown()`，让主线程的 `serve_forever()` 正常返回。Python 的 `socketserver` 文档明确要求这两个调用位于不同线程，否则会死锁。

Socket 文件也不能看到就删。异常退出可能留下已经停止监听的 Socket，这种残留可以清理；路径被普通文件占用，或者另一个进程仍在监听，就应当报错。退出时只清理本进程创建的 Socket，避免影响其他文件或服务。

安装向导里原来的端口输入也删掉了。桌面现在从网关进入，让用户继续填写这个端口会造成误解。打包脚本改用官方 fnpack，在临时副本中整理执行权限并排除 Python 缓存，生成 1.1.5 的 `.fpk`。

## 重新安装以后，窗口里有什么

这次在已登录的飞牛浏览器里，通过应用中心手动安装 1.1.5，再从桌面打开风扇控制器。下面这张截图来自 fnOS 1.2.1202 的真实窗口。

<figure>
  <img src="{{ '/assets/images/posts/fnos-fan-control-v115-gateway/fnos-window.png' | relative_url }}"
    width="1188" height="847" loading="lazy"
    alt="fnOS 1.2.1202 内部的风扇控制器窗口，CPU 温度 42°C、硬盘温度 40°C、风扇转速 1293 RPM、PWM 占空比 34%，下方显示温控曲线">
  <figcaption>1.1.5 实机安装结果。读数是截图当时的状态，自动模式来自已有配置，本次验证没有切换模式或修改曲线。</figcaption>
</figure>

CPU 温度、硬盘温度、风扇转速和 PWM 都能读到，温控曲线也正常显示。网关下的 `api/status` 和 `api/config` 请求返回 HTTP 200。

验证分成了本地回归和实机读取两部分。

| 验证范围 | 结果 | 说明 |
| --- | --- | --- |
| 现有测试 | 122 项通过 | 使用 Python 3.12，测试日志为 `Ran 122 tests` 和 `OK` |
| 主进程 | 通过 | 验证启动、SIGHUP 重载和 SIGTERM 退出 |
| fnOS 内部窗口 | 正常显示 | 实机为 fnOS 1.2.1202 |
| 两个读取接口 | HTTP 200 | `/app/fan-control/api/status` 与 `/app/fan-control/api/config` |

实机验证只读取现有状态，没有调整真实风扇模式或曲线，也没有清空日志和删除用户数据。它证明了这台设备上的入口与数据请求已经恢复；不同主板的风扇控制兼容性，仍需各自验证。

截至 2026 年 12 月 24 日，1.1.5 是本次已打包并安装验证的本地调试版本，使用 `--nosign` 构建，代码改动尚未提交或发布到 GitHub。公开 Releases 仍提供 1.1.3，因此本文不放一个尚不存在的 1.1.5 下载链接。正式发布包需要另行完成签名流程。

## 相关记录与资料

- [风扇控制器项目与安装说明](/projects/fnos-fan-control/)
- [风扇控制器的架构设计]({% post_url 2026-03-29-fnos-fan-control-dev-blog-2-architecture %})
- [上一版的配置保存排障]({% post_url 2026-12-13-fnos-fan-control-v1.1.3-fixes %})
- [飞牛应用入口](https://developer.fnnas.com/docs/core-concepts/app-entry/)
- [飞牛统一网关](https://developer.fnnas.com/docs/core-concepts/gateway-registration/)
- [飞牛 fnpack 工具与签名说明](https://developer.fnnas.com/docs/cli/fnpack/)
- [MDN 混合内容说明](https://developer.mozilla.org/en-US/docs/Web/Security/Mixed_content)
- [Python 3.12 socketserver 文档](https://docs.python.org/3.12/library/socketserver.html#socketserver.BaseServer.shutdown)

外部文档于 2026 年 12 月 24 日核对。截图、测试日志和关键配置来自本次本地改动与实机验证。
