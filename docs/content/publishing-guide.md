---
source: package.json、scripts/、admin/、.github/workflows/jekyll.yml
---

# 从草稿到发布

准备 Node.js 20+、Python 3、Ruby 和 Bundler。安装依赖用 `bundle install`、`npm install`。在仓库根目录按题材选一条命令。

```sh
npm run new:post -- "导出为什么慢" --slug export-time
npm run new:post -- "怎样验证兼容性" --project piz
npm run new:post -- "连接中断" --type troubleshooting
npm run new:post -- "周末散步" --type life
npm run new:project -- desk-timer "桌面计时器"
```

命令直接生成待编辑的 Markdown，日期按上海时间。补齐摘要、标签和正文，删除模板提示。文章参照[写作规范](writing-guide.md)，项目参照[案例规范](project-guide.md)。写系列前先看[分类与系列](taxonomy.md)。

## 发布前

1. `npm run check:content` 校验文章与关联，`npm run check:projects` 校验项目。修正错误，逐条评估提醒。旧文按路径和内容摘要匹配 scripts/legacy.sha256，编辑后按新要求检查。不要给新文章添加豁免。
2. `npm run validate` 运行检查、测试、生产构建和站内链接检查。单跑 `npm run check:links` 读取已有的 `_site`。外站可用性需人工确认。
3. `npm run default` 打开本地预览。按[视觉规范](../design/design-system.md)检查首页、列表、详情和上下篇。不要提交 `_site`。
4. 核对差异和公开范围。推送到 master 会触发部署，需明确授权。后台 `/admin/` 保存直接写入 GitHub，草稿也会进仓库。私密内容保留在本机。

在项目目录使用 `publish-blog` 可先审阅选题、同步项目或起草。要求预览时停在本机。
