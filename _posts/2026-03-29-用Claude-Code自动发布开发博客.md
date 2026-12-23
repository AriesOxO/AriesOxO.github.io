---
author: meow
comments: true
title: "用 Claude Code 整理开发日志，六十多次提交从哪儿读起？"
categories:
  - 工具
  - 系统运维
tags:
  - AI
  - 工程实践
  - 自动化
description: "三天攒下六十多次提交，逐条翻太慢。先看提交记录，再挑几处改动读代码，最后把草稿交给人确认。这里保留的是当时的 GitHub Pages 发布流程。"
---

三天写了六十多次提交，真要写成一篇开发日志，最费时间的却是想起当时为什么那么改。我把整理材料和发布博客的重复步骤交给 Claude Code，自己留着最后一遍审稿。

<!--more-->

## 写一篇开发日志，时间花在哪儿

以前要把一次改动写到博客上，我得在项目和博客两个仓库之间来回切换。

1. 翻 `git log`，回忆做了什么
2. 打开博客仓库，clone 或 pull 最新代码
3. 按 Jekyll 格式写 frontmatter、正文
4. git add → commit → push
5. 等 GitHub Pages 构建完成

一轮下来通常要 30 到 60 分钟。翻提交、挑出值得写的部分占了大头，剩下还得处理发布。

我当时给自己定的目标是把操作时间压到五分钟，确认草稿这一步照旧。

---

## 用 gh api 更新博客里的文件

传统方案需要 clone 博客仓库到本地，写入文件后再 push。但 GitHub CLI（`gh`）提供了 Contents API，可以**直接在远程仓库中创建或更新文件**

```bash
# 创建新文件 —— 一条命令，无需 clone
CONTENT=$(base64 -w 0 < article.md)
gh api repos/用户名/仓库名/contents/_posts/2026-03-29-文章标题.md \
  --method PUT \
  -f message="发布: 文章标题" \
  -f content="$CONTENT"
```

这比 clone → write → commit → push 的流程简洁得多。关键注意点。

| 事项 | 说明 |
|------|------|
| `base64 -w 0` | **必须加**，否则长内容折行会导致 API 拒绝 |
| 中文文件名 | `gh api` 自动处理 URL 编码，直接传中文即可 |
| 更新已有文件 | 必须先获取 SHA，否则返回 409 冲突 |
| 默认分支 | 不传 `branch` 参数则写入默认分支 |

**更新已有文件的完整命令**

```bash
# 先获取文件的 SHA
SHA=$(gh api "repos/用户名/仓库名/contents/_posts/已有文件.md" --jq '.sha')

# 带 SHA 更新
CONTENT=$(base64 -w 0 < updated-article.md)
gh api "repos/用户名/仓库名/contents/_posts/已有文件.md" \
  --method PUT \
  -f message="更新: 文章标题" \
  -f content="$CONTENT" \
  -f sha="$SHA"
```

---

## Claude Code 从哪里读写作规则

Claude Code 的技能（Skill）系统可以将复杂的工作流封装为可复用的指令。一个技能本质上是一个 Markdown 文件，描述了 Claude 应该如何执行某类任务。

### 3.1 技能文件结构

```
~/.claude/skills/publish-blog/
├── SKILL.md                        # 技能主文件（工作流定义）
└── references/
    └── blog-conventions.md         # 博客格式规范参考
```

`SKILL.md` 包含 YAML 元数据和完整的工作流指令。

```yaml
---
name: publish-blog
description: 从当前项目的 Git 提交记录、docs 文档、代码变更生成开发博客文章，
  发布到 GitHub Pages 博客仓库。支持新建和更新已有文章，发布后自动飞书通知。
---
```

Claude Code 启动时会加载所有技能的 `name` 和 `description`，当用户输入匹配时自动触发。也可以用 `/publish-blog` 手动调用。

### 3.2 参考文件 · 博客格式规范

`references/blog-conventions.md` 存储了博客的 frontmatter 模板、中文编号映射表（一、二、三...三十）、文件命名规则、写作风格指南等。这些信息只在技能触发时加载，不会占用日常对话的上下文。

---

## 完整工作流设计

整个流程分为五个阶段。

