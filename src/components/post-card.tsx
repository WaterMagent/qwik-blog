import { component$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import { Badge, Card, Heading, Link as FlowbiteLink } from "flowbite-qwik";
import {
  IconArrowRightOutline,
  IconCalendarMonthOutline,
  IconClockOutline,
} from "flowbite-qwik-icons";
import { formatDate, type PostSummary } from "~/lib/posts";

interface PostCardProps {
  post: PostSummary;
  index?: number;
}

export const PostCard = component$<PostCardProps>(({ post, index }) => {
  return (
    <Card
      class="article-card group relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
      theme={{ content: "gap-0 p-5 sm:p-6" }}
    >
      <div class="flex h-full flex-col">
        <div class="mb-4 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 text-xs text-[var(--subtle)]">
            {typeof index === "number" && (
              <span class="font-mono text-sm font-semibold text-[var(--accent)]">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
            <Badge
              type="purple"
              size="xs"
              content={post.category}
              class="mr-0 rounded-md bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent-hover)] dark:bg-[var(--accent-soft)] dark:text-[var(--accent-hover)]"
            />
          </div>
          <span class="flex items-center gap-1.5 text-xs text-[var(--subtle)]">
            <IconClockOutline class="h-3.5 w-3.5" />
            {post.readingTime} 分钟
          </span>
        </div>
        <Heading
          tag="h3"
          class="text-balance text-xl font-bold leading-snug tracking-tight text-[var(--text)]"
        >
          <FlowbiteLink
            href={`/posts/${post.slug}/`}
            tag={Link as any}
            class="text-[var(--text)] transition-colors after:absolute after:inset-0 after:z-10 hover:text-[var(--accent-hover)] hover:no-underline"
          >
            {post.title}
          </FlowbiteLink>
        </Heading>
        <p class="mt-3 line-clamp-2 flex-1 text-sm leading-7 text-[var(--muted)]">
          {post.description}
        </p>
        <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <time
            dateTime={post.date}
            class="flex items-center gap-1.5 text-xs text-[var(--subtle)]"
          >
            <IconCalendarMonthOutline class="h-3.5 w-3.5" />
            {formatDate(post.date)}
          </time>
          <FlowbiteLink
            href={`/posts/${post.slug}/`}
            tag={Link as any}
            class="flex items-center gap-1 text-xs font-semibold text-[var(--accent-hover)] hover:no-underline"
          >
            阅读全文
            <IconArrowRightOutline class="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </FlowbiteLink>
        </div>
      </div>
    </Card>
  );
});
