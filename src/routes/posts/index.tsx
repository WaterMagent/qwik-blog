import { $, component$, useComputed$, useSignal } from "@builder.io/qwik";
import { useLocation, type DocumentHead } from "@builder.io/qwik-city";
import { Badge, Button, Card, Heading, Input } from "flowbite-qwik";
import { IconBookOpenOutline, IconSearchOutline } from "flowbite-qwik-icons";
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

  const keyword = useComputed$(() =>
    query.value.trim().toLocaleLowerCase("zh-CN"),
  );
  const filtered = useComputed$(() => {
    const needle = keyword.value;
    return postSummaries.filter((post) => {
      const matchesTag =
        activeTag.value === "全部" || post.tags.includes(activeTag.value);
      const haystack = [
        post.title,
        post.description,
        post.category,
        ...post.tags,
      ]
        .join(" ")
        .toLocaleLowerCase("zh-CN");
      return matchesTag && (!needle || haystack.includes(needle));
    });
  });

  const clearFilters = $(() => {
    query.value = "";
    activeTag.value = "全部";
  });

  return (
    <div class="page-enter mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Writing"
        title="所有文章"
        description="技术实践、阅读笔记与生活片段。可以按标题、摘要或标签搜索，也可以选择一个主题慢慢阅读。"
      />

      <Card
        class="mb-8 rounded-2xl border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
        theme={{ content: "gap-0 p-4 sm:p-5" }}
      >
        <div class="relative">
          <Input
            type="search"
            bind:value={query}
            placeholder="搜索文章标题、摘要或标签…"
            aria-label="搜索文章"
            prefix={<IconSearchOutline class="h-4.5 w-4.5" />}
            class="flow-input w-full"
          />
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
          {["全部", ...tags].map((tag) => (
            <Button
              key={tag}
              type="button"
              size="xs"
              color={activeTag.value === tag ? "purple" : "alternative"}
              pill
              class={
                activeTag.value === tag
                  ? "bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent)] dark:bg-[var(--accent)]"
                  : "bg-[var(--surface-soft)] text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)] dark:bg-[var(--surface-soft)]"
              }
              onClick$={() => (activeTag.value = tag)}
              aria-pressed={activeTag.value === tag}
            >
              {tag === "全部" ? tag : `# ${tag}`}
            </Button>
          ))}
        </div>
      </Card>

      <div class="mb-5 flex items-center justify-between text-xs text-[var(--subtle)]">
        <span>
          找到{" "}
          <Badge
            tag="span"
            type="purple"
            size="xs"
            content={String(filtered.value.length)}
            class="mr-0 bg-[var(--accent-soft)] font-mono text-sm text-[var(--accent-hover)] dark:bg-[var(--accent-soft)] dark:text-[var(--accent-hover)]"
          />{" "}
          篇文章
        </span>
        {(query.value || activeTag.value !== "全部") && (
          <Button
            type="button"
            color="alternative"
            size="xs"
            class="border-0 bg-transparent text-[var(--muted)] hover:bg-transparent hover:text-[var(--accent-hover)] dark:border-0 dark:bg-transparent"
            onClick$={() => clearFilters()}
          >
            清除筛选
          </Button>
        )}
      </div>

      {filtered.value.length ? (
        <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.value.map((post, index) => (
            <PostCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      ) : (
        <Card
          class="rounded-2xl border-dashed border-[var(--border-strong)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
          theme={{ content: "px-6 py-14" }}
        >
          <div class="flex flex-col items-center text-center">
            <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--subtle)]">
              <IconBookOpenOutline class="h-7 w-7" />
            </div>
            <Heading tag="h2" class="text-lg font-bold text-[var(--text)]">
              没有找到相关文章
            </Heading>
            <p class="mt-2 text-sm text-[var(--muted)]">
              试试其他关键词，或者清除当前筛选。
            </p>
            <Button
              type="button"
              color="purple"
              size="sm"
              class="mt-5 bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent)] dark:bg-[var(--accent)]"
              onClick$={() => clearFilters()}
            >
              查看全部文章
            </Button>
          </div>
        </Card>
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
