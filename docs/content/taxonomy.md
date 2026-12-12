---
source: _data/content_rules.yml、_data/series.yml、_posts/
---

# 分类与系列

一个分类回答「这篇放哪」，标签回答「还能找什么」。开发记录归入「开发记录」，其他文章优先沿用归档已有分类。建议选 2 到 5 个标签，沿用 Java、Spring Boot、MySQL、Rust、fnOS 等大小写。常用写法和精选数量维护在 `_data/content_rules.yml`。

## 项目系列

以稳定的 `project` 关联项目。例如 piz 的 `series` 为「piz 开发日志」。`series_order` 为系列内唯一正整数，按现有最大值加一，允许缺号。并发写作时发布前复核篇序。

`_data/series.yml` 可覆盖系列名称、默认标签与章节起点。新增项目默认沿用项目标签和「项目名 + 开发日志」。已经有文章时，改项目前先固定系列名称。

## 首页文章

精选要能独立阅读，优先展示不同领域的真实案例。设置 `featured: true` 和唯一正整数 `featured_order`，最多四篇。可用 `featured_title` 缩短卡片标题，`featured_label` 提示主题。名额已满时先撤掉旧推荐。