```
Phase 0: 项目识别
    ↓
Phase 1: 多层内容采集（git log → docs → code diff）
    ↓
Phase 2: 博客仓库分析（系列识别 → 编号递增）
    ↓
Phase 3: 草稿生成 → 用户确认
    ↓
Phase 4: gh api 推送 → 飞书通知
```

### 4.1 Phase 0 · 项目识别

技能首先读取当前项目的标识文件，自动提取项目元信息。

```bash
# 按优先级读取：CLAUDE.md > README.md > package.json / go.mod
# 提取：项目名称、一句话定位、核心技术栈
```

这些信息决定了博客的标题前缀、分类和标签。

### 4.2 Phase 1 · 多层内容采集

我把材料分成三层。先读提交说明，弄清这几天动了哪些地方，再决定哪几份文件值得打开。

**L1　Git 提交记录（始终执行）**

```bash
git log --since="3 days ago" --all --pretty=format:"%h %s (%ai)" --stat
```

先按提交说明的前缀数一遍 feat、fix、refactor、docs、chore 和 test，看看这几天主要在加功能还是修问题。

**L2　docs/ 目录文档（有变更时执行）**

```bash
git diff --name-only HEAD~20 -- docs/  # 排除 docs/post/ 自身
```

如果 docs/ 下有新增或修改的文档（比如用户手册、CHANGELOG），读取这些文档作为博客素材。文档中往往包含比 commit message 更完整的功能描述。

**L3　代码 diff（选择性执行）**

版本号和拼写修正通常看提交说明就够了。碰到改变行为的提交，我才会往下读 diff。

| 提交类型 | 触发条件 | 采集方式 |
|---------|---------|---------|
| `feat:` | 文件变更 > 50 行 | 读取新增的核心文件 |
| `refactor:` | 文件变更 > 50 行 | 读取重构前后的关键差异 |
| `fix:` | commit message 描述不清晰 | 读取修复的代码片段 |
| `chore:` / `style:` |　| 跳过，不读代码 |

这样写文章时，碰上版本号变动，看提交说明就够了。要解释一个故障为什么会发生，还得打开修改前后的代码。

### 4.3 Phase 2 · 博客仓库分析

通过 `gh api` 直接查询远程博客仓库，不需要 clone。

```bash
# 列出所有文章
gh api repos/AriesOxO/AriesOxO.github.io/contents/_posts --jq '.[].name'

# 搜索当前项目的已有系列，确定下一篇编号
```

如果是新项目首篇，会读取博客中最近一篇文章的 frontmatter 和结构作为风格参考，确保新系列与博客整体风格一致。

### 4.4 Phase 3 · 草稿管理

生成的文章不会直接推送，而是先写入项目的 `docs/post/` 目录。

```
项目根/
├── docs/
│   └── post/
│       ├── 2026-03-29-v0.9.0大版本冲刺.md      # 已发布的
│       └── 2026-03-29-自动发布开发博客.md        # 新生成的草稿
├── src/
└── ...
```

**为什么放在项目目录而不是临时目录？**

1. **版本追踪**　草稿随项目 git 管理，可以看到修改历史
2. **支持更新**　修改 `docs/post/` 中的文件后再次运行，会自动检测变更并更新远程博客
3. **多次迭代**　不满意可以直接编辑文件，不需要重新生成

草稿生成后展示给用户确认，只有确认后才会推送。

### 4.5 Phase 4 & 5 · 推送与通知

用户确认后，技能执行两个操作。

**推送到 GitHub Pages**

```bash
CONTENT=$(base64 -w 0 < docs/post/文章.md)
gh api "repos/AriesOxO/AriesOxO.github.io/contents/_posts/文章.md" \
  --method PUT \
  -f message="docs: 发布开发博客 - 文章标题" \
  -f content="$CONTENT"
```

**自动飞书通知（无需确认）**

采用文件中转方式避免 Windows 终端中文乱码。

```json
{
  "msg_type": "post",
  "content": {
    "post": {
      "zh_cn": {
        "title": "📝 开发博客已发布",
        "content": [
          [{"tag": "text", "text": "项目：项目名"}],
          [{"tag": "text", "text": "标题：文章标题"}],
          [{"tag": "text", "text": "摘要：文章核心内容概括..."}],
          [{"tag": "a", "text": "查看文章 →", "href": "https://ariesoxo.github.io/"}]
        ]
      }
    }
  }
}
```

