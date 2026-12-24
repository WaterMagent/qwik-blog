import { component$, Slot } from "@builder.io/qwik";
import { Badge, Heading } from "flowbite-qwik";

export const PageHeader = component$<{
  eyebrow: string;
  title: string;
  description: string;
}>(({ eyebrow, title, description }) => {
  return (
    <header class="mb-10 border-b border-[var(--border)] pb-9">
      <div class="mb-4 flex items-center gap-2">
        <span class="h-px w-6 bg-[var(--accent)]" />
        <Badge
          tag="span"
          size="xs"
          type="purple"
          content={eyebrow}
          class="mr-0 bg-transparent px-0 text-xs font-bold uppercase tracking-[0.24em] text-[var(--accent)] dark:bg-transparent dark:text-[var(--accent)]"
        />
      </div>
      <Heading
        tag="h1"
        class="text-balance text-4xl font-extrabold tracking-[-0.04em] text-[var(--text)] sm:text-5xl"
      >
        {title}
      </Heading>
      <p class="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
        {description}
      </p>
      <Slot />
    </header>
  );
});
