import { component$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import type { Component } from "@builder.io/qwik";
import type { IconProps } from "~/components/icons";
import { IconArrowLeftOutline } from "~/components/icons";

export const ComingSoon = component$<{
  title: string;
  eyebrow: string;
  description: string;
  icon: Component<IconProps>;
}>(({ title, eyebrow, description, icon: Icon }) => {
  return (
    <div class="page-enter mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center">
      <section class="relative w-full overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center sm:px-12 sm:py-20">
        <div class="accent-grid absolute inset-0 opacity-30" />
        <div class="hero-glow absolute left-1/2 top-12 h-64 w-64 -translate-x-1/2" />
        <div class="relative">
          <div class="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-lg shadow-black/5">
            <Icon class="h-9 w-9" />
          </div>
          <p class="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-[var(--accent)]">
            {eyebrow}
          </p>
          <h1 class="text-4xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl">
            {title}
          </h1>
          <p class="mx-auto mt-5 max-w-md text-base leading-8 text-[var(--muted)]">
            {description}
          </p>
          <div class="mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2 text-xs text-[var(--subtle)]">
            <span class="h-2 w-2 rounded-full bg-amber-400" />
            此页面尚未开放
          </div>
          <div class="mt-9">
            <Link
              href="/"
              class="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
            >
              <IconArrowLeftOutline class="h-4 w-4" />
              返回主页
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
});
