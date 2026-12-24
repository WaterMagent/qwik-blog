# AGENTS.md

Personal blog ("Riemuli 的数字花园") built with **Qwik + Qwik City + Flowbite Qwik**, styled with **Tailwind CSS v4** (PostCSS), managed with **Bun**. All UI copy and content are in Chinese (`lang="zh-CN"`); code identifiers are in English.

## Commands

Use Bun (`bun.lock`); no npm/yarn lockfiles.

```bash
bun install
bun run dev          # vite --mode ssr, listens on 0.0.0.0:5173
bun run build        # qwik build: types + client (dist) + Netlify Edge Function (.netlify/edge-functions) + lint
bun run preview      # qwik build preview && vite preview
bun run build.types  # tsc --incremental --noEmit (covers src + root configs)
bun run lint         # eslint "src/**/*.ts*" (only src!)
bun run fmt          # prettier --write .
bun run fmt.check    # prettier --check .
bun run test:lyrics  # bun scripts/test-lyrics.ts (lyric parser assertions)
bun run music:sync   # bun scripts/sync-music.ts -> rewrites content/music-playlist.json
```

- `build.types`, `lint`, and `fmt.check` are the standard checks (also listed in README). `fmt.check` runs on the whole repo; see `.prettierignore` (ignores `vite.config.ts`, `server/`, `dist/`).
- `lint` only covers `src/**/*.ts*`; `scripts/` and configs are not linted.
- `build.types` writes incremental info to `tmp/` (gitignored).
- `dist/`, `server/`, and `.netlify/` are generated build output; never edit them. `dist/` intentionally has no `index.html`: Netlify serves HTML from the SSR Edge Function generated into `.netlify/edge-functions/entry.netlify-edge`.
- Deployment target is Netlify Edge (`adapters/netlify-edge/vite.config.ts`, `src/entry.netlify-edge.tsx`, `netlify.toml` with `command = "bun run build"`, `publish = "dist"`). `build.server` runs `qwik check-client src dist && vite build -c adapters/netlify-edge/vite.config.ts`; `netlify.toml` sets `BUN_VERSION = "1"`. Other platforms would need their own Qwik City SSR adapter; pure static hosting will not work.
- No test framework exists. Validation is `test:lyrics` (plain `node:assert/strict` script) plus type/lint/format/build checks.

## Layout

- `src/routes/` — Qwik City file-based routes:
  - `/` (`index.tsx`), `/posts/`, `/posts/[slug]/`, `/archive/`, `/about/`, `/guestbook/`, `/music/`
  - `src/routes/layout.tsx` wraps all pages in `AppShell`; `src/root.tsx` provides `FlowbiteProvider`, `MusicPlayerProvider`, and theme bootstrapping.
  - API endpoints (`RequestHandler` exports `onGet`, `onPost`, `onHead`):
    - `/api/music/playlist/` — cached playlist JSON
    - `/api/music/lyrics/[id]/` — parsed LRC/YRC lyrics
    - `/api/music/stream/[id]/` — same-origin NetEase audio proxy (forwards Range, GET + HEAD)
    - `/api/comments/` — list (GET) and create (POST) comments/guestbook entries; POST requires a logged-in session cookie
    - `/api/auth/github/login/`, `/api/auth/github/callback/`, `/api/auth/me/`, `/api/auth/logout/` — GitHub OAuth + session endpoints
- `src/lib/` — data/logic:
  - `posts.ts` (content loading + frontmatter + reading time + date formatting), `markdown.ts` (unified/remark/rehype pipeline + TOC), `site.ts` (site/nav config), `theme.ts` (accent list + DOM/localStorage theme application)
  - `music.ts` (types, constants, URL/format helpers), `lyrics.ts` (LRC/YRC parsers, pure-music detection), `netease.server.ts` (NetEase fetchers), `music.server.ts` (cache + snapshot fallback)
  - `comments.ts` (shared types, tree building/flattening, validation constants), `comments.server.ts` (storage: Neon Postgres via `@neondatabase/serverless` HTTP when `DATABASE_URL`/`NEON_DATABASE_URL`/`NETLIFY_DATABASE_URL` is set, Netlify Blobs on Netlify without a DB, local JSON file with write queue otherwise; target/parent validation), `auth.server.ts` (GitHub OAuth config, Web Crypto HMAC-signed session cookie, OAuth state cookie, GitHub token/user exchange)
  - `*.server.ts` files are server-only (imported only from route loaders/endpoints/scripts). Never import them into components/client code.
