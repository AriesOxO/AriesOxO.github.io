---
author: meow
comments: true
date: 2023-01-09 08:09:16+00:00
link: http://121.40.199.110/index.php/2023/01/09/pandownload-%e5%8a%a0%e9%80%9f%e8%84%9a%e6%9c%ac%e5%88%b6%e4%bd%9c/
slug: pandownload-%e5%8a%a0%e9%80%9f%e8%84%9a%e6%9c%ac%e5%88%b6%e4%bd%9c
title: "PanDownload 自定义下载接口与脚本制作记录"
description: 介绍用百度网盘会员Cookie与脚本生成器v1.7制作Pandownload不限速接口，并将其放入指定目录供多人共享使用的方法。
wordpress_id: 132
categories:
  - 后端开发
tags:
  - 工具
---

如何制作百度网盘不限速接口
自制 Pandownload 接口适用于一个会员账户可多人共享下载不限速特权，无需登录，下载可直接轻松跑满带宽！
保姆级教程，大家跟着操作一遍即可学会
自制需要准备东西：
一个百度网盘会员账户
百度网盘获取 Cookie 工具
脚本生成器 v1.7
会员账号需要各位自行准备，但软件和工具我都有给大家准备好
![Pandownload 加速脚本制作配图1]({{ '/assets/images/posts/2023-01-09-pandownload/01.svg' | relative_url }})



## 1.1 自动获取 Cookie



首先打开文件夹"百度网盘获取 Cookie 工具"，找到文件夹内的“百度网盘获取 Cookie 工具.exe”，打开此软件
点击左上角的“开启”，开启后此软件会自动抓取制作者的网盘 Cookie
![1.1 自动获取 Cookie配图2]({{ '/assets/images/posts/2023-01-09-pandownload/02.svg' | relative_url }})
开启后，请切记不要关闭此软件，将其最小化放置在后台即可
![1.1 自动获取 Cookie配图3]({{ '/assets/images/posts/2023-01-09-pandownload/03.svg' | relative_url }})



## 1.2 登录网盘



Cookie 工具打开后，需要电脑登录百度网盘软件，最好是百度网盘软件，登录网页端的方法此文暂时不介绍
找到“设置”按钮
![1.2 登录网盘配图4]({{ '/assets/images/posts/2023-01-09-pandownload/04.svg' | relative_url }})
点击设置进去，选择“传输”，找到“其他设置”
![1.2 登录网盘配图5]({{ '/assets/images/posts/2023-01-09-pandownload/05.svg' | relative_url }})
进入“其他设置”后，将其“代理模式”更改为“使用 IE 代理”，然后点击确定
![1.2 登录网盘配图6]({{ '/assets/images/posts/2023-01-09-pandownload/06.svg' | relative_url }})
此时在一直打开着的“百度网盘获取 Cookie 工具”上即可看到被记录和抓取的 Cookie
![1.2 登录网盘配图7]({{ '/assets/images/posts/2023-01-09-pandownload/07.svg' | relative_url }})
如果没有被及时抓取到 Cookie，多重复几遍“更换代理模式”的步骤即可



## 1.3 脚本制作



打开我为大家提供的“脚本生成器 v1.7_GUI.exe“软件
![1.3 脚本制作配图8]({{ '/assets/images/posts/2023-01-09-pandownload/08.svg' | relative_url }})

然后将我们已经抓取到的 cookie 复制进脚本制作器内，让脚本制作器帮我们生成脚本
![1.3 脚本制作配图9]({{ '/assets/images/posts/2023-01-09-pandownload/09.svg' | relative_url }})

以下两栏可自定义（不影响脚本正常使用）：
![1.3 脚本制作配图10]({{ '/assets/images/posts/2023-01-09-pandownload/10.svg' | relative_url }})

接口的标题为对应为：脚本的文件名
输入接口的简介对应为：在 Pandownload 软件内展示的接口名

其余需要复制粘贴至脚本制作器，注意不要粘贴错栏了

都复制粘贴完成后，点击“点我制作！”
![]（https://img-blog.csdnimg.cn/img_convert/3022a82901469a493c0e03a9270373d5.png）

此时你的脚本接口就会被自动生成在“我的脚本”文件夹内，一个全新的不限速接口也算是诞生了！



## 1.4 不限速接口配置到 Pandownload



接口制作好以后，我们将对应的接口上传到 Pandownload 软件内即可
将接口放在下方文件夹内（注意不要放错了地方） ：Pandownload\PanData\script\default



## 1.5 软件测试



制作好的软件可以自行检测一番，看看是否可用，小资源自制的接口速度如下：
![1.5 软件测试配图11]({{ '/assets/images/posts/2023-01-09-pandownload/11.svg' | relative_url }})

不限速脚本制作工具合集
链接：https://ziyuanhuishequ.lanzoui.com/inkllr1m12d
解压密码：zyhsq
