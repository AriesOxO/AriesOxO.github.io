---
layout: article
title: "用一个 Git 仓库同步 Mac 和 Windows 上的 Codex 技能"
author: meow
date: 2026-12-24
description: "Mac 上有 52 个自定义技能，Windows 上有 20 个。我把两份配置合进一个私有 Git 仓库，给 Claude Code 做第一次预检时，有 6 个文件得停下来看看。"
cover: /assets/images/posts/codex-profile-sync/cover.png
image: /assets/images/posts/codex-profile-sync/cover.png
tags:
  - AI
  - Codex
  - Claude Code
  - Git
  - Python
type: article
categories:
  - AI
---

把 Mac 上的 Codex 配置搬到 Windows 时，我差点沿用了一个有问题的字体检查脚本。两台电脑上都有 `ui-ux-pro-max`，连字体数据都一样。可把同一个 Google Fonts 地址交给它们，Mac 备份里的函数说行，Windows 上的说不行。

<!--more-->

<figure>
  <img src="/assets/images/posts/codex-profile-sync/cover.png" alt="相同的技能从 Git 仓库分发到两台电脑，凭据分别留在本机" />
  <figcaption>我把两台电脑要共用的文件放进 Git，安装时再选目标助手。</figcaption>
</figure>

## 同名的技能，留哪一份？

我挑了三个地址，在 Windows 上分别跑了两份代码。Google Fonts 的 Roboto 页面和 GitHub 上的 google/fonts 仓库都应该通过，随手选的 example.com 应该被拒绝。Windows 那份把三个地址全拒了。

出问题的函数很短。它要检查网址里有没有用户名、密码或端口，结果 Windows 版有一行长这样。

```python
has_credentials_or_port = "[已排除凭据]"
```

这几个字看起来像一句备注，Python 却会把它当成非空字符串。后面的 `if` 每次都会成立，程序直接返回 `False`，根本走不到检查域名的地方。Mac 备份里还留着原来的判断。

```python
has_credentials_or_port = bool(
    parsed.username or parsed.password or parsed.port
)
```

我想保留 Windows 上用惯了的中文说明，也想要 Mac 这几行代码。最后只换了校验脚本。这才有了后来那条同步规则。遇到两份内容不同的文件，先把差异列出来，别拿修改日期替我做决定。

## 52 加 20，怎么剩下了 61？

Mac 的 52 个自定义技能里，有 33 个跟博客有关。全栈开发、故障排查和 Breeze 的音视频工具则在 Windows 这边。两份清单有 8 个重名，合起来是 64 个。我又去掉了已经不用的飞书通知和 Obsidian，顺手把重复加载全局规则的 `global-agents` 也拿掉了。

挑出这 61 个以后，我还得决定哪些文件可以跟着走。拿这篇博客来说，我希望换台电脑，助手照样知道写完初稿要单独润色、复核事实，再开桌面和手机预览。至于生图时从哪儿取口令，Mac 已经有钥匙串，Windows 也有自己的 DPAPI。我不想为了画张配图，先把另一台机器上的凭据搬过来。

<figure>
  <img src="/assets/images/posts/codex-profile-sync/mapping.png" alt="Codex 分别安装两组技能，Claude Code 合并到同一个 skills 目录，两端分开记录同步状态" />
  <figcaption>仓库里的路径保留了技能来源。落到本机哪个目录，由同步命令里的目标参数决定。</figcaption>
</figure>

我给私有仓库留了两个入口。Codex 读根目录的 `AGENTS.md`，Claude Code 从 `CLAUDE.md` 引用同一份维护说明。这里写的是怎样改仓库。平时写博客、生图用的偏好另放在 `rules/common.md`，安装时再合进各自的全局指令。

这样做有个挺方便的地方。我可以让 Claude Code 帮我修 Codex 的技能。只要目标选的是 `codex`，脚本就不会顺手改掉 Claude Code 自己那份。

## 换台电脑，先看它准备改什么

我让 Codex 写了个 Python 脚本，叫 `sync.py`。下面是我在 Windows 上用的命令，需要 Git 和 Python 3.10 或更高版本。脚本在我的配置仓库里，如果你也想写一个，可以先照着后面的判断试试。

```sh
python -X utf8 sync.py status --target codex
```

下面是首次应用前的 Windows 预检结果，省去了本机路径。

