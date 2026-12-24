import { component$, useSignal } from "@builder.io/qwik";
import { useLocation, type DocumentHead } from "@builder.io/qwik-city";
import { Input } from "flowbite-qwik";
import { IconBookOpenOutline, IconSearchOutline } from "~/components/icons";
import { PageHeader } from "~/components/page-header";
import { PostCard } from "~/components/post-card";
import { postSummaries, tags } from "~/lib/posts";

export default component$(() => {
  const location = useLocation();
  const initialTag = location.url.searchParams.get("tag");
  const query = useSignal("");
  const activeTag = useSignal(
    initialTag && tags.includes(initialTag) ? initialTag : "全部",
  );

  const keyword = query.value.trim().toLocaleLowerCase("zh-CN");
  const filtered = postSummaries.filter((post) => {
    const matchesTag =
      activeTag.value === "全部" || post.tags.includes(activeTag.value);
    const haystack = [post.title, post.description, post.category, ...post.tags]
      .join(" ")
      .toLocaleLowerCase("zh-CN");
    return matchesTag && (!keyword || haystack.includes(keyword));
  });

  return (
    <div class="page-enter mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Writing"
        title="所有文章"
        description="技术实践、阅读笔记与生活片段。可以按标题、摘要或标签搜索，也可以选择一个主题慢慢阅读。"
      />

      <div class="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div class="relative">
          <Input
            type="search"
            bind:value={query}
            placeholder="搜索文章标题、摘要或标签…"
            aria-label="搜索文章"
            prefix={<IconSearchOutline class="h-4.5 w-4.5" />}
            class="w-full"
          />
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
          {["全部", ...tags].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick$={() => (activeTag.value = tag)}
              aria-pressed={activeTag.value === tag}
              class={[
                "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                activeTag.value === tag
                  ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                  : "bg-[var(--surface-soft)] text-[var(--muted)] hover:text-[var(--text)]",
              ]}
            >
              {tag === "全部" ? tag : `# ${tag}`}
            </button>
          ))}
        </div>
      </div>

      <div class="mb-5 flex items-center justify-between text-xs text-[var(--subtle)]">
        <span>
          找到{" "}
          <strong class="font-mono text-sm text-[var(--accent-hover)]">
            {filtered.length}
          </strong>{" "}
          篇文章
        </span>
        {(query.value || activeTag.value !== "全部") && (
          <button
            type="button"
            class="font-medium text-[var(--muted)] hover:text-[var(--accent-hover)]"
            onClick$={() => {
              query.value = "";
              activeTag.value = "全部";
            }}
          >
            清除筛选
          </button>
        )}
      </div>

      {filtered.length ? (
        <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post, index) => (
            <PostCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      ) : (
        <div class="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 text-center">
          <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--subtle)]">
            <IconBookOpenOutline class="h-7 w-7" />
          </div>
          <h2 class="text-lg font-bold text-[var(--text)]">没有找到相关文章</h2>
          <p class="mt-2 text-sm text-[var(--muted)]">
            试试其他关键词，或者清除当前筛选。
          </p>
          <button
            type="button"
            class="mt-5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)]"
            onClick$={() => {
              query.value = "";
              activeTag.value = "全部";
            }}
          >
            查看全部文章
          </button>
        </div>
      )}
    </div>
  );
});

export const head: DocumentHead = {
  title: "文章 · Riemuli",
  meta: [
    {
      name: "description",
      content: "Riemuli 的全部文章，涵盖前端技术、工具、写作与生活。",
    },
  ],
};
