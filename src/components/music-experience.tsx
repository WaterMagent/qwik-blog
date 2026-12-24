import { component$, useContext, useSignal, useTask$ } from "@builder.io/qwik";
import { Alert, Button, Card, Input } from "flowbite-qwik";
import {
  IconArrowRightOutline,
  IconClockOutline,
  IconExternalLinkOutline,
  IconListMusicOutline,
  IconMusicOutline,
  IconPlaySolid,
  IconRefreshOutline,
  IconSearchOutline,
} from "~/components/icons";
import { MusicPlayerContextId } from "~/components/music-player";
import {
  MUSIC_PAGE_SIZE,
  formatPlayCount,
  formatTrackDuration,
  getTrackPageUrl,
  type MusicPlaylistData,
} from "~/lib/music";

export const MusicExperience = component$<{
  playlist: MusicPlaylistData;
}>(({ playlist }) => {
  const player = useContext(MusicPlayerContextId);
  const currentPage = useSignal(1);
  const query = useSignal("");

  useTask$(() => {
    player.playlist.value = playlist;
    if (!player.currentId.value && playlist.tracks[0]) {
      player.currentId.value = playlist.tracks[0].id;
    }
  });

  useTask$(({ track }) => {
    track(() => query.value);
    currentPage.value = 1;
  });

  const keyword = query.value.trim().toLocaleLowerCase("zh-CN");
  const filteredTracks = playlist.tracks.filter((track) => {
    if (!keyword) return true;
    return [track.name, track.artists, track.album]
      .join(" ")
      .toLocaleLowerCase("zh-CN")
      .includes(keyword);
  });
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTracks.length / MUSIC_PAGE_SIZE),
  );
  const page = Math.min(currentPage.value, totalPages);
  const start = (page - 1) * MUSIC_PAGE_SIZE;
  const lastPageNumber = Math.min(Math.max(page + 2, 5), totalPages);
  const firstPageNumber = Math.max(1, lastPageNumber - 4);
  const pageNumbers = Array.from(
    { length: lastPageNumber - firstPageNumber + 1 },
    (_, index) => firstPageNumber + index,
  );
  const pageTracks = filteredTracks.slice(start, start + MUSIC_PAGE_SIZE);
  const syncedAt = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(playlist.syncedAt));

  return (
    <div class="page-enter mx-auto max-w-6xl">
      {playlist.stale && (
        <Alert
          color="warning"
          icon={IconRefreshOutline}
          class="mb-6 rounded-2xl"
        >
          <span class="font-medium">正在使用缓存歌单</span>
          <span class="mt-1 block text-sm opacity-80">
            {playlist.syncError}
          </span>
        </Alert>
      )}

      <Card
        class="overflow-hidden rounded-[2rem] border-[var(--border)] bg-[var(--surface)] shadow-none"
        theme={{ content: "p-0" }}
      >
        <div class="relative overflow-hidden px-6 py-8 sm:px-9 sm:py-10">
          <div class="accent-grid absolute inset-0 opacity-25" />
          <div class="hero-glow absolute -right-20 -top-28 h-96 w-96" />
          <div class="relative flex flex-col gap-7 sm:flex-row sm:items-center">
            <div class="relative mx-auto flex-none sm:mx-0">
              <img
                src={playlist.cover || "/favicon.svg"}
                alt={`${playlist.name} 歌单封面`}
                referrerPolicy="no-referrer"
                onError$={(_, image) => {
                  image.src = "/favicon.svg";
                }}
                width="176"
                height="176"
                class="h-40 w-40 rounded-3xl border border-white/10 object-cover shadow-2xl shadow-black/30 sm:h-44 sm:w-44"
              />
              <span class="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-[var(--surface)] bg-[var(--accent)] text-[var(--accent-contrast)]">
                <IconListMusicOutline class="h-6 w-6" />
              </span>
            </div>
            <div class="min-w-0 flex-1 text-center sm:text-left">
              <p class="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[var(--accent)]">
                NetEase Cloud Music
              </p>
              <h1 class="text-balance text-4xl font-extrabold tracking-[-0.04em] text-[var(--text)] sm:text-5xl">
                {playlist.name}
              </h1>
              <p class="mt-3 text-sm text-[var(--muted)]">
                {playlist.creator} 的网易云歌单
              </p>
              <div class="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[var(--subtle)] sm:justify-start">
                <span class="flex items-center gap-1.5">
                  <IconMusicOutline class="h-4 w-4" />
                  {playlist.trackCount} 首歌曲
                </span>
                <span>{formatPlayCount(playlist.playCount)} 次播放</span>
                <span class="flex items-center gap-1.5">
                  <IconRefreshOutline class="h-4 w-4" />
                  每日自动更新
                </span>
              </div>
              <div class="mt-7 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <Button
                  type="button"
                  class="whitespace-nowrap"
                  color="purple"
                  pill
                  disabled={!playlist.tracks.length}
                  onClick$={() => {
                    const first = playlist.tracks[0];
                    if (first) player.playTrack(first.id);
                  }}
                >
                  <IconPlaySolid class="mr-2 h-4 w-4" />
                  播放全部
                </Button>
                <Button
                  tag="a"
                  class="whitespace-nowrap"
                  href={`https://music.163.com/#/playlist?id=${playlist.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  color="dark"
                  outline
                  pill
                >
                  网易云原歌单
                  <IconExternalLinkOutline class="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <section
        id="music-list"
        class="mt-9 scroll-mt-28"
        aria-labelledby="playlist-title"
      >
        <div class="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">
              Full playlist
            </p>
            <h2
              id="playlist-title"
              class="text-2xl font-extrabold text-[var(--text)]"
            >
              全部歌曲
            </h2>
            <p class="mt-2 text-xs text-[var(--subtle)]">
              每页 {MUSIC_PAGE_SIZE} 首 · 数据同步于 {syncedAt}
            </p>
          </div>
          <div class="w-full sm:w-72">
            <Input
              type="search"
              bind:value={query}
              placeholder="搜索歌曲、艺术家或专辑…"
              aria-label="搜索歌单"
              prefix={<IconSearchOutline class="h-4 w-4" />}
              class="w-full"
            />
          </div>
        </div>

        <div class="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div class="hidden grid-cols-[2.5rem_minmax(0,2fr)_minmax(7rem,1fr)_minmax(7rem,1fr)_4rem] gap-4 border-b border-[var(--border)] px-5 py-3 text-[11px] font-semibold tracking-wider text-[var(--subtle)] md:grid">
            <span>#</span>
            <span>歌曲</span>
            <span>艺术家</span>
            <span>专辑</span>
            <span class="flex items-center gap-1">
              <IconClockOutline class="h-3.5 w-3.5" />
              时长
            </span>
          </div>

          <div class="divide-y divide-[var(--border)]">
            {pageTracks.map((track, index) => {
              const active = player.currentId.value === track.id;
              const unavailable = track.name === "歌曲信息暂不可用";
              return (
                <div
                  key={track.id}
                  class={[
                    "flex items-center gap-1 px-3 transition-colors sm:px-4",
                    active
                      ? "bg-[var(--accent-soft)]"
                      : "hover:bg-[var(--surface-soft)]/65",
                  ]}
                >
                  <button
                    type="button"
                    disabled={unavailable}
                    onClick$={() => player.playTrack(track.id)}
                    aria-pressed={active}
                    aria-label={`${active && player.isPlaying.value ? "暂停" : "播放"} ${track.name}`}
                    class="grid min-w-0 flex-1 grid-cols-[2rem_minmax(0,1fr)_3.5rem] items-center gap-3 py-3 text-left disabled:cursor-not-allowed disabled:opacity-45 md:grid-cols-[2.5rem_minmax(0,2fr)_minmax(7rem,1fr)_minmax(7rem,1fr)_4rem] md:gap-4"
                  >
                    <span class="text-center font-mono text-xs text-[var(--subtle)]">
                      {active && player.isPlaying.value ? (
                        <IconMusicOutline class="mx-auto h-4 w-4 text-[var(--accent)]" />
                      ) : (
                        String(start + index + 1).padStart(2, "0")
                      )}
                    </span>
                    <span class="flex min-w-0 items-center gap-3">
                      <img
                        src={track.cover || playlist.cover}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError$={(_, image) => {
                          image.src = "/favicon.svg";
                        }}
                        width="44"
                        height="44"
                        loading="lazy"
                        class="h-11 w-11 flex-none rounded-lg object-cover"
                      />
                      <span class="min-w-0">
                        <span
                          class={[
                            "block truncate text-sm font-medium",
                            active
                              ? "text-[var(--accent-hover)]"
                              : "text-[var(--text)]",
                          ]}
                        >
                          {track.name}
                        </span>
                        <span class="mt-1 block truncate text-[11px] text-[var(--subtle)] md:hidden">
                          {track.artists}
                        </span>
                      </span>
                    </span>
                    <span class="hidden truncate text-xs text-[var(--muted)] md:block">
                      {track.artists}
                    </span>
                    <span class="hidden truncate text-xs text-[var(--subtle)] md:block">
                      {track.album}
                    </span>
                    <span class="text-right font-mono text-[11px] text-[var(--subtle)] md:text-left">
                      {formatTrackDuration(track.duration)}
                    </span>
                  </button>
                  <a
                    href={getTrackPageUrl(track.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rounded-lg p-2 text-[var(--subtle)] transition hover:bg-[var(--surface)] hover:text-[var(--accent-hover)]"
                    aria-label={`在网易云打开 ${track.name}`}
                    title="在网易云打开"
                  >
                    <IconExternalLinkOutline class="h-3.5 w-3.5" />
                  </a>
                </div>
              );
            })}
          </div>

          {!pageTracks.length && (
            <div class="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <IconSearchOutline class="mb-4 h-8 w-8 text-[var(--subtle)]" />
              <p class="font-semibold text-[var(--text)]">没有找到匹配的歌曲</p>
              <p class="mt-2 text-sm text-[var(--muted)]">
                试试其他歌名、艺术家或专辑。
              </p>
            </div>
          )}
        </div>

        <div class="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p class="text-xs text-[var(--subtle)]">
            第 {filteredTracks.length ? start + 1 : 0}–
            {Math.min(start + MUSIC_PAGE_SIZE, filteredTracks.length)} 首，共
            {filteredTracks.length} 首
          </p>
          {totalPages > 1 && (
            <nav
              class="music-pagination flex items-center gap-1"
              aria-label="歌曲分页"
            >
              <button
                type="button"
                disabled={page === 1}
                onClick$={() => {
                  currentPage.value = page - 1;
                  document.getElementById("music-list")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                class="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--muted)] transition enabled:hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                上一页
              </button>
              {pageNumbers.map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  aria-current={pageNumber === page ? "page" : undefined}
                  aria-label={`第 ${pageNumber} 页`}
                  onClick$={() => {
                    currentPage.value = pageNumber;
                    document.getElementById("music-list")?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }}
                  class={[
                    "h-9 min-w-9 rounded-lg border px-2 font-mono text-xs transition",
                    pageNumber === page
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-soft)]",
                  ]}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                disabled={page === totalPages}
                onClick$={() => {
                  currentPage.value = page + 1;
                  document.getElementById("music-list")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                class="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--muted)] transition enabled:hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                下一页
              </button>
            </nav>
          )}
        </div>
      </section>

      <div class="mt-8 flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs leading-6 text-[var(--subtle)]">
        <IconRefreshOutline class="mt-1 h-4 w-4 flex-none text-[var(--accent)]" />
        <p>
          歌曲信息由服务端每日自动拉取并缓存。音频通过本站代理传输，实际可播放范围取决于网易云音乐的版权与地区限制。
        </p>
      </div>

      <div class="mt-6 text-center">
        <a
          href={`https://music.163.com/#/playlist?id=${playlist.id}`}
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--subtle)] transition hover:text-[var(--accent-hover)]"
        >
          在网易云音乐中查看完整歌单
          <IconArrowRightOutline class="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
});
