import { component$ } from "@builder.io/qwik";
import { Link, type DocumentHead } from "@builder.io/qwik-city";
import {
  Badge,
  Button,
  Card,
  Heading,
  Link as FlowbiteLink,
} from "flowbite-qwik";
import {
  IconArrowRightOutline,
  IconBookOpenOutline,
  IconCheckCircleSolid,
  IconCodeOutline,
  IconGithubSolid,
  IconPenNibOutline,
  IconTagOutline,
} from "flowbite-qwik-icons";
import { PostCard } from "~/components/post-card";
import { postSummaries, tags } from "~/lib/posts";
import { site } from "~/lib/site";

const primaryButtonClass =
  "rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-contrast)] shadow-lg shadow-[var(--accent-glow)] transition hover:-translate-y-0.5 hover:bg-[var(--accent)] hover:opacity-90 dark:bg-[var(--accent)] dark:hover:bg-[var(--accent)]";

export default component$(() => {
  const latest = postSummaries.slice(0, 3);

  return (
    <div class="page-enter mx-auto max-w-6xl">
      <Card
        class="relative mb-14 overflow-hidden rounded-[2rem] border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
        theme={{ content: "gap-0 p-0" }}
      >
        <div class="accent-grid pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-35" />
        <div class="hero-glow pointer-events-none absolute -right-24 -top-32 h-[30rem] w-[30rem]" />
        <div class="relative grid min-h-[480px] items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:px-14 lg:py-16">
          <div>
            <div class="mb-6">
              <Badge
                tag="span"
                type="purple"
                size="sm"
                icon={IconCheckCircleSolid}
                content="WELCOME TO MY DIGITAL GARDEN"
                class="mr-0 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2 text-[11px] font-semibold tracking-wider text-[var(--muted)] dark:bg-[var(--surface-soft)] dark:text-[var(--muted)]"
              />
            </div>
            <Heading
              tag="h1"
              class="text-balance text-[2.65rem] font-extrabold leading-[1.12] tracking-[-0.055em] text-[var(--text)] sm:text-6xl"
            >
              代码、生活，
              <br />
              以及一些
              <span class="text-[var(--accent-hover)]">长期主义</span>。
            </Heading>
            <p class="mt-6 max-w-xl text-base leading-8 text-[var(--muted)] sm:text-lg">
              你好，我是
              Riemuli。在这里记录技术实践、阅读思考与普通日常，把值得留下的东西慢慢种成一座花园。
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-3">
              <Button
                tag={Link as any}
                href="/posts/"
                color="purple"
                size="lg"
                suffix={IconArrowRightOutline}
                class={primaryButtonClass}
              >
                开始阅读
              </Button>
              <Button
                tag={Link as any}
                href="/about/"
                color="alternative"
                size="lg"
                class="rounded-xl border-[var(--border)] bg-[var(--surface-soft)] px-5 py-3.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--border-strong)] dark:border-[var(--border)] dark:bg-[var(--surface-soft)] dark:text-[var(--text)]"
              >
                认识一下我
              </Button>
            </div>
            <dl class="mt-10 flex items-center gap-7 border-t border-[var(--border)] pt-6 sm:gap-10">
              <div>
                <dt class="text-[11px] tracking-wider text-[var(--subtle)]">
                  文章
                </dt>
                <dd class="mt-1 font-mono text-xl font-bold text-[var(--text)]">
                  {String(postSummaries.length).padStart(2, "0")}
                </dd>
              </div>
              <div class="h-8 w-px bg-[var(--border)]" />
              <div>
                <dt class="text-[11px] tracking-wider text-[var(--subtle)]">
                  标签
                </dt>
                <dd class="mt-1 font-mono text-xl font-bold text-[var(--text)]">
                  {String(tags.length).padStart(2, "0")}
                </dd>
              </div>
              <div class="h-8 w-px bg-[var(--border)]" />
              <div>
                <dt class="text-[11px] tracking-wider text-[var(--subtle)]">
                  状态
                </dt>
                <dd class="mt-1 text-sm font-semibold text-[var(--text)]">
                  持续生长
                </dd>
              </div>
            </dl>
          </div>

          <div class="relative hidden lg:block">
            <div class="absolute -inset-5 rounded-[2rem] border border-[var(--border)] opacity-50" />
            <Card
              class="relative rotate-2 rounded-2xl border-[var(--border-strong)] bg-[#10141d] shadow-2xl shadow-black/30 transition-transform duration-500 hover:rotate-0 dark:bg-[#10141d]"
              theme={{ content: "gap-0 p-0" }}
            >
              <div class="flex items-center border-b border-white/8 px-5 py-4">
                <div class="flex gap-2">
                  <span class="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span class="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span class="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <span class="mx-auto pr-10 font-mono text-xs text-slate-500">
                  garden.ts
                </span>
              </div>
              <div class="space-y-3 p-6 font-mono text-[13px] leading-6">
                <p>
                  <span class="text-[#c792ea]">const</span>{" "}
                  <span class="text-[#82aaff]">garden</span>{" "}
                  <span class="text-slate-400">=</span>{" "}
                  <span class="text-[#ffcb6b]">{"{"}</span>
                </p>
                <p class="pl-5">
                  <span class="text-slate-300">author:</span>{" "}
                  <span class="text-[#c3e88d]">"Riemuli"</span>
                  <span class="text-slate-400">,</span>
                </p>
                <p class="pl-5">
                  <span class="text-slate-300">focus:</span>{" "}
                  <span class="text-[#c3e88d]">"code & life"</span>
                  <span class="text-slate-400">,</span>
                </p>
                <p class="pl-5">
                  <span class="text-slate-300">status:</span>{" "}
                  <span class="text-[#c3e88d]">"always growing"</span>
                  <span class="text-slate-400">,</span>
                </p>
                <p>
                  <span class="text-[#ffcb6b]">{"}"}</span>
                  <span class="text-slate-400">;</span>
                </p>
                <div class="my-4 h-px bg-white/8" />
                <p class="flex items-center gap-2 text-xs text-slate-500">
                  <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Ready for new ideas
                </p>
              </div>
            </Card>
            <Card
              class="absolute -bottom-6 -left-8 flex -rotate-3 flex-row items-center gap-3 rounded-2xl border-[var(--border)] bg-[var(--surface-raised)] px-4 py-3 shadow-xl dark:bg-[var(--surface-raised)]"
              theme={{ content: "gap-0 p-0" }}
            >
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <IconPenNibOutline class="h-5 w-5" />
              </div>
              <div>
                <p class="text-xs font-semibold text-[var(--text)]">
                  Latest note
                </p>
                <p class="mt-0.5 text-[10px] text-[var(--subtle)]">
                  2026.12.18
                </p>
              </div>
            </Card>
          </div>
        </div>
      </Card>

      <section class="mb-14" aria-labelledby="latest-title">
        <div class="mb-7 flex items-end justify-between gap-4">
          <div>
            <Badge
              tag="span"
              type="purple"
              size="xs"
              icon={IconBookOpenOutline}
              content="Fresh notes"
              class="mr-0 mb-2 bg-transparent px-0 text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)] dark:bg-transparent dark:text-[var(--accent)]"
            />
            <Heading
              id="latest-title"
              tag="h2"
              class="text-3xl font-extrabold tracking-tight text-[var(--text)]"
            >
              最近写下
            </Heading>
          </div>
          <FlowbiteLink
            href="/posts/"
            tag={Link as any}
            iconRight={IconArrowRightOutline}
            class="group flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--accent-hover)] hover:no-underline"
          >
            查看全部
          </FlowbiteLink>
        </div>
        <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {latest.map((post, index) => (
            <PostCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      </section>

      <section class="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <Card
          class="rounded-2xl border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
          theme={{ content: "gap-0 p-6 sm:p-7" }}
        >
          <div class="mb-5 flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <IconTagOutline class="h-5 w-5" />
            </div>
            <div>
              <Heading tag="h2" class="font-bold text-[var(--text)]">
                探索标签
              </Heading>
              <p class="mt-0.5 text-xs text-[var(--subtle)]">
                从感兴趣的主题开始
              </p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2.5">
            {tags.map((tag) => (
              <Badge
                key={tag}
                tag={Link as any}
                href={`/posts/?tag=${encodeURIComponent(tag)}`}
                type="default"
                size="sm"
                content={`# ${tag}`}
                class="mr-0 rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2 text-xs font-medium text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent-hover)] dark:bg-[var(--surface-soft)]"
              />
            ))}
          </div>
        </Card>

        <Card
          class="relative overflow-hidden rounded-2xl border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
          theme={{ content: "gap-0 p-6 sm:p-7" }}
        >
          <div class="hero-glow absolute -right-16 -top-16 h-44 w-44" />
          <div class="relative">
            <IconCodeOutline class="mb-5 h-7 w-7 text-[var(--accent)]" />
            <Heading tag="h2" class="text-lg font-bold text-[var(--text)]">
              这个博客如何构建
            </Heading>
            <p class="mt-3 text-sm leading-7 text-[var(--muted)]">
              以 Qwik 驱动交互，用 Markdown
              管理内容。代码与文章都公开、轻量、易于迁移。
            </p>
            <FlowbiteLink
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              iconLeft={IconGithubSolid}
              class="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-hover)] hover:no-underline"
            >
              访问我的 GitHub
            </FlowbiteLink>
          </div>
        </Card>
      </section>
    </div>
  );
});

export const head: DocumentHead = {
  title: "Riemuli · 代码、生活与长期主义",
  meta: [
    {
      name: "description",
      content: site.description,
    },
  ],
};
