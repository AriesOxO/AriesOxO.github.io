---
author: meow
comments: true
title: 关闭 Vue 项目的 Uncaught runtime errors 遮罩（overlay）
description: Vue项目开发时运行时错误遮罩干扰调试，可在vue.config.js的devServer.client中将overlay设为false将其关闭。
categories:
  - 前端开发
tags:
  - Vue
---
## 解决方法
- 在vue.config.js中添加如下配置即可解决

```js
module.exports = defineConfig({
	...
	devServer: {
    client: {
      overlay: false
    }
  }
})

```
[参考网站](https://webpack.docschina.org/configuration/dev-server/#overlay)

