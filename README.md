# Riemuli 的数字花园

一个以 **Qwik + Qwik City + Flowbite Qwik** 构建的个人博客，界面组件统一使用 Flowbite Qwik 和官方图标库 `flowbite-qwik-icons`，使用 Bun 管理依赖与运行脚本。

## 功能

- 默认深色模式，支持明暗切换与五种主色调，设置保存在浏览器本地
- 固定桌面侧栏与移动端导航抽屉
- 主页、文章搜索与标签筛选、按年份分组的归档时间轴
- 独立的关于页面，头像与站点信息集中配置
- Markdown Frontmatter 内容管理
- GFM 表格、任务列表、删除线、脚注、原始 HTML 与自动链接
- KaTeX 行内及块级数学公式
- 代码语法高亮、标题锚点、外部链接安全属性
- 文章一至三级标题目录，桌面右侧非固定悬浮显示、移动端折叠显示
- 上一篇与下一篇导航、阅读时间估算
- 网易云完整歌单、每页 50 首分页、歌曲搜索与全站悬浮播放器
- LRC 逐行歌词、YRC 逐字歌词、当前行滚动与纯音乐识别
- GitHub 登录留言板与文章评论区，支持多层嵌套回复，展示 GitHub 头像、用户名与主页链接
- 歌单每日自动刷新、本地快照回退与支持 Range 的音频代理

## 开始使用

```bash
bun install
bun run dev
```

开发服务器默认位于 `http://localhost:5173`。

```bash
bun run build
bun run preview
```

## 新增文章

在 `content/posts/` 中新建一个 `.md` 文件，文件名会成为文章的 URL slug。例如 `content/posts/my-first-post.md` 对应 `/posts/my-first-post/`。

```markdown
---
title: 我的第一篇文章
description: 一句清楚的文章摘要
date: 2026-12-23
category: 技术
tags: [Qwik, 写作]
featured: false
---

## 第一个标题

从这里开始书写正文。
```

可用 Frontmatter 字段：

| 字段          | 必需 | 说明                     |
| ------------- | ---- | ------------------------ |
| `title`       | 是   | 文章标题                 |
| `description` | 是   | 列表与搜索中展示的摘要   |
| `date`        | 是   | `YYYY-MM-DD` 格式日期    |
| `updated`     | 否   | 最后更新日期             |
| `category`    | 否   | 文章分类，默认为“随笔”   |
| `tags`        | 否   | 使用方括号包裹的标签列表 |
| `featured`    | 否   | 是否在文章页显示精选标记 |

新增文件后，主页、文章列表、标签和归档会自动更新。

## 修改关于页面

编辑 `content/about.md` 即可。该文件不需要 Frontmatter，支持与文章一致的 Markdown、原始 HTML 和 KaTeX 语法。

## 修改站点信息

头像、GitHub 地址与导航配置位于 `src/lib/site.ts`。主题色选项位于 `src/lib/theme.ts`，对应颜色变量位于 `src/global.css`。

## 音乐歌单

音乐页使用网易云歌单 `14292629226`，完整读取 `trackIds` 并分批补全歌曲详情，默认每页显示 50 首。全站悬浮播放器支持播放、暂停、上一首、下一首、进度拖动、音量调节、自动播放下一首，以及在站内导航时保持同一个音频实例连续播放。

歌词面板支持 LRC 逐行和 YRC 逐字两种格式，提供当前行自动滚动、逐字高亮和点击歌词跳转。没有可用歌词时，包括网易云提示纯音乐或未收录歌词，歌词选项和歌词页面都会隐藏；切歌前正在查看歌词时也会自动返回播放器面板。

- 全站播放器与共享状态：`src/components/music-player.tsx`
- 歌单配置与共享类型：`src/lib/music.ts`
- LRC/YRC 解析：`src/lib/lyrics.ts`
- 网易云数据抓取：`src/lib/netease.server.ts`
- 24 小时服务端缓存：`src/lib/music.server.ts`
- 最近成功快照：`content/music-playlist.json`
- 歌单 JSON 接口：`/api/music/playlist/`
- 歌词接口：`/api/music/lyrics/:id/`
- 同源音频代理：`/api/music/stream/:id/`

