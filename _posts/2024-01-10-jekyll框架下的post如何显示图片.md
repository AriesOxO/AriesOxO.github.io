---
author: meow
comments: true
title: "用 absolute_url 在 Jekyll 文章里引用本地图片"
description: Jekyll文章中显示本地图片的方法：将图片放至站点assets目录后，在Markdown里用absolute_url过滤器生成绝对路径引用。
categories:
  - 前端开发
tags:
  - 工程实践
---

1. 本地资源直接使用绝对路径解决

![20240110163353.png]({{ "/assets/images/blogimg/20240110163353.png" | absolute_url }})