- `src/components/` — `app-shell.tsx` (Flowbite Sidebar + Drawer + Navbar + Footer layout), `music-player.tsx` (global context provider + floating player + lyrics UI), `music-experience.tsx` (music page UI), `theme-switcher.tsx` (Flowbite Dropdown), `table-of-contents.tsx` (Flowbite Card + Accordion), `post-card.tsx`, `page-header.tsx`, `comments-section.tsx` (shared comments/guestbook client UI with GitHub login, nested replies, user avatars), `router-head/`. All icons come from `flowbite-qwik-icons` (the old local `icons.tsx` and `coming-soon.tsx` were removed).
- `content/` — `posts/*.md` (articles), `about.md`, `music-playlist.json` (generated fallback snapshot; do not hand-edit, use `bun run music:sync`).
- Netlify entry & adapter: `adapters/netlify-edge/vite.config.ts` (extends base Vite config, sets `ssr.resolve.conditions` to include `webworker`/`worker` so browser-only builds like `decode-named-character-reference` aren't bundled into SSR, aliases bare `process` to a shim for `@netlify/blobs`), `adapters/netlify-edge/process-shim.ts`, `src/entry.netlify-edge.tsx`, `netlify.toml`, `public/_headers`.
- `scripts/` — Bun-run TS scripts (`sync-music.ts`, `test-lyrics.ts`), executed with `bun run scripts/...` (top-level await, Bun TS support).
- Path alias: `~/` -> `./src/` (configured in `tsconfig.json` and `vite-tsconfig-paths`).

## Content & Markdown

- Posts are eagerly bundled at build time via `import.meta.glob("/content/posts/*.md", { query: "?raw", eager: true })` in `src/lib/posts.ts`. Adding a `.md` file is enough; filename (minus `.md`) is the URL slug.
- Frontmatter is parsed by a **custom simple parser** in `posts.ts`, not a YAML library: only `key: value` lines, booleans `true`/`false`, and inline arrays `[a, b]`. Do not use multiline YAML values, nested objects, or comments. Missing frontmatter throws (`文章缺少有效的 Frontmatter`).
- Fields: `title`, `description`, `date` (`YYYY-MM-DD`), optional `updated`, `category` (default `随笔`), `tags` (inline array), `featured` (boolean). Posts are sorted by `date` string descending; `formatDate` formats with `+08:00` timezone. Reading time = Chinese chars/350 + words/200, min 1.
- `content/about.md` is imported with `?raw` directly by `src/routes/about/index.tsx`; it has no frontmatter.
- `renderMarkdown()` returns `{ html, headings }`; headings depth <= 3 become `TocItem[]` with ids from `github-slugger` (matching `rehype-slug`). Pipeline: GFM, math (KaTeX), `rehype-raw` (raw HTML allowed **unfiltered** — README explicitly warns only trusted content), highlight.js, heading anchor links, external links get `target="_blank"` + `rel="nofollow noopener noreferrer"`.
- Rendered markdown is injected via `dangerouslySetInnerHTML` inside `.prose-blog` containers styled in `src/global.css`.

## Music Subsystem (most non-obvious part)

- Playlist ID and page size live in `src/lib/music.ts` (`PLAYLIST_ID = "14292629226"`, `MUSIC_PAGE_SIZE = 50`).
- Data flow: `/music/` route loader calls `getMusicPlaylist()` (server) and `MusicExperience` copies it into `MusicPlayerContext`. `MusicPlayerProvider` in `root.tsx` wraps the router, so the single `<audio>` element and player state persist across client-side navigation. If no playlist is in context (other pages), the provider fetches `/api/music/playlist/` client-side.
- Server caching in `src/lib/music.server.ts` uses `globalThis` keys (`__riemuliMusicCache`, `__riemuliMusicPending`) with a 24h TTL and in-flight request deduplication. On fetch failure it falls back to in-memory cache, then to the bundled `content/music-playlist.json` snapshot, setting `stale: true` + `syncError`. Caches are per-process and reset on server restart.
- NetEase fetching (`netease.server.ts`): playlist detail endpoint gives `trackIds`; missing track details are fetched via `/api/v3/song/detail` in batches of 100 IDs (grouped 3 requests at a time), preserving `trackIds` order. Requests set a browser UA + Referer header and 15s timeout; `http:` image URLs are upgraded to `https:`.
- Lyrics endpoint (`src/routes/api/music/lyrics/[id]/index.ts`): validates id is in current playlist, caches parsed `SongLyrics` in `globalThis.__riemuliLyricCache` for 24h keyed by song id, fetching `https://music.163.com/api/song/lyric?id=...&lv=1&kv=1&tv=1&yv=1`. **Bump `LYRIC_PARSER_VERSION` when changing parsing logic** to invalidate cached entries. Supports LRC + YRC (`parseLrc` handles `[mm:ss.xx]` and `[mm:ss:xx]`, multiple timestamps per line, `[offset:]`; `parseYrc` handles absolute and relative word times). Pure-music detection (`hasPureMusicHint` / `nolyric`) returns `instrumental: true`; UI hides lyrics tab and resets from lyrics view to player tab when switching songs or when no lyrics exist.
- Stream proxy (`src/routes/api/music/stream/[id]/index.ts`): only serves ids present in the current playlist (404 otherwise), forwards client `Range` header to NetEase's outer URL, filters upstream response headers, supports `HEAD`, returns 502 on upstream failure.
- Client player behavior: `playTrack` sets `expanded=true`; auto-advances on `ended`; volume is local state (not persisted); error strings are surfaced in `playError`. Element ids like `#global-player-toggle`, `#player-tab-lyrics`, `#floating-lyrics` exist for stable targeting/testing.
- Lyric parsing changes require updating/running `bun run test:lyrics` (covers LRC offsets, multi-timestamp lines, colon-style fractions, YRC absolute/relative word times, pure-music hints).

## Comments & Auth Subsystem

- `CommentsSection` (`src/components/comments-section.tsx`) is reused by the post page (`targetType="post"`, `targetId=slug`) and the guestbook page (`targetType="guestbook"`, `targetId="guestbook"`). It fetches `/api/comments/?targetType=...&targetId=...` and `/api/auth/me/` client-side in `useVisibleTask$`, and shows the GitHub login link when logged out.
- GitHub OAuth config comes from server env via `event.env.get(...)`: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, optional `SESSION_SECRET` (falls back to `GITHUB_CLIENT_SECRET`), optional `GITHUB_REDIRECT_URI` (defaults to `<origin>/api/auth/github/callback/`). `.env` is loaded into `process.env` by `vite.config.ts` for dev/preview (see `.env.example`); production needs real environment variables.
- Auth flow: `/api/auth/github/login/?redirect=/path/` sets an HttpOnly short-lived state cookie containing `{ state, redirect }` and redirects to GitHub (`scope=read:user`); `/api/auth/github/callback/` validates state, exchanges the code for a token, fetches `https://api.github.com/user`, and sets an HMAC-SHA256-signed `riemuli_session` cookie (30 days, HttpOnly, SameSite=Lax, Secure on https). `/api/auth/me/` returns `{ user }` or `{ user: null }`; `POST /api/auth/logout/` clears the cookie. Redirect paths are restricted to same-site relative paths by `safeRedirectPath`. Auth signing/verification uses async Web Crypto (`crypto.subtle`, `btoa`/`atob`, `TextEncoder`) so it runs on both Node and Netlify Edge (Deno), no `node:crypto` imports; `getSession`/`setSessionCookie` are async.
- Comment storage is runtime-selected via the request env. Priority: (1) if `DATABASE_URL`, `NEON_DATABASE_URL`, or `NETLIFY_DATABASE_URL` is set, use Neon Postgres via `@neondatabase/serverless`'s HTTP `neon(url)` client (works in Node and Netlify Edge, no WebSocket/Pool); the `comments` table and index are auto-created with `CREATE TABLE IF NOT EXISTS` once per client instance, rows are mapped between snake_case columns and `CommentEntry`, and parent validation uses a recursive CTE (`WITH RECURSIVE chain`) checking target match and `MAX_REPLY_DEPTH`. (2) otherwise on Netlify (`NETLIFY_BLOBS_CONTEXT`, `NETLIFY=true`, or Deno/Netlify globals present) use `@netlify/blobs` store `riemuli-comments` key `comments` with strong consistency + `onlyIfNew`/`onlyIfMatch` ETag retries (up to 5) around the whole array. (3) otherwise use local `data/comments.json` (override with `COMMENTS_DATA_FILE`), auto-created on first write, serialized through a `globalThis` promise queue and atomically written via temp file + rename. `data/` is gitignored. Node modules (`node:fs/promises`, `node:path`) are loaded via variable dynamic `import(/* @vite-ignore */ ...)` only in the local-file branch so the Netlify Edge bundle contains no Node builtins.
- Comment records store `id`, `targetType`, `targetId`, `parentId` (flat parent reference, arbitrary nesting capped at `MAX_REPLY_DEPTH = 10`), denormalized author `{ githubId, login, avatarUrl, profileUrl }`, `body` (plain text, 1-2000 chars, trimmed, NUL stripped), `createdAt`. `comments.ts` has pure `buildCommentTree()` and `flattenCommentTree()` helpers; the API returns a tree under `{ comments }`.
- `POST /api/comments/` requires a valid session (401 otherwise), JSON content type (415), same-origin `Origin` when present (403), a valid target (post must exist via `getPost`, 404 otherwise), and valid parent belonging to the same target (400 otherwise). Validation failures throw `CommentError(status, message)`.
- UI safety: all comment text and usernames are rendered via Qwik JSX text nodes (auto-escaped), never `dangerouslySetInnerHTML`. Avatar and username link to `author.profileUrl` (`https://github.com/<login>`) with `target="_blank" rel="noopener noreferrer"`.
- `src/routes/guestbook/index.tsx` is now a real guestbook page (no longer `ComingSoon`); nav item in `site.ts` no longer has `soon: true`. `comments-placeholder.tsx` was removed.

## Theming & Styling

- Tailwind CSS v4 via `@tailwindcss/postcss` (`postcss.config.cjs`); `src/global.css` starts with `@import "tailwindcss";`, `@plugin "flowbite/plugin";`, `@source "../node_modules/flowbite-qwik";`, and `@custom-variant dark (&:where(.dark, .dark *))`.
- Colors/design tokens are CSS variables defined in `global.css` (`--page`, `--surface`, `--surface-raised`, `--surface-soft`, `--border`, `--border-strong`, `--text`, `--muted`, `--subtle`, `--header`, `--code`, `--accent`, `--accent-hover`, `--accent-contrast`, `--accent-soft`, `--accent-glow`). Components reference them through arbitrary Tailwind values, e.g. `bg-[var(--surface)]`, `text-[var(--muted)]`, `border-[var(--border)]`.
- Flowbite's Tailwind color palette is remapped in `global.css` via Tailwind v4 `--color-gray-*`/`--color-purple-*` (plus dark-mode status colors red/green/yellow/cyan/blue) to the site's CSS variables, so Flowbite components automatically follow the dark/light theme and accent switching. Component-specific polish lives there too under `.flow-input`, `.flow-textarea`, `.flow-accordion`, `.music-table`, `.music-range`, `.flow-sidebar` classes applied in JSX.
- Theme is `class="dark"` on `<html>` plus `data-theme="<accent>"` (default: dark + `violet`). Light mode is `:root:not(.dark)`; accent overrides are `:root[data-theme="..."]` blocks in `global.css`.
- **Adding an accent requires updating both** `accents` in `src/lib/theme.ts` and the matching CSS blocks (`:root[data-theme=...]`, light-mode hover override, and `--accent-contrast` if needed) in `src/global.css`.
- Persistence uses localStorage keys `riemuli-theme` and `riemuli-accent` (`applyTheme()` in `theme.ts`). To avoid a flash on load, `src/root.tsx` inlines `themeScript` in `<head>` that reads those keys before hydration; `src/entry.ssr.tsx` renders container attributes `lang="zh-CN" class="dark" data-theme="violet"`. Keep these three in sync if you change theme defaults/keys.
- `ThemeSwitcher` reads the DOM/localStorage in `useVisibleTask$` (client-only) rather than during SSR.
- Site config (name, avatar URL, GitHub, email, nav items with `key`/`soon`) lives in `src/lib/site.ts`.
- The entire UI is built from **Flowbite Qwik** components (`Button`, `Card`, `Badge`, `Alert`, `Avatar`, `Input`, `Textarea`, `Range`, `Drawer`, `Sidebar`, `Navbar`, `Footer`, `Dropdown`, `Accordion`, `Timeline`, `Table`, `Pagination`, `Spinner`, `Link`, `Heading`) plus official icons from `flowbite-qwik-icons`; avoid adding raw `<button>/<input>/<textarea>/<a>` UI controls. Keep custom Tailwind classes for the site's CSS-variable theme (e.g. `bg-[var(--accent)]`) and override Flowbite defaults via `class`/`theme` props.
- Flowbite Qwik API gotchas: `Badge` renders its `content` prop (string), not children; `Button color="alternative"` must not be combined with `outline` (logs a console warning); pass `tag={Link as any}` to use Qwik City client navigation in Flowbite `Button`/`Link`/`Card`/`Badge` because their `tag` type is incompatible with the current Qwik City `Link` type; `Input`/`Textarea` `class` applies to the outer wrapper (not the inner control); `Dropdown` parses direct `Dropdown.Item` children statically via `getChild`; `Sidebar.ItemGroup`/`Sidebar.Item` require a wrapping `Sidebar` context; `Accordion` expects `<Accordion.Panel>` containing `<Accordion.Header>` and `<Accordion.Content>` children.

## Qwik Conventions & Gotchas

- Every component is `component$`; event handlers and serializable closures use `$` (`onClick$`, `onInput$`, `$(...)`). Do not capture non-serializable values (plain objects/class instances) in closures passed across Qwik boundaries.
- Page data comes from `routeLoader$` exports (e.g. `usePost`, `useAbout`, `usePlaylist`) and `DocumentHead` exports for `<title>`/meta (`head` static or `({ resolveValue }) => ...`).
- `useVisibleTask$` triggers the Qwik ESLint rule `qwik/no-use-visible-task`; existing code disables it inline with a `--` explanation comment when browser-only work is genuinely needed (theme init, IntersectionObserver, lyrics loading/scrolling). Prefer `useTask$` when no DOM access is needed. Do not add `useVisibleTask$` without the disable comment + reason, and don't silence it needlessly.
- Route links and API fetch URLs use **trailing slashes** (`/posts/${slug}/`, `/api/music/playlist/`, `/music/`). Follow this convention for new routes/links.
- Global client state uses Qwik context (`createContextId` + `useContextProvider`/`useContext`), e.g. `MusicPlayerContextId`. Provider placement in `root.tsx` is intentional so state survives navigation.
- `src/routes/layout.tsx` only wraps pages in `AppShell`; `AppShell` renders sidebar, mobile drawer, sticky header, footer, skip-link, and `pageName()` mapping based on pathname prefix.
- Icons: import from `flowbite-qwik-icons` (e.g. `IconHomeOutline`, `IconArrowUpRightFromSquareOutline`, `IconChevronLeftSolid`). If an exact icon is missing, pick the closest official icon instead of creating local SVG components.
- Static assets live in `public/` (`favicon.svg`, `manifest.json`, `robots.txt`). Manifest link is only injected when `!isDev`.
- Site language/timezone assumptions: Chinese text, `zh-CN` locale formatting, `+08:00` dates, `toLocaleLowerCase("zh-CN")` for case-insensitive search.