```text
跳过由应用管理的 ego-browser 10
一致 120，新增 329，更新 1，冲突 0
将更新 codex/skills/ui-ux-pro-max/scripts/validate_data.py
```

唯一要更新的文件，就是开头的字体检查脚本。两份都看过之后，我把待替换的旧版摘要记进了首次迁移清单，所以这次预检能认出它。跳过的 10 个文件也有来头。我顺着用户目录里的浏览器技能链接找过去，发现它指向 Program Files 里的应用安装目录。这个副本就留给应用自己更新。

脚本用 Git 跟踪的文件作清单。每次应用完，它会给每个文件记一份内容摘要，放在目标助手自己的 `profile-sync/state.json`。下次碰上不同的文件，就能多问一句，**本机这份从上次同步以后动过吗？**

```python
# 简化后的判断，省略首次迁移和缺失文件的处理
def plan(local, incoming, last_synced):
    if local == incoming:
        return "内容相同"
    if local == last_synced:
        return "备份后更新"
    return "先保留本机修改"
```

比如我在 Windows 上改了一句写作要求，没来得及带回仓库。即使这时拉到的仓库版本和上次完全一样，脚本也会停下来。它只知道本地文件变了，猜不出我愿不愿意放弃那句话。

这也是我把预检放在写文件之前的原因。给本机 Claude Code 试跑时，有 6 个文件跟仓库不同，其中两个都属于博客发布技能。那一轮我只看了差异，保留了原件。

改过的那句话怎么带到另一台机器？我给脚本留了个 `export` 命令，一次只带回一个文件。比如要把本机博客技能的改动带回仓库，就在仓库根目录运行下面这条命令。

```sh
python -X utf8 sync.py export --target codex --file codex/skills/publish-blog/SKILL.md
git diff
```

如果仓库里的文件也改过，脚本会拒绝导出，两份都留着。导出成功也只改了工作区，我还可以看一遍差异，把只适用于 Windows 的路径挑出去。检查过再提交、推送，另一台电脑用 `git pull --ff-only` 收到更新，自己决定什么时候应用。

## 450 个文件一致，能用了吗？

回到第一次安装。我在 Windows 上确认了那一行改动，才让脚本备份原件、写入文件，再查一遍。

```sh
python -X utf8 sync.py apply --target codex
python -X utf8 sync.py status --target codex
```

第二次预检显示 450 个文件一致，新增、更新和冲突都是零。再加上浏览器自己管的 10 个，刚好对上仓库里的 460 个文件。接着我让 Codex 重新列出技能，逐个比对名字，61 个都找到了。

可我还想知道，换了配置以后，让它画一张带中文的图会怎么样。

我把同一份提示词交给不同渠道，指定正方形画面，橙色马克杯上写白色的「早安」，左边一颗柠檬，右边两颗樱桃。每次只点名一个渠道，免得失败后自动换了一家，最后连图是谁画的都说不清。

<figure>
  <img src="/assets/images/posts/codex-profile-sync/cups.jpg" alt="Agnes AI 生成了正方形橙色杯子照片，Cloudflare 用相同提示词先后生成了水乡建筑和雪景" />
  <figcaption>Windows 上的三次文生图实测。提示词相同，图下标的是从发起请求到保存图片的用时。</figcaption>
</figure>

Agnes AI 花了 18.7 秒，两个字都写对了。Cloudflare 只用了 8 秒，给了我一座临水的楼。我原样又发了一遍，这回下雪了。

就这张杯子而言，我愿意多等十秒。Agnes AI 继续当默认渠道。Mac 这次用备份在临时目录里演练过文件合并，真机上的钥匙串能不能接上，还得回到 Mac 上验。

## 我发给另一台电脑的第一句话

仓库里还放了一个 `PROMPTS.md`。以后接手的助手看不到这次聊天，我就把下面这段发给它，填上自己的仓库地址。

> 请先读我的私有配置仓库「填入仓库地址」里的 AGENTS.md 和 README.md。这次只检查本机 Codex。列出准备新增、覆盖和跳过的文件，遇到同名技能，告诉我两份各自多了什么。先别写入，也别推送。

我还会让它把准备替换的那几行代码贴出来。毕竟，换掉字体校验脚本的那次，预检写的也是「冲突 0」。
