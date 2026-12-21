---
author: meow
comments: true
title: "MyBatis 动态查询丢了状态 0，我先检查了这个条件"
categories:
  - 后端开发
tags:
  - MyBatis
  - 后端
description: "对照参数为 1、0 和 null 时的查询结果，看看数值字段为什么不该套用字符串的判空条件。"
last_modified_at: 2026-12-13
---

状态传 1，查询结果正确。只把这个参数改成 0，日志里连状态字段对应的占位符都消失了。这条线索让我把排查范围缩到了动态 SQL 拼接。

<!--more-->

## 先把其他条件拿掉

下面只摘出当时的状态过滤条件。这里的 `astatus` 是可为空的整数，0 和 1 都是有效值。

```xml
<if test="astatus != null and astatus != ''">
  and astatus = #{astatus}
</if>
```

这个条件沿用了字符串字段的写法。把它拆开看，传入整数 0 时，
第一项 `astatus != null` 成立。问题出在后面对空字符串的比较。

## 表达式的结果是什么类型

最初我怀疑 0 在传参时丢了。顺着 `IfSqlNode.apply` 走到
`ExpressionEvaluator.evaluateBoolean` 后，才发现需要区分两个过程。

1. OGNL 先求出整段 `test` 表达式的结果。在这次的数值和空字符串比较中发生了类型转换，整数 0 没能通过第二个条件。
2. MyBatis 根据求值结果决定是否拼接 SQL。这里拿到的是布尔值。直接把数值用作条件时才涉及数值本身如何转换成真假。

所以只看求值器里「数值为 0 时返回假」的分支，解释不了这个复合条件。

## 把过滤规则写成业务本来的意思

只要调用方给了状态，就按它过滤。这里保留空值判断即可。

```xml
<if test="astatus != null">
  and astatus = #{astatus}
</if>
```

| 参数 | 预期 SQL 片段 | 绑定值 |
| --- | --- | --- |
| 1 | `and astatus = ?` | 1 |
| 0 | `and astatus = ?` | 0 |
| null | 省略状态条件 | 无 |

如果前端还会传空字符串，先在请求参数转换时约定如何处理，再把整数或者空值传给查询层。
回归时同时检查生成的 SQL 和绑定值，能更快分清是漏掉了条件，还是传错了数据。

## 参考资料

- [MyBatis 中的 if 条件判断](https://www.cnblogs.com/grasp/p/11268049.html)
- [MyBatis 中 if test 传入 0 值时不识别](https://www.cnblogs.com/ast935478677/p/14351414.html)