```bash
curl -X POST \
  -H "Content-Type: application/json; charset=utf-8" \
  -d @feishu.json \
  https://open.feishu.cn/open-apis/bot/v2/hook/你的webhook地址
```

---

## Windows 环境踩坑记录

在 Windows + Git Bash 环境下开发这套流程，遇到了几个值得记录的坑。

### 5.1 base64 折行

Git Bash 自带的 `base64` 命令默认在 76 字符处插入换行。GitHub API 会拒绝包含换行的 base64 内容。**必须加 `-w 0` 参数**

```bash
# ❌ 会折行，API 报错
base64 < article.md

# ✅ 不折行
base64 -w 0 < article.md
```

### 5.2 printf 与 YAML frontmatter

YAML frontmatter 以 `---` 开头，而 `printf` 在某些 shell 中会把以 `-` 开头的参数解释为选项。用文件输入替代 echo/printf。

```bash
# ❌ 可能报错
printf '---\ntitle: 标题\n---' | base64 -w 0

# ✅ 直接从文件读取
base64 -w 0 < docs/post/article.md
```

### 5.3 中文文件名

好消息，`gh api` 会自动处理中文 URL 编码，不需要手动 encode。直接在路径中写中文文件名即可。

---

## 使用效果

### 首次使用

```bash
# 在任意项目目录下执行
/publish-blog 3d
```

Claude Code 会自动。
1. 识别当前项目（名称、技术栈）
2. 读取最近 3 天的 git log
3. 按需读取 docs/ 和代码 diff
4. 查询博客仓库已有文章，确定编号
5. 生成文章草稿到 `docs/post/`
6. 等你确认后一键推送 + 飞书通知

### 更新已有文章

直接编辑 `docs/post/` 中的文件，然后再次运行 `/publish-blog`，技能会检测到本地文件与远程版本不同，自动执行更新（带 SHA 参数）。

### 参数灵活

```bash
/publish-blog 3d          # 最近 3 天
/publish-blog 2w          # 最近 2 周
/publish-blog v0.9.0      # 从某个 tag 开始
/publish-blog 2026-03-27  # 从指定日期开始
/publish-blog             # 默认最近 7 天
```

---

## 如何复刻这套方案

如果你也想搭建类似的自动化博客发布流程，需要准备。

### 7.1 前置条件

1. **Claude Code**　安装并配置好（[官方文档](https://claude.ai/code)）
2. **GitHub CLI**　安装 `gh` 并完成认证（`gh auth login`）
3. **Jekyll 博客**　部署在 GitHub Pages（其他静态博客框架同理，只需调整文件路径）
4. **飞书机器人**（可选），创建自定义机器人，获取 Webhook 地址

### 7.2 创建技能

```bash
# 创建技能目录
mkdir -p ~/.claude/skills/publish-blog/references

# 创建 SKILL.md（工作流定义）
# 创建 references/blog-conventions.md（博客格式规范）
```

`SKILL.md` 中需要配置。
- 你的博客仓库地址（如 `用户名/用户名.github.io`）
- 文章目录路径（Jekyll 默认 `_posts/`）
- 本地草稿目录（建议 `docs/post/`）
- 飞书 Webhook 地址（如果需要通知）

### 7.3 适配你的博客格式

在 `references/blog-conventions.md` 中定义。
- frontmatter 模板（每个博客框架格式不同）
- 文件命名规则
- 写作风格偏好
- 项目与博客系列的映射关系

---

## 哪一步还得自己来

回头看这套流程，我愿意把文件更新交给 `gh api`。不用为了改一篇 Markdown 再拉一份完整的博客仓库。

整理材料也可以省点时间。提交记录先通读，文档看有改动的部分，代码挑关键的 diff。

我把草稿放在项目的 `docs/post/` 里。隔几天再改，还能跟着项目的提交记录把上一稿找回来。

当时用的 Claude Code 技能把常用步骤写在 `SKILL.md`，各个博客的格式约定单独放在 `references/`。

到了确认草稿这一步，我会多看一眼文中的“为什么”。六十多条提交能告诉我哪几行代码改了，未必写得出当时放弃了哪种方案。把这些补上，再确认发布和发送飞书通知。
