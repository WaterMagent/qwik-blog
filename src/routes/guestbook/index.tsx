import { component$ } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";
import { CommentsSection } from "~/components/comments-section";
import { PageHeader } from "~/components/page-header";

export default component$(() => {
  return (
    <div class="page-enter mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Guestbook"
        title="留言板"
        description="路过时可以留下问候、想法或只是简单的一句你好，使用 GitHub 登录后即可留言和回复。"
      />
      <CommentsSection targetType="guestbook" targetId="guestbook" />
    </div>
  );
});

export const head: DocumentHead = {
  title: "留言 · Riemuli",
  meta: [
    {
      name: "description",
      content: "Riemuli 的留言板，使用 GitHub 登录后可以留下留言与回复。",
    },
  ],
};
