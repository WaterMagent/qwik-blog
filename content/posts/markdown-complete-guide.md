---
title: Markdown 写作完全指南
description: 用一篇文章验证博客的 Markdown 能力，包括 GFM、代码高亮、原始 HTML、脚注与 KaTeX 数学公式。
date: 2026-10-14
category: 写作
tags: [Markdown, KaTeX, 教程]
featured: true
---

这个博客的文章与关于页面都使用 Markdown。本文既是语法速查表，也是一份实际渲染测试。

## 基础排版

Markdown 支持 **粗体**、_斜体_、~~删除线~~、`行内代码`，也支持[普通链接](https://qwik.dev/)和自动链接 https://github.com/Riemuli。

> 引用可以跨多个段落。
>
> 适合记录原文、强调观点，或者暂时跳出文章主线。

无序列表适合并列信息：

- 简洁的源文件
- 清晰的版本历史
- 自由的内容迁移

有序列表适合步骤：

1. 写下想法
2. 补充证据
3. 修改并发布

## 表格与任务列表

GFM 扩展让 Markdown 能处理更结构化的内容[^gfm]。

| 能力           | 解析工具            |  状态  |
| :------------- | :------------------ | :----: |
| 表格与任务列表 | remark-gfm          | 已支持 |
| 数学公式       | remark-math + KaTeX | 已支持 |
| 代码高亮       | rehype-highlight    | 已支持 |
| 原始 HTML      | rehype-raw          | 已支持 |

- [x] 默认深色模式
- [x] 明暗模式与主色调切换
- [x] 响应式文章目录
- [ ] 接入评论系统

## 代码高亮

行内可以提到 `component$`，完整代码块则会自动高亮：

```tsx
import { component$, useSignal } from "@builder.io/qwik";

export const Greeting = component$(() => {
  const name = useSignal("Riemuli");
  return <h1>Hello, {name.value}!</h1>;
});
```

也可以书写 Shell、JSON、CSS、Rust 等常见语言：

```bash
bun run dev
bun run build
bun run preview
```

## KaTeX 数学公式

行内公式适合融入句子，例如质能方程 $E = mc^2$，或者欧拉公式 $e^{i\pi} + 1 = 0$。

独立公式会居中展示：

$$
\int_{-\infty}^{\infty} e^{-x^2}\,\mathrm{d}x = \sqrt{\pi}
$$

矩阵与多行推导也没有问题：

$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \times \mathbf{B} &= \mu_0\mathbf{J} + \mu_0\varepsilon_0\frac{\partial \mathbf{E}}{\partial t}
\end{aligned}
$$

### 一组简单的求和

$$
S_n = \sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$

## 原始 HTML 与细节

Markdown 中可以直接使用 <mark>高亮文本</mark>、<kbd>Ctrl</kbd> + <kbd>K</kbd> 等 HTML 元素。

<details>
<summary>展开查看一段补充说明</summary>

这里是放在原生 `details` 元素中的内容。它适合补充不常阅读的细节，同时保持正文清爽。

</details>

## 标题锚点与目录

文章页左侧的悬浮目录会读取一级、二级和三级标题。当前页面还使用相同的 slug 规则生成锚点，点击目录就能准确跳转。

### 这是三级标题

小屏幕下目录会收进正文上方的折叠面板，不会挤压文章宽度。

---

写作工具应该尽量隐身，让注意力留在内容本身。Markdown 恰好做到了这一点：源文件足够易读，渲染结果又可以非常丰富。

[^gfm]: GFM 是 GitHub Flavored Markdown 的缩写，它在 CommonMark 之上提供了表格、任务列表、删除线等实用扩展。
