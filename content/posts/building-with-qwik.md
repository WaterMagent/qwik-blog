---
title: 用 Qwik 构建快而轻盈的个人博客
description: 从可恢复性、路由到 Markdown 内容管线，记录这个博客背后的技术选择与实现思路。
date: 2026-11-26
category: 技术
tags: [Qwik, 前端, 工程]
featured: true
---

个人博客看起来简单，却很适合用来验证一套技术方案：它既有静态内容，也有主题切换、搜索、导航状态等交互，还需要认真处理性能与可访问性。

这次我选择了 **Qwik + Qwik City + Flowbite Qwik**。

## 为什么是 Qwik

Qwik 最吸引我的地方是 **Resumability（可恢复性）**。传统 hydration 往往需要在客户端重新执行组件逻辑，而 Qwik 会将状态序列化到 HTML 中，让应用从服务器暂停的位置继续。

对内容型网站来说，这意味着：

1. 首屏直接得到可阅读的 HTML；
2. 不交互的组件不必立即下载和执行；
3. 搜索、主题切换等功能仍然可以保持组件化开发。

## 内容组织

文章就是普通的 Markdown 文件，元数据放在 Frontmatter 中：

```yaml
---
title: 用 Qwik 构建快而轻盈的个人博客
description: 记录这个博客背后的技术选择
date: 2026-11-26
category: 技术
tags: [Qwik, 前端, 工程]
featured: true
---
```

通过 Vite 的 `import.meta.glob` 一次性收集文件，就能生成文章索引。新增文章后，列表与归档会自动更新，不需要再登记一份重复数据。

## Markdown 渲染管线

解析与渲染使用 unified 生态，处理顺序大致如下：

```text
Markdown
  → remark-parse
  → remark-gfm + remark-math
  → remark-rehype + rehype-raw
  → highlight + KaTeX + heading anchors
  → HTML
```

GFM 负责表格、删除线与任务列表，KaTeX 负责数学公式。标题的目录与锚点使用同一套 slug 规则，因此目录链接可以准确落到对应位置。

## 一个小组件示例

Qwik 的组件写法很直观。下面的按钮只在真正发生交互时加载对应逻辑：

```tsx
import { $, component$, useSignal } from "@builder.io/qwik";

export const Counter = component$(() => {
  const count = useSignal(0);
  const increment = $(() => count.value++);

  return <button onClick$={increment}>Count: {count.value}</button>;
});
```

`$` 是优化器的重要提示，它让组件与事件处理逻辑可以被精细拆分。

## 深色模式不只是一个类名

主题设置保存在 `localStorage`，同时在页面绘制前读取。这样可以避免先显示浅色、随后突然变深的闪烁。

主色调则通过 CSS 自定义属性控制：

```css
:root[data-theme="violet"] {
  --accent: #8b5cf6;
  --accent-soft: rgba(139, 92, 246, 0.12);
}
```

按钮、链接、标签和装饰统一引用变量，换色时不需要逐个组件修改。

## 最后

技术选型的意义不是堆砌名词，而是让写作与维护都更轻松。这个博客仍然会不断变化，但内容始终应该比框架更重要。
