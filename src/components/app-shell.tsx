import { component$, Slot, useSignal, type QRL } from "@builder.io/qwik";
import { Link, useLocation } from "@builder.io/qwik-city";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Drawer,
  Footer,
  Heading,
  Link as FlowbiteLink,
  Navbar,
  Sidebar,
} from "flowbite-qwik";
import {
  IconArchiveOutline,
  IconBarsOutline,
  IconBookOpenOutline,
  IconGithubSolid,
  IconHomeOutline,
  IconListMusicOutline,
  IconMessagesOutline,
} from "flowbite-qwik-icons";
import { ThemeSwitcher } from "~/components/theme-switcher";
import { site } from "~/lib/site";

const navigation = [
  { ...site.nav[0], icon: IconHomeOutline },
  { ...site.nav[1], icon: IconBookOpenOutline },
  { ...site.nav[2], icon: IconArchiveOutline },
  { ...site.nav[3], icon: IconMessagesOutline },
  { ...site.nav[4], icon: IconListMusicOutline },
];

const sidebarTheme = {
  nav: "flex h-full flex-col overflow-y-auto bg-transparent px-0 py-0 dark:bg-transparent",
  item: {
    main: "rounded-xl px-3.5 py-3 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)] dark:text-[var(--muted)] dark:hover:bg-[var(--surface-soft)] dark:hover:text-[var(--text)]",
    active:
      "bg-[var(--accent-soft)] text-[var(--accent-hover)] dark:bg-[var(--accent-soft)] dark:text-[var(--accent-hover)]",
  },
};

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

const SidebarContent = component$<{ onNavigate$?: QRL<() => void> }>(
  ({ onNavigate$ }) => {
    const location = useLocation();
    const pathname = location.url.pathname;

    return (
      <div class="flex h-full flex-col">
        <FlowbiteLink
          href="/about/"
          tag={Link as any}
          class="group flex items-center gap-3.5 rounded-xl text-[var(--text)] hover:no-underline"
          onClick$={() => onNavigate$?.()}
          aria-label="关于 Riemuli"
        >
          <Avatar
            img={site.avatar}
            alt="Riemuli 的头像"
            size="md"
            rounded
            bordered
            color="purple"
            status="online"
            statusPosition="bottom-right"
            class="transition-transform duration-300 group-hover:scale-105"
          />
          <div>
            <Heading
              tag="h2"
              class="text-lg font-extrabold tracking-tight text-[var(--text)]"
            >
              Riemuli
            </Heading>
            <p class="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-[var(--subtle)]">
              Digital garden
            </p>
          </div>
        </FlowbiteLink>

        <div class="my-7 h-px bg-[var(--border)]" />

        <Sidebar.ItemGroup title="Navigation" class="space-y-1.5">
          {navigation.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Sidebar.Item
                key={item.href}
                href={item.href}
                tag={Link as any}
                icon={item.icon}
                isActive={active}
                onClick$={() => onNavigate$?.()}
                aria-current={active ? "page" : undefined}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    q:slot="suffix"
                    class="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                  />
                )}
              </Sidebar.Item>
            );
          })}
        </Sidebar.ItemGroup>

        <div class="mt-auto pt-8">
          <Card
            class="rounded-2xl border-[var(--border)] bg-[var(--surface-soft)] shadow-none dark:border-[var(--border)] dark:bg-[var(--surface-soft)]"
            theme={{ content: "gap-0 p-4" }}
          >
            <div class="relative overflow-hidden">
              <div class="hero-glow absolute -right-8 -top-10 h-24 w-24" />
              <div class="relative">
                <div class="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                  <Badge
                    type="green"
                    size="xs"
                    content="在线"
                    class="mr-0 px-1.5 py-0"
                  />
                  保持好奇，持续创造
                </div>
                <p class="text-xs leading-5 text-[var(--subtle)]">
                  这里记录我的思考、实验与日常。
                </p>
                <FlowbiteLink
                  href={site.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  iconLeft={IconGithubSolid}
                  class="mt-3 flex items-center gap-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--accent-hover)] hover:no-underline"
                >
                  在 GitHub 上找到我
                </FlowbiteLink>
              </div>
            </div>
          </Card>
          <p class="mt-5 text-center font-mono text-[10px] tracking-wider text-[var(--subtle)]">
            MADE WITH QWIK & CARE
          </p>
        </div>
      </div>
    );
  },
);

