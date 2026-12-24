import { component$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import {
  IconArrowRightOutline,
  IconCalendarMonthOutline,
  IconClockOutline,
} from "~/components/icons";
import { formatDate, type PostSummary } from "~/lib/posts";

interface PostCardProps {
  post: PostSummary;
  index?: number;
}

export const PostCard = component$<PostCardProps>(({ post, index }) => {
  return (
    <article class="article-card group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <div class="flex h-full flex-col">
        <div class="mb-4 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 text-xs text-[var(--subtle)]">
            {typeof index === "number" && (
              <span class="font-mono text-sm font-semibold text-[var(--accent)]">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
            <span class="rounded-md bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent-hover)]">
              {post.category}
            </span>
          </div>
          <span class="flex items-center gap-1.5 text-xs text-[var(--subtle)]">
            <IconClockOutline class="h-3.5 w-3.5" />
            {post.readingTime} 分钟
          </span>
        </div>
        <h3 class="text-balance text-xl font-bold leading-snug tracking-tight text-[var(--text)]">
          <Link
            href={`/posts/${post.slug}/`}
            class="transition-colors after:absolute after:inset-0 after:z-10 hover:text-[var(--accent-hover)]"
          >
            {post.title}
          </Link>
        </h3>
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
          <span class="flex items-center gap-1 text-xs font-semibold text-[var(--accent-hover)]">
            阅读全文
            <IconArrowRightOutline class="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  );
});