服务端会在缓存超过 24 小时后的第一次请求时自动重新拉取，不需要配置 GitHub Actions。接口不可用时会回退到最近缓存或本地快照。

需要立即更新快照时可手动运行：

```bash
bun run music:sync
```

音频代理只允许播放当前歌单内的歌曲，并转发 Range 请求以支持拖动进度。实际可播放范围仍取决于网易云音乐的版权与地区限制。

## 留言与评论

留言板和文章评论区都使用 GitHub OAuth 登录，未登录访客可以阅读但不能发言。登录后可以发布留言、评论，并可以回复任意一条留言，支持多层嵌套；每条留言都会显示 GitHub 用户名与头像，点击头像或用户名会打开对方的 GitHub 个人主页。

### 配置 GitHub 登录

1. 在 GitHub 的 Settings -> Developer settings -> OAuth Apps 中新建一个 OAuth App。
2. Homepage URL 填站点地址，Authorization callback URL 填 `<站点地址>/api/auth/github/callback/`（本地开发为 `http://localhost:5173/api/auth/github/callback/`）。
3. 复制 `.env.example` 为 `.env` 并填入 `GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET`，再设置一个随机的 `SESSION_SECRET`（例如 `openssl rand -hex 32` 的输出）。需要时可以用 `GITHUB_REDIRECT_URI` 覆盖回调地址。
4. 留言数据优先使用 Neon Postgres：在本地 `.env` 或 Netlify 环境变量中设置 `DATABASE_URL`（也支持 `NEON_DATABASE_URL`），首次访问会自动创建 `comments` 表。未设置数据库时，本地开发使用 `data/comments.json`（可用 `COMMENTS_DATA_FILE` 指定路径，该目录已加入 `.gitignore`），Netlify 上则回退到 Netlify Blobs（store 名为 `riemuli-comments`）。

相关接口：

- `GET /api/auth/github/login/`：跳转到 GitHub 授权页，支持 `?redirect=/path/` 指定登录后返回地址
- `GET /api/auth/github/callback/`：GitHub OAuth 回调
- `GET /api/auth/me/`：返回当前登录用户
- `POST /api/auth/logout/`：退出登录
- `GET /api/comments/?targetType=post&targetId=<slug>`：读取文章评论（`targetType=guestbook` 读取留言板）
- `POST /api/comments/`：发布评论或留言，JSON 请求体为 `{ targetType, targetId, parentId, body }`，需要登录 Cookie

## 内容安全说明

为了完整支持 Markdown 中的原始 HTML，本博客使用 `rehype-raw` 且没有额外过滤 HTML。请只发布自己编写或充分信任的内容，不要直接渲染未经处理的访客输入。

## 常用检查

```bash
bun run build.types
bun run lint
bun run fmt.check
bun run test:lyrics
bun run build
```

## 部署

项目已内置 Qwik City 的 Netlify Edge 适配器（`adapters/netlify-edge/`、`src/entry.netlify-edge.tsx`），根目录的 `netlify.toml` 配置了构建命令 `bun run build` 与发布目录 `dist`。`bun run build` 会依次执行类型检查、客户端构建、Netlify Edge Function 构建和 lint。

`dist` 目录中不会生成 `index.html` 属于正常现象：页面由 Netlify Edge Function（`.netlify/edge-functions/entry.netlify-edge`）按需 SSR 渲染，`dist` 只存放静态资源。

在 Netlify 中连接 GitHub 仓库并部署时，请在 Site configuration -> Environment variables 中配置 `GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET`、`SESSION_SECRET`（可选 `GITHUB_REDIRECT_URI`），以及用于存储留言的 Neon 连接串 `DATABASE_URL`（建议把 `GITHUB_CLIENT_SECRET`、`SESSION_SECRET`、`DATABASE_URL` 都标记为 secret）。同时把 GitHub OAuth App 的 Authorization callback URL 改为 `https://<你的 Netlify 域名>/api/auth/github/callback/`。设置 `DATABASE_URL` 后留言存入 Neon；未设置时 Netlify 上会回退使用 Netlify Blobs。

音乐页的每日实时刷新、歌单接口、音频代理、留言与 GitHub OAuth 都依赖服务端 SSR/Edge Functions，不能只使用纯静态托管。