export const AppShell = component$(() => {
  const location = useLocation();
  const drawerOpen = useSignal(false);
  const pathname = location.url.pathname;

  return (
    <div class="min-h-screen">
      <FlowbiteLink href="#main-content" class="skip-link hover:no-underline">
        跳到主要内容
      </FlowbiteLink>

      <Sidebar
        class="flow-sidebar hidden w-[248px] max-w-none border-r border-[var(--border)] bg-[var(--surface)] px-5 py-6 dark:bg-[var(--surface)] lg:flex lg:flex-col"
        theme={sidebarTheme}
      >
        <SidebarContent />
      </Sidebar>

      <Drawer
        bind:open={drawerOpen}
        title="导航"
        position="left"
        class="bg-[var(--surface)] p-5 dark:bg-[var(--surface)]"
        theme={{
          header: "text-[var(--text)] dark:text-[var(--text)]",
          leftRightWidth: "w-[280px]",
        }}
      >
        <Sidebar
          class="flow-sidebar static h-auto w-full max-w-none border-0 bg-transparent dark:bg-transparent"
          theme={sidebarTheme}
        >
          <SidebarContent
            onNavigate$={() => {
              drawerOpen.value = false;
            }}
          />
        </Sidebar>
      </Drawer>

      <div class="min-h-screen lg:pl-[248px]">
        <Navbar
          fluid
          class="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--header)] backdrop-blur-xl dark:bg-[var(--header)]"
          theme={{
            nav: {
              wrapper:
                "flex h-16 max-w-none items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-10",
            },
          }}
        >
          <div class="flex w-full items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <Button
                type="button"
                color="alternative"
                square
                size="md"
                class="border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--muted)] hover:bg-[var(--surface-soft)] lg:hidden"
                onClick$={() => (drawerOpen.value = true)}
                aria-label="打开导航"
                aria-expanded={drawerOpen.value}
              >
                <IconBarsOutline class="h-5 w-5" />
              </Button>
              <div>
                <p class="text-xs text-[var(--subtle)] lg:mb-1">
                  Riemuli's blog
                </p>
                <Heading
                  tag="h1"
                  class="hidden text-sm font-semibold text-[var(--text)] lg:block"
                >
                  {pageName(pathname)}
                </Heading>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <span class="hidden items-center gap-2 text-xs text-[var(--subtle)] sm:flex">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                欢迎来坐坐
              </span>
              <ThemeSwitcher />
            </div>
          </div>
        </Navbar>

        <main
          id="main-content"
          class="min-h-[calc(100vh-12rem)] px-5 py-8 sm:px-8 sm:py-10 lg:px-10"
        >
          <Slot />
        </main>

        <Footer class="border-t border-[var(--border)] bg-transparent px-5 py-7 shadow-none dark:bg-transparent sm:px-8 lg:px-10">
          <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-[var(--subtle)] sm:flex-row">
            <Footer.Copyright
              by="Riemuli. 用文字留住时间。"
              year={2026}
              class="text-xs text-[var(--subtle)] dark:text-[var(--subtle)]"
            />
            <p class="flex items-center gap-1.5">
              Built with
              <FlowbiteLink
                href="https://qwik.dev/"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-[var(--accent-hover)] hover:no-underline"
              >
                Qwik
              </FlowbiteLink>
              <span>+</span>
              <FlowbiteLink
                href="https://flowbite-qwik.com/"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-[var(--accent-hover)] hover:no-underline"
              >
                Flowbite
              </FlowbiteLink>
            </p>
          </div>
        </Footer>
      </div>
    </div>
  );
});
