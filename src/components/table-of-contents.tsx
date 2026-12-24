import { component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import {
  Accordion,
  Badge,
  Card,
  Heading,
  Link as FlowbiteLink,
  List,
} from "flowbite-qwik";
import { IconListOutline } from "flowbite-qwik-icons";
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
      <List unstyled class="space-y-1">
        {headings.map((heading) => (
          <List.Item key={heading.id}>
            <FlowbiteLink
              href={`#${heading.id}`}
              data-active={activeId.value === heading.id}
              class={[
                "toc-link block rounded-lg py-1.5 pr-2 text-xs leading-5 text-[var(--muted)] hover:text-[var(--accent-hover)] hover:no-underline",
                heading.depth === 1
                  ? "pl-3 font-semibold"
                  : heading.depth === 2
                    ? "pl-3"
                    : "pl-7",
              ]}
            >
              {heading.text}
            </FlowbiteLink>
          </List.Item>
        ))}
      </List>
    );

    return (
      <>
        <Card
          class="hidden w-56 flex-none rounded-2xl border-[var(--border)] bg-[var(--surface)]/85 shadow-xl shadow-black/5 backdrop-blur-xl dark:bg-[var(--surface)]/85 xl:sticky xl:top-28 xl:order-2 xl:block"
          theme={{ content: "gap-0 p-4" }}
        >
          <div class="max-h-[70vh] overflow-y-auto">
            <div class="mb-3 flex items-center gap-2 border-b border-[var(--border)] px-2 pb-3">
              <IconListOutline class="h-4 w-4 text-[var(--accent)]" />
              <Heading
                tag="h2"
                class="text-xs font-semibold tracking-widest text-[var(--text)]"
              >
                本文目录
              </Heading>
            </div>
            {renderLinks()}
          </div>
        </Card>

        <Accordion
          class="flow-accordion mb-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] xl:hidden"
          openFirstItem={false}
          flush
        >
          <Accordion.Panel>
            <Accordion.Header>
              <span class="flex w-full items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <IconListOutline class="h-4 w-4 text-[var(--accent)]" />
                查看本文目录
                <Badge
                  tag="span"
                  size="xs"
                  type="default"
                  content={`${headings.length} 个章节`}
                  class="mr-0 ml-auto bg-[var(--surface-soft)] text-[var(--subtle)] dark:bg-[var(--surface-soft)] dark:text-[var(--subtle)]"
                />
              </span>
            </Accordion.Header>
            <Accordion.Content>
              <div class="border-t border-[var(--border)] pt-3">
                {renderLinks()}
              </div>
            </Accordion.Content>
          </Accordion.Panel>
        </Accordion>
      </>
    );
  },
);
