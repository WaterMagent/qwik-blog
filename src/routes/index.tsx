import { component$ } from "@builder.io/qwik";
import { Link, type DocumentHead } from "@builder.io/qwik-city";
import {
  IconArrowRightOutline,
  IconBookOpenOutline,
  IconCodeOutline,
  IconGithubSolid,
  IconPenNibOutline,
  IconTagOutline,
} from "~/components/icons";
import { PostCard } from "~/components/post-card";
import { postSummaries, tags } from "~/lib/posts";
import { site } from "~/lib/site";

export default component$(() => {
  const latest = postSummaries.slice(0, 3);

  return (
    <div class="page-enter mx-auto max-w-6xl">
      <section class="relative mb-14 overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]">
        <div class="accent-grid absolute inset-y-0 right-0 w-1/2 opacity-35" />
        <div class="hero-glow absolute -right-24 -top-32 h-[30rem] w-[30rem]" />
        <div class="relative grid min-h-[480px] items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:px-14 lg:py-16">
          <div>
            <div class="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2 text-[11px] font-semibold tracking-wider text-[var(--muted)]">
              <span class="relative flex h-2 w-2">
                <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              WELCOME TO MY DIGITAL GARDEN
            </div>
            <h1 class="text-balance text-[2.65rem] font-extrabold leading-[1.12] tracking-[-0.055em] text-[var(--text)] sm:text-6xl">
              代码、生活，
              <br />
              以及一些
              <span class="text-[var(--accent-hover)]">长期主义</span>。
            </h1>
            <p class="mt-6 max-w-xl text-base leading-8 text-[var(--muted)] sm:text-lg">
              你好，我是
              Riemuli。在这里记录技术实践、阅读思考与普通日常，把值得留下的东西慢慢种成一座花园。
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/posts/"
                class="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-contrast)] shadow-lg shadow-[var(--accent-glow)] transition hover:-translate-y-0.5 hover:opacity-90"
              >
                开始阅读
                <IconArrowRightOutline class="h-4 w-4" />
              </Link>
              <Link
                href="/about/"
                class="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-5 py-3.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--border-strong)]"
              >
                认识一下我
              </Link>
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
            <div class="relative rotate-2 rounded-2xl border border-[var(--border-strong)] bg-[#10141d] shadow-2xl shadow-black/30 transition-transform duration-500 hover:rotate-0">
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
            </div>
            <div class="absolute -bottom-6 -left-8 flex -rotate-3 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-3 shadow-xl">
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
            </div>
          </div>
        </div>
      </section>

      <section class="mb-14" aria-labelledby="latest-title">
        <div class="mb-7 flex items-end justify-between gap-4">
          <div>
            <p class="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
              <IconBookOpenOutline class="h-4 w-4" />
              Fresh notes
            </p>
            <h2
              id="latest-title"
              class="text-3xl font-extrabold tracking-tight text-[var(--text)]"
            >
              最近写下
            </h2>
          </div>
          <Link
            href="/posts/"
            class="group flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent-hover)]"
          >
            查看全部
            <IconArrowRightOutline class="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {latest.map((post, index) => (
            <PostCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      </section>

      <section class="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7">
          <div class="mb-5 flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <IconTagOutline class="h-5 w-5" />
            </div>
            <div>
              <h2 class="font-bold text-[var(--text)]">探索标签</h2>
              <p class="mt-0.5 text-xs text-[var(--subtle)]">
                从感兴趣的主题开始
              </p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2.5">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/posts/?tag=${encodeURIComponent(tag)}`}
                class="rounded-lg border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-2 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                # {tag}
              </Link>
            ))}
          </div>
        </div>

        <div class="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7">
          <div class="hero-glow absolute -right-16 -top-16 h-44 w-44" />
          <div class="relative">
            <IconCodeOutline class="mb-5 h-7 w-7 text-[var(--accent)]" />
            <h2 class="text-lg font-bold text-[var(--text)]">
              这个博客如何构建
            </h2>
            <p class="mt-3 text-sm leading-7 text-[var(--muted)]">
              以 Qwik 驱动交互，用 Markdown
              管理内容。代码与文章都公开、轻量、易于迁移。
            </p>
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              class="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-hover)]"
            >
              <IconGithubSolid class="h-4 w-4" />
              访问我的 GitHub
            </a>
          </div>
        </div>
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
