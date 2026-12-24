import {
  $,
  component$,
  useComputed$,
  useContext,
  useSignal,
  useTask$,
} from "@builder.io/qwik";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Heading,
  Input,
  Link as FlowbiteLink,
  Pagination,
  Table,
} from "flowbite-qwik";
import {
  IconArrowRightOutline,
  IconArrowUpRightFromSquareOutline,
  IconClockOutline,
  IconFileMusicOutline,
  IconListMusicOutline,
  IconPauseSolid,
  IconPlaySolid,
  IconRefreshOutline,
  IconSearchOutline,
} from "flowbite-qwik-icons";
import { MusicPlayerContextId } from "~/components/music-player";
import {
  MUSIC_PAGE_SIZE,
  formatPlayCount,
  formatTrackDuration,
  getTrackPageUrl,
  type MusicPlaylistData,
  type MusicTrack,
} from "~/lib/music";

const TrackRow = component$<{ track: MusicTrack; cover: string }>(
  ({ track, cover }) => {
    const player = useContext(MusicPlayerContextId);
    const active = useComputed$(() => player.currentId.value === track.id);
    const playing = useComputed$(() => player.isPlaying.value);
    const unavailable = track.name === "歌曲信息暂不可用";

    return (
      <Table.Row
        class={[
          "music-track-row transition-colors",
          active.value
            ? "bg-[var(--accent-soft)]"
            : "hover:bg-[var(--surface-soft)]/65",
        ]}
      >
        <Table.Cell class="px-3 py-3 text-center sm:px-4">
          <Button
            type="button"
            color={active.value ? "purple" : "alternative"}
            size="xs"
            square
            disabled={unavailable}
            onClick$={() => player.playTrack(track.id)}
            aria-pressed={active.value}
            aria-label={`${active.value && playing.value ? "暂停" : "播放"} ${track.name}`}
            class={["track-play", active.value ? "is-active" : ""]}
          >
            {active.value && playing.value ? (
              <IconPauseSolid class="h-3.5 w-3.5" />
            ) : (
              <IconPlaySolid class="h-3.5 w-3.5" />
            )}
          </Button>
        </Table.Cell>
        <Table.Cell class="px-3 py-3 sm:px-4">
          <div class="flex min-w-0 items-center gap-3">
            <Avatar
              img={
                <img
                  src={track.cover || cover}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError$={(_, image) => {
                    image.src = "/favicon.svg";
                  }}
                  width="44"
                  height="44"
                  loading="lazy"
                  class="music-track-cover h-11 w-11 flex-none rounded-lg object-cover"
                />
              }
              size="md"
              class="flex-none"
            />
            <div class="min-w-0">
              <p
                class={[
                  "truncate text-sm font-medium",
                  active.value
                    ? "text-[var(--accent-hover)]"
                    : "text-[var(--text)]",
                ]}
              >
                {track.name}
              </p>
              <p class="mt-1 block truncate text-[11px] text-[var(--subtle)] md:hidden">
                {track.artists}
              </p>
            </div>
          </div>
        </Table.Cell>
        <Table.Cell class="hidden px-3 py-3 text-xs text-[var(--muted)] md:table-cell sm:px-4">
          <span class="block truncate">{track.artists}</span>
        </Table.Cell>
        <Table.Cell class="hidden px-3 py-3 text-xs text-[var(--subtle)] md:table-cell sm:px-4">
          <span class="block truncate">{track.album}</span>
        </Table.Cell>
        <Table.Cell class="px-3 py-3 font-mono text-[11px] text-[var(--subtle)] sm:px-4">
          {formatTrackDuration(track.duration)}
        </Table.Cell>
        <Table.Cell class="px-3 py-3 text-right sm:px-4">
          <Button
            tag="a"
            href={getTrackPageUrl(track.id)}
            target="_blank"
            rel="noopener noreferrer"
            color="alternative"
            size="xs"
            square
            class="track-link"
            aria-label={`在网易云打开 ${track.name}`}
            title="在网易云打开"
          >
            <IconArrowUpRightFromSquareOutline class="h-3.5 w-3.5" />
          </Button>
        </Table.Cell>
      </Table.Row>
    );
  },
);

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

  const keyword = useComputed$(() =>
    query.value.trim().toLocaleLowerCase("zh-CN"),
  );
  const filteredTracks = useComputed$(() => {
    const needle = keyword.value;
    if (!needle) return playlist.tracks;
    return playlist.tracks.filter((track) =>
      [track.name, track.artists, track.album]
        .join(" ")
        .toLocaleLowerCase("zh-CN")
        .includes(needle),
    );
  });
  const totalPages = useComputed$(() =>
    Math.max(1, Math.ceil(filteredTracks.value.length / MUSIC_PAGE_SIZE)),
  );
  const page = useComputed$(() =>
    Math.min(currentPage.value, totalPages.value),
  );
  const start = useComputed$(() => (page.value - 1) * MUSIC_PAGE_SIZE);
  const pageTracks = useComputed$(() =>
    filteredTracks.value.slice(start.value, start.value + MUSIC_PAGE_SIZE),
  );

  useTask$(({ track }) => {
    const pages = track(() => totalPages.value);
    if (currentPage.value > pages) currentPage.value = pages;
  });

  const scrollToPage = $((nextPage: number) => {
    currentPage.value = nextPage;
    document.getElementById("music-list")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });

  const syncedAt = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(playlist.syncedAt));

  return (
    <div class="music-page page-enter mx-auto max-w-6xl">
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
        class="music-hero overflow-hidden rounded-[2rem] border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
        theme={{ content: "p-0" }}
      >
        <div class="relative overflow-hidden px-6 py-8 sm:px-9 sm:py-10">
          <div class="accent-grid absolute inset-0 opacity-25" />
          <div class="hero-glow absolute -right-20 -top-28 h-96 w-96" />
          <div class="relative flex flex-col gap-7 sm:flex-row sm:items-center">
            <div class="relative mx-auto flex-none sm:mx-0">
              <Avatar
                img={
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
                }
                size="xl"
                rounded
                class="justify-start"
              />
              <span class="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-[var(--surface)] bg-[var(--accent)] text-[var(--accent-contrast)]">
                <IconListMusicOutline class="h-6 w-6" />
              </span>
            </div>
            <div class="min-w-0 flex-1 text-center sm:text-left">
              <Badge
                tag="span"
                type="purple"
                size="xs"
                content="NetEase Cloud Music"
                class="mr-0 mb-3 bg-transparent px-0 text-[11px] font-bold uppercase tracking-[0.25em] text-[var(--accent)] dark:bg-transparent dark:text-[var(--accent)]"
              />
              <Heading
                tag="h1"
                class="text-balance text-4xl font-extrabold tracking-[-0.04em] text-[var(--text)] sm:text-5xl"
              >
                {playlist.name}
              </Heading>
              <p class="mt-3 text-sm text-[var(--muted)]">
                {playlist.creator} 的网易云歌单
              </p>
              <div class="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--subtle)] sm:justify-start">
                <Badge
                  tag="span"
                  type="default"
                  size="xs"
                  icon={IconFileMusicOutline}
                  content={`${playlist.trackCount} 首歌曲`}
                  class="mr-0 bg-[var(--surface-soft)] text-[var(--subtle)] dark:bg-[var(--surface-soft)] dark:text-[var(--subtle)]"
                />
                <Badge
                  tag="span"
                  type="default"
                  size="xs"
                  content={`${formatPlayCount(playlist.playCount)} 次播放`}
                  class="mr-0 bg-[var(--surface-soft)] text-[var(--subtle)] dark:bg-[var(--surface-soft)] dark:text-[var(--subtle)]"
                />
                <Badge
                  tag="span"
                  type="default"
                  size="xs"
                  icon={IconRefreshOutline}
                  content="每日自动更新"
                  class="mr-0 bg-[var(--surface-soft)] text-[var(--subtle)] dark:bg-[var(--surface-soft)] dark:text-[var(--subtle)]"
                />
              </div>
              <div class="mt-7 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <Button
                  type="button"
                  class="whitespace-nowrap"
                  color="purple"
                  pill
                  prefix={IconPlaySolid}
                  disabled={!playlist.tracks.length}
                  onClick$={() => {
                    const first = playlist.tracks[0];
                    if (first) player.playTrack(first.id);
                  }}
                >
                  播放全部
                </Button>
                <Button
                  tag="a"
                  class="whitespace-nowrap border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--text)] transition hover:bg-[var(--surface-soft)] hover:opacity-90 dark:border-[var(--border)] dark:bg-[var(--surface-soft)] dark:text-[var(--text)]"
                  href={`https://music.163.com/#/playlist?id=${playlist.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  color="alternative"
                  pill
                  suffix={IconArrowUpRightFromSquareOutline}
                >
                  网易云原歌单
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
            <Badge
              tag="span"
              type="purple"
              size="xs"
              content="Full playlist"
              class="mr-0 mb-2 bg-transparent px-0 text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)] dark:bg-transparent dark:text-[var(--accent)]"
            />
            <Heading
              id="playlist-title"
              tag="h2"
              class="text-2xl font-extrabold text-[var(--text)]"
            >
              全部歌曲
            </Heading>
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
              class="flow-input w-full"
            />
          </div>
        </div>

        {pageTracks.value.length ? (
          <div class="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <Table
              class="music-table"
              theme={{
                root: "text-sm text-[var(--muted)]",
                head: "border-b border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--subtle)]",
                row: "border-b border-[var(--border)] last:border-0",
                headCell: "px-3 py-3 text-left font-semibold sm:px-4",
                cell: "px-3 py-2.5 align-middle sm:px-4",
              }}
            >
              <Table.Head>
                <Table.Row>
                  <Table.HeadCell class="w-12 text-center">#</Table.HeadCell>
                  <Table.HeadCell>歌曲</Table.HeadCell>
                  <Table.HeadCell class="hidden md:table-cell">
                    艺术家
                  </Table.HeadCell>
                  <Table.HeadCell class="hidden md:table-cell">
                    专辑
                  </Table.HeadCell>
                  <Table.HeadCell>
                    <span class="flex items-center gap-1">
                      <IconClockOutline class="h-3.5 w-3.5" />
                      时长
                    </span>
                  </Table.HeadCell>
                  <Table.HeadCell class="w-12 text-right">
                    <span class="sr-only">网易云链接</span>
                  </Table.HeadCell>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {pageTracks.value.map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    cover={playlist.cover}
                  />
                ))}
              </Table.Body>
            </Table>
          </div>
        ) : (
          <Card
            class="rounded-2xl border-[var(--border)] bg-[var(--surface)] shadow-none dark:bg-[var(--surface)]"
            theme={{ content: "px-6 py-12" }}
          >
            <div class="flex min-h-40 flex-col items-center justify-center text-center">
              <IconSearchOutline class="mb-4 h-8 w-8 text-[var(--subtle)]" />
              <p class="font-semibold text-[var(--text)]">没有找到匹配的歌曲</p>
              <p class="mt-2 text-sm text-[var(--muted)]">
                试试其他歌名、艺术家或专辑。
              </p>
            </div>
          </Card>
        )}

        <div class="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p class="text-xs text-[var(--subtle)]">
            第 {filteredTracks.value.length ? start.value + 1 : 0}–
            {Math.min(
              start.value + MUSIC_PAGE_SIZE,
              filteredTracks.value.length,
            )}
            首，共{filteredTracks.value.length} 首
          </p>
          {totalPages.value > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages.value}
              onPageChange$={scrollToPage}
              previousLabel="上一页"
              nextLabel="下一页"
              class="music-pagination"
            />
          )}
        </div>
      </section>

      <Alert
        color="info"
        icon={IconRefreshOutline}
        class="music-note mt-8 rounded-2xl"
      >
        歌曲信息由服务端每日自动拉取并缓存。音频通过本站代理传输，实际可播放范围取决于网易云音乐的版权与地区限制。
      </Alert>

      <div class="mt-6 text-center">
        <FlowbiteLink
          href={`https://music.163.com/#/playlist?id=${playlist.id}`}
          target="_blank"
          rel="noopener noreferrer"
          iconRight={IconArrowRightOutline}
          class="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--subtle)] hover:text-[var(--accent-hover)] hover:no-underline"
        >
          在网易云音乐中查看完整歌单
        </FlowbiteLink>
      </div>
    </div>
  );
});
