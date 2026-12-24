import { $, component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import { useLocation } from "@builder.io/qwik-city";
import {
  IconGithubSolid,
  IconMessagesOutline,
  IconRefreshOutline,
} from "~/components/icons";
import {
  flattenCommentTree,
  MAX_COMMENT_LENGTH,
  type CommentNode,
  type CommentTargetType,
  type GitHubUser,
} from "~/lib/comments";

interface CommentsSectionProps {
  targetType: CommentTargetType;
  targetId: string;
}

interface CommentsResponse {
  comments?: CommentNode[];
  error?: string;
}

interface MeResponse {
  user: GitHubUser | null;
}

function formatCommentTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function depthClass(depth: number) {
  if (depth <= 0) return "";
  if (depth === 1) return "ml-4 sm:ml-8";
  if (depth === 2) return "ml-8 sm:ml-16";
  if (depth === 3) return "ml-12 sm:ml-24";
  return "ml-14 sm:ml-32";
}

export const CommentsSection = component$<CommentsSectionProps>(
  ({ targetType, targetId }) => {
    const location = useLocation();
    const comments = useSignal<CommentNode[]>([]);
    const loading = useSignal(true);
    const loadError = useSignal("");
    const user = useSignal<GitHubUser | null>(null);
    const submitting = useSignal(false);
    const formError = useSignal("");
    const newBody = useSignal("");
    const replyToId = useSignal<string | null>(null);
    const replyBody = useSignal("");

    const isGuestbook = targetType === "guestbook";
    const targetQuery = `targetType=${encodeURIComponent(targetType)}&targetId=${encodeURIComponent(targetId)}`;
    const loginHref = `/api/auth/github/login/?redirect=${encodeURIComponent(location.url.pathname + location.url.search)}`;

    // eslint-disable-next-line qwik/no-use-visible-task -- 主人，留言列表和 GitHub 登录状态需要在浏览器端异步获取喵。
    useVisibleTask$(async ({ cleanup }) => {
      const controller = new AbortController();
      loading.value = true;
      loadError.value = "";
      try {
        const [commentsResponse, meResponse] = await Promise.all([
          fetch(`/api/comments/?${targetQuery}`, {
            signal: controller.signal,
            cache: "no-store",
          }),
          fetch("/api/auth/me/", {
            signal: controller.signal,
            cache: "no-store",
          }).catch(() => null),
        ]);

        const data = (await commentsResponse
          .json()
          .catch(() => null)) as CommentsResponse | null;
        if (!commentsResponse.ok || !data?.comments) {
          throw new Error(data?.error || "留言加载失败，请稍后再试");
        }
        if (!controller.signal.aborted) comments.value = data.comments;

        if (meResponse?.ok) {
          const me = (await meResponse
            .json()
            .catch(() => null)) as MeResponse | null;
          if (!controller.signal.aborted) user.value = me?.user ?? null;
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          loadError.value =
            error instanceof Error ? error.message : "留言加载失败，请稍后再试";
        }
      } finally {
        if (!controller.signal.aborted) loading.value = false;
      }
      cleanup(() => controller.abort());
    });

    const reloadComments = $(async () => {
      loading.value = true;
      loadError.value = "";
      try {
        const response = await fetch(`/api/comments/?${targetQuery}`, {
          cache: "no-store",
        });
        const data = (await response
          .json()
          .catch(() => null)) as CommentsResponse | null;
        if (!response.ok || !data?.comments) {
          throw new Error(data?.error || "留言加载失败，请稍后再试");
        }
        comments.value = data.comments;
      } catch (error) {
        loadError.value =
          error instanceof Error ? error.message : "留言加载失败，请稍后再试";
      } finally {
        loading.value = false;
      }
    });

    const submitComment = $(async (parentId: string | null) => {
      if (!user.value) {
        formError.value = "请先使用 GitHub 登录";
        return;
      }
      const body = (parentId ? replyBody.value : newBody.value).trim();
      if (!body) {
        formError.value = "写点什么再发送吧";
        return;
      }
      if (body.length > MAX_COMMENT_LENGTH) {
        formError.value = `最多可以输入 ${MAX_COMMENT_LENGTH} 个字`;
        return;
      }
      submitting.value = true;
      formError.value = "";
      try {
        const response = await fetch("/api/comments/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetType, targetId, parentId, body }),
        });
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        if (!response.ok) {
          if (response.status === 401) user.value = null;
          throw new Error(data?.error || "发布失败，请稍后再试");
        }
        if (parentId) {
          replyBody.value = "";
          replyToId.value = null;
        } else {
          newBody.value = "";
        }
        await reloadComments();
      } catch (error) {
        formError.value =
          error instanceof Error ? error.message : "发布失败，请稍后再试";
      } finally {
        submitting.value = false;
      }
    });

    const logout = $(async () => {
      try {
        await fetch("/api/auth/logout/", { method: "POST" });
      } finally {
        user.value = null;
        replyToId.value = null;
        formError.value = "";
      }
    });

    const flatComments = flattenCommentTree(comments.value);
    const heading = isGuestbook ? "全部留言" : "评论";
    const eyebrow = isGuestbook ? "Guestbook" : "Discussion";

    return (
      <section
        class={isGuestbook ? "" : "mt-14 border-t border-[var(--border)] pt-10"}
        aria-labelledby="comments-title"
      >
        <div class="mb-6 flex items-end justify-between gap-4">
          <div>
            <p class="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              {eyebrow}
            </p>
            <h2
              id="comments-title"
              class="text-2xl font-bold text-[var(--text)]"
            >
              {heading}
            </h2>
          </div>
          <span class="text-xs text-[var(--subtle)]">
            {flatComments.length} 条{isGuestbook ? "留言" : "评论"}
          </span>
        </div>

        <div class="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          {user.value ? (
            <div>
              <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div class="flex min-w-0 items-center gap-3">
                  <a
                    href={user.value.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="flex-none"
                    aria-label={`${user.value.login} 的 GitHub 主页`}
                  >
                    <img
                      src={user.value.avatarUrl}
                      alt={`${user.value.login} 的头像`}
                      width="36"
                      height="36"
                      referrerPolicy="no-referrer"
                      class="h-9 w-9 rounded-full border border-[var(--border)] object-cover"
                    />
                  </a>
                  <div class="min-w-0">
                    <a
                      href={user.value.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="block truncate text-sm font-semibold text-[var(--text)] hover:text-[var(--accent-hover)]"
                    >
                      @{user.value.login}
                    </a>
                    <p class="text-[11px] text-[var(--subtle)]">
                      已通过 GitHub 登录
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick$={() => logout()}
                  class="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                >
                  退出登录
                </button>
              </div>
              <textarea
                rows={3}
                value={newBody.value}
                onInput$={(_, element) => {
                  newBody.value = element.value;
                }}
                placeholder={
                  isGuestbook ? "写下想留下的留言…" : "写下你的评论或想法…"
                }
                class="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-sm leading-6 text-[var(--text)] outline-none placeholder:text-[var(--subtle)] focus:border-[var(--accent)]"
              />
              <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span class="font-mono text-[11px] text-[var(--subtle)]">
                  {newBody.value.length}/{MAX_COMMENT_LENGTH}
                </span>
                <button
                  type="button"
                  disabled={submitting.value}
                  onClick$={() => submitComment(null)}
                  class="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting.value
                    ? "发送中…"
                    : isGuestbook
                      ? "发布留言"
                      : "发表评论"}
                </button>
              </div>
            </div>
          ) : (
            <div class="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex items-start gap-3">
                <span class="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <IconGithubSolid class="h-5 w-5" />
                </span>
                <div>
                  <p class="text-sm font-semibold text-[var(--text)]">
                    使用 GitHub 账号登录
                  </p>
                  <p class="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {isGuestbook
                      ? "登录后即可留下留言，留言会展示你的 GitHub 用户名与头像。"
                      : "登录后即可发表评论和回复，评论会展示你的 GitHub 用户名与头像。"}
                  </p>
                </div>
              </div>
              <a
                href={loginHref}
                class="inline-flex flex-none items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
              >
                <IconGithubSolid class="h-4 w-4" />
                GitHub 登录
              </a>
            </div>
          )}
          {formError.value && (
            <p class="mt-3 text-xs leading-5 text-rose-400" role="alert">
              {formError.value}
            </p>
          )}
        </div>

        {loading.value ? (
          <p class="py-8 text-center text-sm text-[var(--subtle)]">
            正在加载{isGuestbook ? "留言" : "评论"}…
          </p>
        ) : loadError.value ? (
          <div class="flex flex-col items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center">
            <p class="text-sm text-[var(--muted)]">{loadError.value}</p>
            <button
              type="button"
              onClick$={() => reloadComments()}
              class="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2 text-xs text-[var(--text)] transition hover:border-[var(--border-strong)]"
            >
              <IconRefreshOutline class="h-3.5 w-3.5" />
              重新加载
            </button>
          </div>
        ) : flatComments.length === 0 ? (
          <div class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--border)] px-6 py-12 text-center">
            <IconMessagesOutline class="h-8 w-8 text-[var(--subtle)]" />
            <p class="text-sm text-[var(--subtle)]">
              还没有{isGuestbook ? "留言" : "评论"}，来写下第一条吧。
            </p>
          </div>
        ) : (
          <div class="space-y-4">
            {flatComments.map(({ comment, depth }) => (
              <div key={comment.id} class={["min-w-0", depthClass(depth)]}>
                <article
                  class={[
                    "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5",
                    depth > 0
                      ? "border-l-2 border-l-[var(--border-strong)]"
                      : "",
                  ]}
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex min-w-0 items-center gap-3">
                      <a
                        href={comment.author.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="flex-none"
                        aria-label={`${comment.author.login} 的 GitHub 主页`}
                      >
                        <img
                          src={comment.author.avatarUrl}
                          alt={`${comment.author.login} 的头像`}
                          width="40"
                          height="40"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          class="h-10 w-10 rounded-full border border-[var(--border)] object-cover"
                        />
                      </a>
                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <a
                            href={comment.author.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="truncate text-sm font-semibold text-[var(--text)] hover:text-[var(--accent-hover)]"
                          >
                            @{comment.author.login}
                          </a>
                          <time
                            dateTime={comment.createdAt}
                            class="text-[11px] text-[var(--subtle)]"
                          >
                            {formatCommentTime(comment.createdAt)}
                          </time>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick$={() => {
                        replyToId.value =
                          replyToId.value === comment.id ? null : comment.id;
                        replyBody.value = "";
                        formError.value = "";
                      }}
                      class="flex-none rounded-lg px-2.5 py-1 text-xs text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--accent-hover)]"
                    >
                      {replyToId.value === comment.id ? "取消回复" : "回复"}
                    </button>
                  </div>
                  <p class="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-[var(--text)]">
                    {comment.body}
                  </p>

                  {replyToId.value === comment.id && (
                    <div class="mt-4 border-t border-[var(--border)] pt-4">
                      {user.value ? (
                        <div>
                          <p class="mb-2 text-xs text-[var(--subtle)]">
                            回复 @{comment.author.login}
                          </p>
                          <textarea
                            rows={2}
                            value={replyBody.value}
                            onInput$={(_, element) => {
                              replyBody.value = element.value;
                            }}
                            placeholder={`回复 @${comment.author.login}…`}
                            class="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-sm leading-6 text-[var(--text)] outline-none placeholder:text-[var(--subtle)] focus:border-[var(--accent)]"
                          />
                          <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <span class="font-mono text-[11px] text-[var(--subtle)]">
                              {replyBody.value.length}/{MAX_COMMENT_LENGTH}
                            </span>
                            <button
                              type="button"
                              disabled={submitting.value}
                              onClick$={() => submitComment(comment.id)}
                              class="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {submitting.value ? "发送中…" : "发送回复"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p class="text-xs leading-6 text-[var(--muted)]">
                          请先{" "}
                          <a
                            href={loginHref}
                            class="font-semibold text-[var(--accent-hover)]"
                          >
                            使用 GitHub 登录
                          </a>{" "}
                          后再回复这条留言。
                        </p>
                      )}
                    </div>
                  )}
                </article>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  },
);
