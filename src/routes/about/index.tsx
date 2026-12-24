import { component$ } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { Avatar, Badge, Button, Card, Heading } from "flowbite-qwik";
import { IconGithubSolid, IconMapPinOutline } from "flowbite-qwik-icons";
import { renderMarkdown } from "~/lib/markdown";
import { site } from "~/lib/site";
import aboutMarkdown from "../../../content/about.md?raw";

export const useAbout = routeLoader$(async () => {
  const { html } = await renderMarkdown(aboutMarkdown);
  return html;
});

export default component$(() => {
  const html = useAbout();

  return (
    <div class="page-enter mx-auto max-w-4xl">
      <Card
        class="relative mb-8 overflow-hidden rounded-[2rem] border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
        theme={{ content: "gap-0 p-7 sm:p-10" }}
      >
        <div class="accent-grid pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-30" />
        <div class="hero-glow pointer-events-none absolute -right-20 -top-24 h-80 w-80" />
        <div class="relative flex flex-col gap-7 sm:flex-row sm:items-center">
          <div class="relative flex-none">
            <div class="absolute -inset-2 rounded-full border border-dashed border-[var(--accent)] opacity-40" />
            <Avatar
              img={
                <img
                  src={site.avatar}
                  alt="Riemuli 的 GitHub 头像"
                  width="128"
                  height="128"
                  class="relative h-28 w-28 rounded-full border-4 border-[var(--surface)] object-cover shadow-xl sm:h-32 sm:w-32"
                />
              }
              size="xl"
              rounded
              bordered
              color="purple"
              class="justify-start"
            />
            <span class="absolute bottom-2 right-2 h-5 w-5 rounded-full border-4 border-[var(--surface)] bg-emerald-400" />
          </div>
          <div>
            <Badge
              tag="span"
              type="purple"
              size="xs"
              content="About me"
              class="mr-0 mb-2 bg-transparent px-0 text-xs font-bold uppercase tracking-[0.25em] text-[var(--accent)] dark:bg-transparent dark:text-[var(--accent)]"
            />
            <Heading
              tag="h1"
              class="text-4xl font-extrabold tracking-[-0.04em] text-[var(--text)] sm:text-5xl"
            >
              Riemuli
            </Heading>
            <p class="mt-3 text-base leading-7 text-[var(--muted)]">
              开发者、终身学习者，也是这座数字花园的园丁。
            </p>
            <div class="mt-5 flex flex-wrap items-center gap-3">
              <span class="flex items-center gap-1.5 text-xs text-[var(--subtle)]">
                <IconMapPinOutline class="h-4 w-4" />
                Internet, Earth
              </span>
              <Button
                tag="a"
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                color="purple"
                size="sm"
                prefix={IconGithubSolid}
                class="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent)] hover:opacity-90 dark:bg-[var(--accent)]"
              >
                GitHub
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card
        class="rounded-[2rem] border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
        theme={{ content: "gap-0 px-6 py-8 sm:px-10 sm:py-12" }}
      >
        <div
          class="prose-blog mx-auto max-w-3xl"
          dangerouslySetInnerHTML={html.value}
        />
      </Card>
    </div>
  );
});

export const head: DocumentHead = {
  title: "关于我 · Riemuli",
  meta: [
    {
      name: "description",
      content: "认识 Riemuli：开发者、终身学习者，以及这座数字花园的园丁。",
    },
  ],
};
