import { component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import { IconListOutline } from "~/components/icons";
import type { TocItem } from "~/lib/markdown";

export const TableOfContents = component$<{ headings: TocItem[] }>(
  ({ headings }) => {
    const activeId = useSignal(headings[0]?.id ?? "");

    // eslint-disable-next-line qwik/no-use-visible-task -- 主人，目录高亮需要等标题可见后注册浏览器观察器喵。
    useVisibleTask$(({ cleanup }) => {
      const elements = headings
        .map((heading) => document.getElementById(heading.id))
        .filter((element): element is HTMLElement => Boolean(element));
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort(
              (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
            );
          if (visible[0]) activeId.value = visible[0].target.id;
        },
        { rootMargin: "-12% 0px -72% 0px", threshold: 0 },
      );
      elements.forEach((element) => observer.observe(element));
      cleanup(() => observer.disconnect());
    });

    if (!headings.length) return null;

    const renderLinks = () => (
      <nav aria-label="文章目录" class="space-y-1">
        {headings.map((heading) => (
          <a
            key={heading.id}
            href={`#${heading.id}`}
            data-active={activeId.value === heading.id}
            class={[
              "toc-link block rounded-lg py-1.5 pr-2 text-xs leading-5 text-[var(--muted)] hover:text-[var(--accent-hover)]",
              heading.depth === 1
                ? "pl-3 font-semibold"
                : heading.depth === 2
                  ? "pl-3"
                  : "pl-7",
            ]}
          >
            {heading.text}
          </a>
        ))}
      </nav>
    );

    return (
      <>
        <aside class="hidden w-56 flex-none xl:sticky xl:top-28 xl:order-2 xl:block">
          <div class="max-h-[70vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]/85 p-4 shadow-xl shadow-black/5 backdrop-blur-xl">
            <div class="mb-3 flex items-center gap-2 border-b border-[var(--border)] px-2 pb-3 text-xs font-semibold tracking-widest text-[var(--text)]">
              <IconListOutline class="h-4 w-4 text-[var(--accent)]" />
              本文目录
            </div>
            {renderLinks()}
          </div>
        </aside>
        <details class="mb-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 xl:hidden">
          <summary class="flex list-none items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <IconListOutline class="h-4 w-4 text-[var(--accent)]" />
            查看本文目录
            <span class="ml-auto text-xs font-normal text-[var(--subtle)]">
              {headings.length} 个章节
            </span>
          </summary>
          <div class="mt-3 border-t border-[var(--border)] pt-3">
            {renderLinks()}
          </div>
        </details>
      </>
    );
  },
);
