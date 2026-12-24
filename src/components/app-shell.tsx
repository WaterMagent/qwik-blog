import { component$, Slot, useSignal } from "@builder.io/qwik";
import { Link, useLocation } from "@builder.io/qwik-city";
import { Avatar } from "flowbite-qwik";
import {
  IconArchiveOutline,
  IconBarsOutline,
  IconBookOpenOutline,
  IconCloseOutline,
  IconGithubSolid,
  IconHomeOutline,
  IconListMusicOutline,
  IconMessagesOutline,
} from "~/components/icons";
import { ThemeSwitcher } from "~/components/theme-switcher";
import { site } from "~/lib/site";

const navigation = [
  { ...site.nav[0], icon: IconHomeOutline },
  { ...site.nav[1], icon: IconBookOpenOutline },
  { ...site.nav[2], icon: IconArchiveOutline },
  { ...site.nav[3], icon: IconMessagesOutline },
  { ...site.nav[4], icon: IconListMusicOutline },
];

function pageName(pathname: string) {
  if (pathname.startsWith("/posts/") && pathname !== "/posts/")
    return "阅读文章";
  if (pathname.startsWith("/posts")) return "全部文章";
  if (pathname.startsWith("/archive")) return "归档";
  if (pathname.startsWith("/about")) return "关于我";
  if (pathname.startsWith("/guestbook")) return "留言";
  if (pathname.startsWith("/music")) return "音乐";
  return "数字花园";
}

export const AppShell = component$(() => {
  const location = useLocation();
  const menuOpen = useSignal(false);
  const pathname = location.url.pathname;

  return (
    <div class="min-h-screen">
      <a href="#main-content" class="skip-link">
        跳到主要内容
      </a>

      {menuOpen.value && (
        <button
          type="button"
          class="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick$={() => (menuOpen.value = false)}
          aria-label="关闭导航"
        />
      )}

      <aside
        class={[
          "fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[var(--border)] bg-[var(--surface)] px-5 py-6 transition-transform duration-300 lg:translate-x-0",
          menuOpen.value ? "translate-x-0" : "-translate-x-full",
        ]}
        aria-label="主导航"
      >
        <div class="flex items-center justify-between">
          <Link
            href="/about/"
            class="group flex items-center gap-3.5 rounded-xl"
            onClick$={() => (menuOpen.value = false)}
            aria-label="关于 Riemuli"
          >
            <div class="relative">
              <Avatar
                img={site.avatar}
                alt="Riemuli 的头像"
                size="md"
                rounded
                bordered
                status="online"
                class="transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div>
              <div class="text-lg font-extrabold tracking-tight text-[var(--text)]">
                Riemuli
              </div>
              <div class="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-[var(--subtle)]">
                Digital garden
              </div>
            </div>
          </Link>
          <button
            type="button"
            class="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-soft)] lg:hidden"
            onClick$={() => (menuOpen.value = false)}
            aria-label="关闭导航"
          >
            <IconCloseOutline class="h-5 w-5" />
          </button>
        </div>

        <div class="my-7 h-px bg-[var(--border)]" />
        <p class="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--subtle)]">
          Navigation
        </p>
        <nav class="space-y-1.5">
          {navigation.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick$={() => (menuOpen.value = false)}
                aria-current={active ? "page" : undefined}
                class={[
                  "group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all",
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-hover)]"
                    : "text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]",
                ]}
              >
                <item.icon
                  class={[
                    "h-5 w-5 transition-colors",
                    active
                      ? "text-[var(--accent)]"
                      : "text-[var(--subtle)] group-hover:text-[var(--text)]",
                  ]}
                />
                <span>{item.label}</span>
                {active && (
                  <span class="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div class="mt-auto pt-8">
          <div class="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-4">
            <div class="hero-glow absolute -right-8 -top-10 h-24 w-24" />
            <div class="relative">
              <div class="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                保持好奇，持续创造
              </div>
              <p class="text-xs leading-5 text-[var(--subtle)]">
                这里记录我的思考、实验与日常。
              </p>
              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                class="mt-3 flex items-center gap-2 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--accent-hover)]"
              >
                <IconGithubSolid class="h-4 w-4" />在 GitHub 上找到我
              </a>
            </div>
          </div>
          <p class="mt-5 text-center font-mono text-[10px] tracking-wider text-[var(--subtle)]">
            MADE WITH QWIK & CARE
          </p>
        </div>
      </aside>

      <div class="min-h-screen lg:pl-[248px]">
        <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--header)] px-5 backdrop-blur-xl sm:px-8 lg:h-20 lg:px-10">
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--muted)] lg:hidden"
              onClick$={() => (menuOpen.value = true)}
              aria-label="打开导航"
              aria-expanded={menuOpen.value}
            >
              <IconBarsOutline class="h-5 w-5" />
            </button>
            <div>
              <p class="text-xs text-[var(--subtle)] lg:mb-1">Riemuli's blog</p>
              <p class="hidden text-sm font-semibold text-[var(--text)] lg:block">
                {pageName(pathname)}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="hidden items-center gap-2 text-xs text-[var(--subtle)] sm:flex">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              欢迎来坐坐
            </span>
            <ThemeSwitcher />
          </div>
        </header>

        <main
          id="main-content"
          class="min-h-[calc(100vh-12rem)] px-5 py-8 sm:px-8 sm:py-10 lg:px-10"
        >
          <Slot />
        </main>

        <footer class="border-t border-[var(--border)] px-5 py-7 sm:px-8 lg:px-10">
          <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-[var(--subtle)] sm:flex-row">
            <p>© 2026 Riemuli. 用文字留住时间。</p>
            <p class="flex items-center gap-1.5">
              Built with
              <span class="font-semibold text-[var(--accent-hover)]">Qwik</span>
              <span>+</span>
              <span class="font-semibold text-[var(--accent-hover)]">
                Flowbite
              </span>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
});
