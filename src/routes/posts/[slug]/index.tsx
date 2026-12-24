import { component$ } from "@builder.io/qwik";
import { Link, routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import {
  IconArrowLeftOutline,
  IconArrowRightOutline,
  IconCalendarMonthOutline,
  IconClockOutline,
  IconTagOutline,
} from "~/components/icons";
import { CommentsSection } from "~/components/comments-section";
import { TableOfContents } from "~/components/table-of-contents";
import { renderMarkdown } from "~/lib/markdown";
import { formatDate, getPost, posts, summarizePost } from "~/lib/posts";

export const usePost = routeLoader$(async ({ params, error }) => {
  const post = getPost(params.slug);
  if (!post) throw error(404, "没有找到这篇文章");

  const { html, headings } = await renderMarkdown(post.content);
  const index = posts.findIndex((item) => item.slug === post.slug);

  return {
    post: summarizePost(post),
    html,
    headings,
    newer: posts[index - 1] ? summarizePost(posts[index - 1]) : null,
    older: posts[index + 1] ? summarizePost(posts[index + 1]) : null,
  };
});

export default component$(() => {
  const data = usePost();
  const { post } = data.value;

  return (
    <div class="page-enter relative mx-auto max-w-[1180px] xl:flex xl:items-start xl:gap-8">
      <TableOfContents headings={data.value.headings} />

      <article class="min-w-0 max-w-[850px] flex-1 xl:order-1">
        <header class="mb-9 border-b border-[var(--border)] pb-9">
          <Link
            href="/posts/"
            class="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[var(--subtle)] transition hover:text-[var(--accent-hover)]"
          >
            <IconArrowLeftOutline class="h-3.5 w-3.5" />
            返回文章列表
          </Link>
          <div class="mb-4 flex flex-wrap items-center gap-3">
            <span class="rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-hover)]">
              {post.category}
            </span>
            {post.featured && (
              <span class="text-[11px] font-medium tracking-wider text-amber-500">
                FEATURED
              </span>
            )}
          </div>
          <h1 class="text-balance text-4xl font-extrabold leading-[1.2] tracking-[-0.045em] text-[var(--text)] sm:text-5xl">
            {post.title}
          </h1>
          <p class="mt-5 max-w-3xl text-base leading-8 text-[var(--muted)]">
            {post.description}
          </p>
          <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--subtle)]">
            <time dateTime={post.date} class="flex items-center gap-1.5">
              <IconCalendarMonthOutline class="h-4 w-4" />
              发布于 {formatDate(post.date)}
            </time>
            <span class="flex items-center gap-1.5">
              <IconClockOutline class="h-4 w-4" />约 {post.readingTime} 分钟
            </span>
            {post.updated && <span>更新于 {formatDate(post.updated)}</span>}
          </div>
        </header>

        <div class="prose-blog" dangerouslySetInnerHTML={data.value.html} />

        <footer class="mt-12 border-t border-[var(--border)] pt-7">
          <div class="flex flex-wrap items-center gap-2">
            <IconTagOutline class="mr-1 h-4 w-4 text-[var(--subtle)]" />
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/posts/?tag=${encodeURIComponent(tag)}`}
                class="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                # {tag}
              </Link>
            ))}
          </div>
          <div class="mt-7 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <img
              src="https://avatars.githubusercontent.com/u/195563565"
              alt="Riemuli"
              width="48"
              height="48"
              class="h-12 w-12 rounded-full"
            />
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-[var(--text)]">Riemuli</p>
              <p class="mt-1 text-xs leading-5 text-[var(--muted)]">
                感谢阅读。愿这些文字曾带给你一点启发。
              </p>
            </div>
            <Link
              href="/about/"
              class="text-xs font-semibold text-[var(--accent-hover)]"
            >
              关于我 →
            </Link>
          </div>
        </footer>

        <nav class="mt-8 grid gap-4 sm:grid-cols-2" aria-label="相邻文章">
          {data.value.older ? (
            <Link
              href={`/posts/${data.value.older.slug}/`}
              class="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--border-strong)]"
            >
              <span class="flex items-center gap-2 text-xs text-[var(--subtle)]">
                <IconArrowLeftOutline class="h-3.5 w-3.5" /> 较早一篇
              </span>
              <span class="mt-2 block text-sm font-semibold leading-6 text-[var(--text)] group-hover:text-[var(--accent-hover)]">
                {data.value.older.title}
              </span>
            </Link>
          ) : (
            <span class="hidden sm:block" />
          )}
          {data.value.newer && (
            <Link
              href={`/posts/${data.value.newer.slug}/`}
              class="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-right transition hover:border-[var(--border-strong)] sm:col-start-2"
            >
              <span class="flex items-center justify-end gap-2 text-xs text-[var(--subtle)]">
                较新一篇 <IconArrowRightOutline class="h-3.5 w-3.5" />
              </span>
              <span class="mt-2 block text-sm font-semibold leading-6 text-[var(--text)] group-hover:text-[var(--accent-hover)]">
                {data.value.newer.title}
              </span>
            </Link>
          )}
        </nav>

        <CommentsSection targetType="post" targetId={post.slug} />
      </article>
    </div>
  );
});

export const head: DocumentHead = ({ resolveValue }) => {
  const data = resolveValue(usePost);
  return {
    title: `${data.post.title} · Riemuli`,
    meta: [
      { name: "description", content: data.post.description },
      { property: "og:type", content: "article" },
      { property: "og:title", content: data.post.title },
      { property: "og:description", content: data.post.description },
    ],
  };
};
