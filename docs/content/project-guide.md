---
source: _projects/、_layouts/project.html、_includes/works.html
---

# 把项目写成案例

`_projects/<slug>.md` 对应 `/projects/<slug>/`。文件名与 `project` 一致，使用小写英文、数字和短横线，发布后保持稳定。

- `title` 写产品名。`tagline` 一句说明谁能完成什么任务。`description` 进一步交代场景与边界。
- 用 `features` 的 `title` 和 `excerpt` 描述两到四个可观察的操作结果。正文依次回答遇到了什么、怎么开始、怎么判断成功、有哪些限制。
- 有可访问的源码才写 `repo`，版本以发布记录为准。默认主按钮跳到正文。指定 `quick_link` 和 `quick_label` 时，在构建结果点击核实目标。
- 有截图就填写 `preview`、`preview_alt` 和 `preview_caption`。模拟数据设 `simulated: true` 并在图注说明。没图可留空。分享图放到 `assets/images/share/<slug>.png`，也可指定 `cover`。

首页最多展示三个精选项目，按 `order` 升序。项目列表展示全部。开发记录由文章的 `project` 自动关联，首次发布前不显示入口。

## 项目主页

主页先展示产品用途、实际界面、使用场景和开始使用的方法，再进入原有正文。
`hero_title`、`scenes`、`steps`、`downloads` 与 `faq` 的维护方式见
[项目主页](../design/project-homepages.md)。
有上手步骤时，首屏主按钮先进入上手区；正文安装锚点和发行入口继续保留。
首屏需要不同图片时可设置 `hero_image`、`hero_alt`、`hero_caption`，
项目列表仍使用原来的 `preview`。所有模拟与开发验收截图保留来源说明。
