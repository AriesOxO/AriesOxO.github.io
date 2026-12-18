---
layout: article
author: meow
title: "把 Qwen4-35B-A3B 跑在 8 GB 显存电脑上：Windows 本地部署实录"
date: 2026-12-18
description: "记录我如何在 Windows、RTX 3070 Ti 8 GB 和 32 GB 内存上运行 Qwen4-35B-A3B，配置 llama.cpp、视觉投影文件与局域网 API，并用实测结果选择上下文参数。"
categories: [AI, 本地模型]
tags: [Qwen, llama.cpp, Windows, GPU, AI]
type: article
---

我在 Windows 电脑上部署了一个本地大模型，最初是想让家里的其他设备也能连上来使用。模型终于开始回答问题后，我又冒出一个新问题：它正在占多少显存和内存？GPU 与 CPU 有没有一起工作？这篇先记录本地模型怎样在这台电脑上跑起来，也为后来做屏脉 GlanceRelay 留下起点。

<!--more-->

这次搭建参考了 Oct0pu5（Lancet Ross）在 LINUX DO 分享的
[《Qwen4-35B-A3B 的 8G 显存本地部署指南》](https://linux.do/t/topic/3324421)。
同样是 8 GB 显存，原帖的笔记本有 24 GB 内存，用的是 `UD-IQ3_XXS`。
我的台式机有 32 GB 内存，正好能试试作者为这档内存建议的 `UD-IQ4_XS`。

![本地模型运行结构：GGUF 分片和视觉投影文件由 llama.cpp 服务加载，在 CPU 与 GPU 之间协作，并向本机与可信局域网客户端提供接口](/assets/images/posts/qwen4-local-model/local-model-architecture.svg)

## 先看机器，再决定运行方式

这台电脑的配置是 Intel Core i7-12700、NVIDIA RTX 3070 Ti 8 GB 显存、约 32 GB 内存。模型使用 Qwen4-35B-A3B 的 UD-IQ4_XS GGUF 量化版本，两份权重分片加起来约 29.84 GiB，另有一份约 0.84 GiB 的 <code>mmproj-F16.gguf</code> 视觉投影文件。

接近 30 GiB 的模型不可能完整塞进 8 GiB 显存。我沿用 llama.cpp 的 Windows 预编译运行文件，配合随发行包提供的 CUDA 与 GGML 动态库，让服务把工作分配给 GPU 与 CPU。模型权重放在 NVMe 固态盘，并按两个分片保存在同一模型目录。

## 从哪里下载引擎和模型

1. 在 PowerShell 里运行 `nvidia-smi`，确认显卡与驱动版本。原帖演示用的是 b13065，
   我实测用的是 [llama.cpp b13171](https://github.com/ggml-org/llama.cpp/releases/tag/b13171)。
   选择与驱动兼容的 Windows x64 CUDA 构建，把程序和配套运行库一起解压到 `llama-cpp`。
   在模型根目录运行 `.\llama-cpp\llama-server.exe --version`，核对构建号。
2. 打开 Unsloth 的 [UD-IQ4_XS 目录](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF/tree/main/UD-IQ4_XS)，
   把两个分片放在同一文件夹。仓库标注的 20.5 GB 和 11.5 GB 换算后约为 19.11 GiB 和 10.73 GiB。
3. 需要发图片时，从同一仓库取 [mmproj-F16.gguf](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF/blob/main/mmproj-F16.gguf)，
   与权重放在一起。只做文字对话可以跳过这一步。

## 下载启动和停止脚本

**[下载 Windows 启停脚本包](/assets/downloads/qwen4/qwen4-windows.zip)**（仅含两个 PowerShell 文件）。
也可以分别另存 [Start-Qwen4.ps1](/assets/downloads/qwen4/Start-Qwen4.ps1)
和 [Stop-Qwen4.ps1](/assets/downloads/qwen4/Stop-Qwen4.ps1)。

把压缩包中的两个文件解压到和 `llama-server.exe` 同一层。
这两个脚本是我根据本机版本整理的，下载引擎时不会附带。下面以 `D:\Local Model` 为例。

~~~text
Local Model/
├── llama-cpp/
│   ├── llama-server.exe
│   ├── 配套的 DLL 文件
│   ├── Start-Qwen4.ps1
│   └── Stop-Qwen4.ps1
└── Qwen4-35B-A3B/
    ├── Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf
    ├── Qwen4-35B-A3B-UD-IQ4_XS-00002-of-00002.gguf
    └── mmproj-F16.gguf（可选）
~~~

## 第一次启动，看到什么才算成功

在资源管理器中打开 `Local Model` 文件夹，在地址栏输入 `powershell` 并回车。
如果使用开始菜单打开 PowerShell，先运行 `Set-Location 'D:\Local Model'`，路径换成自己的。

~~~powershell
.\llama-cpp\Start-Qwen4.ps1
~~~

脚本按自身位置查找模型，默认仅监听本机，先用纯文字模式、16K 上下文和 2048 MiB 专家缓存。
加载期间最多等四分钟。看到“Qwen4 已就绪”后，打开浏览器访问
`http://127.0.0.1:8888/`，输入“请用一句话介绍自己”。看到回复才说明模型能实际生成文字。
服务在后台运行，关闭网页或 PowerShell 窗口后仍会占用内存和显存。

如果 Windows 提示下载的脚本未签名，先用记事本检查两份文件。确认可信后，
在文件属性里勾选“解除锁定”并应用。如果电脑策略仍禁止脚本，可用下文的前台命令。

## 用完怎样停止，改完参数怎样重启

等当前回答结束，在同一目录执行下面的命令。停止脚本会核对程序路径、模型别名、监听地址与端口，
直接结束匹配的服务进程。正在生成的回答会中断。

~~~powershell
.\llama-cpp\Stop-Qwen4.ps1
Get-NetTCPConnection -LocalPort 8888 -State Listen -ErrorAction SilentlyContinue
~~~

看到“已停止 Qwen4 进程”或“Qwen4 当前已停止”，并且第二条命令没有输出，就可以关掉窗口。
若仍有监听，先核对占用端口的程序。重复启动已就绪的服务不会替换参数，
要把上下文调到 32K可以先停止，再运行下面这一行。

~~~powershell
.\llama-cpp\Start-Qwen4.ps1 -CtxSize 32768 -MoeCacheMiB 2048
~~~

## 不用脚本，怎样在前台看启动日志

先停掉后台服务。下面这组命令从同一个根目录运行，沿用我这版引擎的混合推理参数。
两份权重都要在，命令只指定第一份。此例用于文字对话，保留窗口，在这个窗口按 **Ctrl+C** 停止。

~~~powershell
$model = '.\Qwen4-35B-A3B\Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf'
$options = @(
    '-m', $model, '--alias', 'qwen4-35b-a3b-ud-iq4_xs',
    '--host', '127.0.0.1', '--port', '8888',
    '-ngl', '99', '-ncmoe', '40', '--moe-cache-mib', '2048',
    '--moe-cache-cpu-share', '0.75', '-np', '1', '-c', '16384',
    '-fa', 'on', '-ctk', 'q4_0', '-ctv', 'q4_0',
    '--load-mode', 'mmap', '--lazy-mode', 'on',
    '-ot', 'per_layer_token_embd=CPU', '--jinja',
    '--no-ui-mcp-proxy', '--no-agent'
)
.\llama-cpp\llama-server.exe @options
~~~

如果提示参数无法识别，用 `.\llama-cpp\llama-server.exe --help` 核对当前构建，
尤其是专家缓存和按需加载选项。后台启动失败时，可以这样看最后 40 行日志。

~~~powershell
Get-Content .\llama-cpp\qwen4-server.err.log -Tail 40
~~~

我第一次发图片时，文字聊天正常，图片却返回 HTTP 500。检查 `/props` 才发现
`vision` 为 `false`。补齐匹配的视觉投影文件，停止服务并重新运行启动脚本后，
测试图中的蓝色圆形被正确识别。下载版默认只加载文本权重。要发图片，先用停止脚本结束服务，再运行下面的命令。它会用 CPU 做视觉编码，
并检查服务是否已开启图片输入。如果加载视觉组件时出现 `GGML_ASSERT(ctx->mem_buffer != NULL)`，
先检查任务管理器里“内存 → 已提交”的余量，关闭占用较大的程序，或去掉 `-WithVision` 先用文字模式。

~~~powershell
.\llama-cpp\Start-Qwen4.ps1 -WithVision
~~~

## 如何验证接口能返回回答

服务启动后，先在模型电脑本机检查健康状态和模型列表：

~~~powershell
Invoke-RestMethod 'http://127.0.0.1:8888/health'
Invoke-RestMethod 'http://127.0.0.1:8888/v1/models'
~~~

看到健康状态为 `ok`，再确认模型列表中有下面的 ID。我还会发一条短消息，检查返回的正文。

~~~powershell
$body = @{
    model = 'qwen4-35b-a3b-ud-iq4_xs'
    messages = @(@{role = 'user'; content = '请用一句话介绍自己。'})
    max_tokens = 128
    stream = $false
    chat_template_kwargs = @{enable_thinking = $false}
} | ConvertTo-Json -Depth 6
$params = @{
    Uri = 'http://127.0.0.1:8888/v1/chat/completions'
    Method = 'Post'
    ContentType = 'application/json; charset=utf-8'
    Body = [Text.Encoding]::UTF8.GetBytes($body)
    TimeoutSec = 180
}
(Invoke-RestMethod @params).choices[0].message.content
~~~

本机还可以直接打开服务自带的聊天页面。兼容 OpenAI API 的客户端使用 <code>http://127.0.0.1:8888/v1</code> 作为接口地址，模型 ID 为 <code>qwen4-35b-a3b-ud-iq4_xs</code>。地址和模型 ID 不是一回事，客户端若分开填写基础地址和路径，只添加一次 <code>/v1</code>。

## 让可信局域网里的设备连接

需要其他设备使用时，先停止服务，再运行 `.\llama-cpp\Start-Qwen4.ps1 -ListenAddress 0.0.0.0` 监听全部 IPv4 网卡，并在 Windows 防火墙中只允许可信的专用网络与指定服务程序访问 TCP 8888。在电脑上用 `ipconfig` 查当前网卡的 IPv4 地址。手机浏览器打开 `http://电脑的IPv4地址:8888/`，客户端的基础地址末尾再加 `/v1`。

我这套服务当前没有配置 API 身份验证，使用 HTTP 明文传输。因此局域网开放有明确边界：只用于可信的家庭网络，不做路由器公网端口映射，也不要把端口暴露到互联网。对外开放前应先增加适当的身份验证和加密。想恢复仅本机访问，可以将监听范围设回 <code>127.0.0.1</code>。

另一个实际边界是服务按单个生成槽运行。多台设备可以发请求，但请求会排队，并不意味着模型能同时生成多个回答。模型所在电脑也需要保持开机，不能进入睡眠。

## 用测量代替猜参数

12 月 16 日，我用同一段 366 token 的提示词做了短测。每组先预热，再测两轮，每轮生成 128 个 token。
下表把进程工作集上限固定为 30 GiB，方便单独比较专家缓存的影响。

| 上下文上限 | 专家缓存 | 平均耗时 | 生成速度（token/秒） |
|---|---:|---:|---:|
| 32K | 2048 MiB | 4.81 秒 | 35.38 |
| 32K | 3072 MiB | 4.24 秒 | 40.49 |
| 128K | 2048 MiB | 4.20 秒 | 43.90 |
| 128K | 3072 MiB | 13.40 秒 | 26.79 |

32K 下多给专家缓存 1 GiB，平均快了 0.57 秒。把上下文上限调到 128K，再多给同样的缓存，
请求反而多花了 9.20 秒。我回头看了提示词处理速度，发现它从每秒 287.06 个 token 降到了 42.48 个。
所以我自己调参用的脚本保留 32K 和 3072 MiB，我个人使用的管理器（脚本包不含此工具）里保存的 128K 配置则搭配 2048 MiB。

这些短请求也没有证明模型通过了完整 128K 上下文的压力测试。长提示词、长时间运行和多设备并发还应分别测试。如果调整上下文、缓存、线程或 CPU 分担比例，每次只改少量参数，再观察真实工作负载、显存余量、可用物理内存和日志。

## 想看模型工作时，屏幕上却少一个观察窗口

模型能够在本机和家庭网络里回答问题后，我开始一边使用它，一边想知道电脑整体负载发生了什么。任务管理器虽然能看硬件，但我想把常看的指标持续放在旁边，不必在桌面窗口间切换。手边正好有一台旧 Android 手机，于是我决定先做一个 Windows 监视服务，再做适合手机横屏查看的仪表盘。

这就引出了下一篇：[从本地模型监控需求出发：把旧手机变成 Windows 性能屏]({% post_url 2026-12-18-glancerelay-origin %})。项目介绍和当前下载也在[屏脉 GlanceRelay 项目页]({{ '/projects/glancerelay/' | relative_url }})。
