import { component$ } from "@builder.io/qwik";
import { Link, type DocumentHead } from "@builder.io/qwik-city";
import { Badge, Heading, Link as FlowbiteLink, Timeline } from "flowbite-qwik";
import { IconPenNibOutline } from "flowbite-qwik-icons";
import { PageHeader } from "~/components/page-header";
import { formatDate, postSummaries } from "~/lib/posts";

export default component$(() => {
  const years = Array.from(
    new Set(postSummaries.map((post) => post.date.slice(0, 4))),
  );

  return (
    <div class="page-enter mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Timeline"
        title="时间有迹可循"
        description={`这里一共收藏了 ${postSummaries.length} 篇文章。按时间往回走，看看这个花园如何一点点生长。`}
      />

      <div class="space-y-12">
        {years.map((year) => {
          const yearPosts = postSummaries.filter((post) =>
            post.date.startsWith(year),
          );
          return (
            <section key={year} aria-labelledby={`year-${year}`}>
              <div class="mb-7 flex items-center gap-4">
                <Heading
                  id={`year-${year}`}
                  tag="h2"
                  class="font-mono text-3xl font-bold tracking-tight text-[var(--text)]"
                >
                  {year}
                </Heading>
                <Badge
                  tag="span"
                  type="default"
                  size="sm"
                  content={`${yearPosts.length} 篇`}
                  class="mr-0 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-hover)] dark:bg-[var(--accent-soft)] dark:text-[var(--accent-hover)]"
                />
                <div class="h-px flex-1 bg-[var(--border)]" />
              </div>

              <Timeline class="ml-2 border-l border-[var(--border)]">
                {yearPosts.map((post) => (
                  <Timeline.Item key={post.slug} class="mb-9 ml-7 last:mb-0">
                    <Timeline.Point
                      icon={IconPenNibOutline}
                      class="bg-[var(--surface)] text-[var(--accent)]"
                    />
                    <Timeline.Content>
                      <Timeline.Time
                        dateTime={post.date}
                        class="mb-2 block font-mono text-xs text-[var(--subtle)]"
                      >
                        {formatDate(post.date)}
                      </Timeline.Time>
                      <Timeline.Title
                        tag="h3"
                        class="text-xl font-bold leading-snug text-[var(--text)]"
                      >
                        <FlowbiteLink
                          href={`/posts/${post.slug}/`}
                          tag={Link as any}
                          class="text-[var(--text)] transition hover:text-[var(--accent-hover)] hover:no-underline"
                        >
                          {post.title}
                        </FlowbiteLink>
                      </Timeline.Title>
                      <Timeline.Body class="mt-2 max-w-2xl text-sm font-normal leading-7 text-[var(--muted)]">
                        {post.description}
                      </Timeline.Body>
                      <div class="mt-3 flex flex-wrap gap-2">
                        {post.tags.map((tag) => (
                          <Badge
                            key={tag}
                            tag={Link as any}
                            href={`/posts/?tag=${encodeURIComponent(tag)}`}
                            type="default"
                            size="xs"
                            content={`# ${tag}`}
                            class="mr-0 rounded-md bg-[var(--surface-soft)] px-2 py-1 text-[11px] font-normal text-[var(--subtle)] hover:text-[var(--accent-hover)] dark:bg-[var(--surface-soft)]"
                          />
                        ))}
                      </div>
                    </Timeline.Content>
                  </Timeline.Item>
                ))}
              </Timeline>
            </section>
          );
        })}
      </div>
    </div>
  );
});

export const head: DocumentHead = {
  title: "归档 · Riemuli",
  meta: [
    {
      name: "description",
      content: "Riemuli 的文章归档与时间轴。",
    },
  ],
};
