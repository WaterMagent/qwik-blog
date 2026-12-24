import {
  $,
  component$,
  createContextId,
  Slot,
  useComputed$,
  useContext,
  useContextProvider,
  useSignal,
  useTask$,
  useVisibleTask$,
  type QRL,
  type Signal,
} from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Heading,
  Link as FlowbiteLink,
  Range,
  Spinner,
} from "flowbite-qwik";
import {
  IconArrowUpRightFromSquareOutline,
  IconChevronLeftSolid,
  IconChevronRightSolid,
  IconCloseOutline,
  IconListMusicOutline,
  IconPauseSolid,
  IconPlaySolid,
  IconRefreshOutline,
  IconVolumeUpOutline,
} from "flowbite-qwik-icons";
import {
  formatAudioTime,
  getTrackPageUrl,
  getTrackStreamUrl,
  type MusicPlaylistData,
} from "~/lib/music";
import type { LyricFormat, SongLyrics } from "~/lib/lyrics";

export interface MusicPlayerContext {
  playlist: Signal<MusicPlaylistData | undefined>;
  currentId: Signal<number>;
  isPlaying: Signal<boolean>;
  isBuffering: Signal<boolean>;
  currentTime: Signal<number>;
  duration: Signal<number>;
  volume: Signal<number>;
  playError: Signal<string>;
  expanded: Signal<boolean>;
  audioRef: Signal<HTMLAudioElement | undefined>;
  playTrack: QRL<(id: number) => void>;
  togglePlay: QRL<() => void>;
  changeTrack: QRL<(offset: number) => void>;
}

export const MusicPlayerContextId = createContextId<MusicPlayerContext>(
  "riemuli-music-player",
);

const iconButtonClass =
  "rounded-lg border border-[var(--border)] bg-transparent text-[var(--subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)] dark:border-[var(--border)] dark:bg-transparent dark:text-[var(--subtle)] dark:hover:bg-[var(--surface-soft)] dark:hover:text-[var(--text)]";

export const MusicPlayerProvider = component$(() => {
  const playlist = useSignal<MusicPlaylistData>();
  const currentId = useSignal(0);
  const isPlaying = useSignal(false);
  const isBuffering = useSignal(false);
  const currentTime = useSignal(0);
  const duration = useSignal(0);
  const volume = useSignal(0.75);
  const playError = useSignal("");
  const expanded = useSignal(false);
  const audioRef = useSignal<HTMLAudioElement>();

  const currentTrack = useComputed$(
    () =>
      playlist.value?.tracks.find((track) => track.id === currentId.value) ??
      playlist.value?.tracks[0],
  );

  const togglePlay = $(() => {
    const audio = audioRef.value;
    if (!currentTrack.value) return;
    playError.value = "";
    if (!audio) {
      isPlaying.value = true;
      return;
    }
    if (audio.paused) {
      isPlaying.value = true;
      void audio.play().catch(() => {
        isPlaying.value = false;
        playError.value = "浏览器暂时无法播放这首歌曲，请检查网络或版权限制。";
      });
    } else {
      isPlaying.value = false;
      audio.pause();
    }
  });

  const playTrack = $((id: number) => {
    expanded.value = true;
    if (currentId.value === id) {
      if (audioRef.value) {
        void togglePlay();
      } else {
        isPlaying.value = true;
        isBuffering.value = true;
      }
      return;
    }
    currentId.value = id;
    currentTime.value = 0;
    duration.value = 0;
    playError.value = "";
    isBuffering.value = true;
    isPlaying.value = true;
  });

  const changeTrack = $((offset: number) => {
    const tracks = playlist.value?.tracks;
    if (!tracks?.length) return;
    const index = tracks.findIndex((track) => track.id === currentId.value);
    const nextIndex = (index + offset + tracks.length) % tracks.length;
    playTrack(tracks[nextIndex].id);
  });

  useContextProvider(MusicPlayerContextId, {
    playlist,
    currentId,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    playError,
    expanded,
    audioRef,
    playTrack,
    togglePlay,
    changeTrack,
  });

  // eslint-disable-next-line qwik/no-use-visible-task -- 主人，全站播放器需要在浏览器端取得共享歌单，并在导航间保留同一实例喵。
  useVisibleTask$(async ({ cleanup }) => {
    if (playlist.value) return;
    const controller = new AbortController();
    try {
      const response = await fetch("/api/music/playlist/", {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("歌单加载失败");
      const data = (await response.json()) as MusicPlaylistData;
      playlist.value = data;
      if (!currentId.value && data.tracks[0]) {
        currentId.value = data.tracks[0].id;
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        playError.value =
          error instanceof Error ? error.message : "歌单暂时无法加载";
      }
    }
    cleanup(() => controller.abort());
  });

  const track = currentTrack.value;

  return (
    <>
      <Slot />
      <FloatingMusicPlayer />
      {track && (
        <audio
          ref={audioRef}
          src={getTrackStreamUrl(track.id)}
          preload="metadata"
          onLoadedMetadata$={(_, audio) => {
            duration.value = Number.isFinite(audio.duration)
              ? audio.duration
              : track.duration / 1000;
            audio.volume = volume.value;
          }}
          onTimeUpdate$={(_, audio) => {
            currentTime.value = audio.currentTime;
          }}
          onCanPlay$={(_, audio) => {
            isBuffering.value = false;
            if (isPlaying.value && audio.paused) {
              void audio.play().catch(() => {
                isPlaying.value = false;
                playError.value =
                  "这首歌曲暂时无法播放，可能存在版权或地区限制。";
              });
            }
          }}
          onPlay$={() => {
            isPlaying.value = true;
          }}
          onPlaying$={() => {
            isBuffering.value = false;
          }}
          onWaiting$={() => {
            isBuffering.value = true;
          }}
          onEnded$={() => {
            isPlaying.value = false;
            changeTrack(1);
          }}
          onError$={() => {
            isPlaying.value = false;
            isBuffering.value = false;
            playError.value = "这首歌曲暂时无法播放，可能存在版权或地区限制。";
          }}
        />
      )}
    </>
  );
});

const FloatingMusicPlayer = component$(() => {
  const player = useContext(MusicPlayerContextId);
  const activeTab = useSignal<"player" | "lyrics">("player");
  const lyrics = useSignal<SongLyrics>();
  const lyricStatus = useSignal<"idle" | "loading" | "ready" | "error">("idle");
  const lyricMode = useSignal<LyricFormat>("yrc");
  const lyricRequest = useSignal(0);
  const lyricsRef = useSignal<HTMLElement>();
  const seekValue = useSignal("0");
  const volumeValue = useSignal(String(player.volume.value));

  const currentTrack = useComputed$(() =>
    player.playlist.value?.tracks.find(
      (track) => track.id === player.currentId.value,
    ),
  );

  const loadLyrics = $(async (id: number) => {
    if (!id) return;
    const request = ++lyricRequest.value;
    lyricStatus.value = "loading";
    lyrics.value = undefined;
    try {
      const response = await fetch(`/api/music/lyrics/${id}/`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("歌词加载失败");
      const data = (await response.json()) as SongLyrics;
      if (request !== lyricRequest.value) return;
      lyrics.value = data;
      lyricMode.value = data.yrc.length ? "yrc" : "lrc";
      lyricStatus.value = "ready";
    } catch {
      if (request === lyricRequest.value) lyricStatus.value = "error";
    }
  });

  // eslint-disable-next-line qwik/no-use-visible-task -- 主人，歌词需要跟随浏览器中的当前歌曲异步加载喵。
  useVisibleTask$(({ track }) => {
    const id = track(() => player.currentId.value);
    if (id) void loadLyrics(id);
  });

  useTask$(({ track }) => {
    const time = track(() => player.currentTime.value);
    const current = Number(seekValue.value);
    if (!Number.isFinite(current) || Math.abs(current - time) > 0.05) {
      seekValue.value = String(Math.round(time * 10) / 10);
    }
  });

  useTask$(({ track }) => {
    const value = Number(track(() => seekValue.value));
    if (!Number.isFinite(value)) return;
    if (Math.abs(value - player.currentTime.value) > 0.05) {
      player.currentTime.value = value;
      if (player.audioRef.value) player.audioRef.value.currentTime = value;
    }
  });

  useTask$(({ track }) => {
    const volume = track(() => player.volume.value);
    const current = Number(volumeValue.value);
    if (!Number.isFinite(current) || Math.abs(current - volume) > 0.001) {
      volumeValue.value = String(volume);
    }
  });

  useTask$(({ track }) => {
    const value = Number(track(() => volumeValue.value));
    if (!Number.isFinite(value)) return;
    if (Math.abs(value - player.volume.value) > 0.001) {
      player.volume.value = value;
      if (player.audioRef.value) player.audioRef.value.volume = value;
    }
  });

  const hasLyrics = useComputed$(() => {
    const data = lyrics.value;
    return Boolean(
      data && !data.instrumental && (data.lrc.length || data.yrc.length),
    );
  });

  useTask$(({ track }) => {
    const available = track(() => hasLyrics.value);
    if (!available && activeTab.value === "lyrics") {
      activeTab.value = "player";
    }
  });

  const activeLines = useComputed$(() => {
    const data = lyrics.value;
    if (!data || data.instrumental) return [];
    if (lyricMode.value === "yrc" && data.yrc.length) return data.yrc;
    return data.lrc;
  });

  const activeLineIndex = useComputed$(() => {
    const time = player.currentTime.value * 1000;
    const lines = activeLines.value;
    let active = -1;
    for (let index = 0; index < lines.length; index++) {
      if (lines[index].time <= time) active = index;
      else break;
    }
    return active;
  });

  // eslint-disable-next-line qwik/no-use-visible-task -- 主人，当前歌词变化后需要只滚动歌词容器，避免带动文章页面喵。
  useVisibleTask$(({ track }) => {
    track(() => activeLineIndex.value);
    track(() => activeTab.value);
    const container = lyricsRef.value;
    if (!container || activeTab.value !== "lyrics") return;
    const line = container.querySelector<HTMLElement>(
      `[data-lyric-index="${activeLineIndex.value}"]`,
    );
    if (!line) return;
    container.scrollTo({
      top:
        line.offsetTop -
        container.offsetTop -
        container.clientHeight / 2 +
        line.clientHeight / 2,
      behavior: "smooth",
    });
  });

  const seekTo = $((milliseconds: number) => {
    const seconds = milliseconds / 1000;
    if (player.audioRef.value) player.audioRef.value.currentTime = seconds;
    player.currentTime.value = seconds;
  });

  const duration =
    player.duration.value || (currentTrack.value?.duration ?? 0) / 1000;
  const milliseconds = player.currentTime.value * 1000;

  if (!player.expanded.value) {
    return (
      <Card
        id="global-player-collapsed"
        class="fixed bottom-3 right-3 z-[60] max-w-[calc(100vw-1.5rem)] flex-row items-center gap-2 rounded-2xl border-[var(--border)] bg-[var(--surface-raised)]/95 shadow-2xl shadow-black/30 backdrop-blur-xl dark:bg-[var(--surface-raised)]/95 sm:bottom-5 sm:right-5"
        theme={{ content: "gap-0 p-2" }}
      >
        <Button
          id="global-player-open"
          type="button"
          color="alternative"
          class="flex min-w-0 items-center gap-2.5 rounded-xl border-0 bg-transparent p-1 text-left shadow-none hover:bg-transparent dark:border-0 dark:bg-transparent dark:hover:bg-transparent"
          onClick$={() => (player.expanded.value = true)}
          aria-label="展开音乐播放器"
        >
          {currentTrack.value ? (
            <Avatar
              img={currentTrack.value.cover || player.playlist.value?.cover}
              alt=""
              size="md"
              rounded
            />
          ) : (
            <Avatar
              placeholderInitials="♪"
              size="md"
              rounded
              class="flex-none"
            />
          )}
          <span class="hidden min-w-0 min-[360px]:block">
            <span class="block max-w-36 truncate text-xs font-semibold text-[var(--text)]">
              {currentTrack.value?.name ?? "音乐播放器"}
            </span>
            <span class="mt-0.5 block max-w-36 truncate text-[10px] text-[var(--subtle)]">
              {currentTrack.value?.artists ?? "歌单加载中…"}
            </span>
          </span>
        </Button>
        <Button
          id="global-player-toggle"
          type="button"
          color="purple"
          pill
          size="md"
          disabled={!currentTrack.value}
          class="flex h-10 w-10 flex-none items-center justify-center p-0"
          onClick$={() => player.togglePlay()}
          aria-label={player.isPlaying.value ? "暂停" : "播放"}
        >
          {player.isPlaying.value ? (
            <IconPauseSolid class="h-4 w-4" />
          ) : (
            <IconPlaySolid class="ml-0.5 h-5 w-5" />
          )}
        </Button>
      </Card>
    );
  }

  return (
    <Card
      id="global-music-player"
      class="fixed bottom-3 left-3 right-3 z-[60] max-h-[82vh] overflow-hidden rounded-3xl border-[var(--border)] bg-[var(--surface-raised)]/95 shadow-2xl shadow-black/40 backdrop-blur-2xl dark:bg-[var(--surface-raised)]/95 sm:bottom-5 sm:left-auto sm:right-5 sm:w-[410px]"
      theme={{ content: "flex gap-0 p-0" }}
      aria-label="全站音乐播放器"
    >
      <div class="flex items-center gap-3 border-b border-[var(--border)] p-4">
        {currentTrack.value ? (
          <Avatar
            img={
              <img
                src={currentTrack.value.cover || player.playlist.value?.cover}
                alt={currentTrack.value.album}
                width="48"
                height="48"
                class="h-12 w-12 flex-none rounded-xl object-cover"
              />
            }
            size="md"
            rounded
            class="flex-none"
          />
        ) : (
          <Avatar placeholderInitials="♪" size="md" rounded class="flex-none" />
        )}
        <div class="min-w-0 flex-1">
          <Badge
            tag="span"
            type="default"
            size="xs"
            content={
              player.isBuffering.value
                ? "Buffering"
                : player.isPlaying.value
                  ? "Now playing"
                  : "Music player"
            }
            class="mr-0 mb-1 bg-transparent px-0 text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--accent)] dark:bg-transparent dark:text-[var(--accent)]"
          />
          <Heading
            tag="h3"
            class="truncate text-sm font-semibold text-[var(--text)]"
          >
            {currentTrack.value?.name ?? "正在加载歌单"}
          </Heading>
          <p class="mt-0.5 truncate text-[11px] text-[var(--muted)]">
            {currentTrack.value?.artists ?? "请稍候"}
          </p>
        </div>
        {currentTrack.value && (
          <Button
            tag="a"
            href={getTrackPageUrl(currentTrack.value.id)}
            target="_blank"
            rel="noopener noreferrer"
            color="alternative"
            square
            size="sm"
            class={iconButtonClass}
            aria-label="在网易云打开当前歌曲"
          >
            <IconArrowUpRightFromSquareOutline class="h-4 w-4" />
          </Button>
        )}
        <Button
          id="global-player-close"
          type="button"
          color="alternative"
          square
          size="sm"
          class={iconButtonClass}
          onClick$={() => (player.expanded.value = false)}
          aria-label="收起播放器"
        >
          <IconCloseOutline class="h-4 w-4" />
        </Button>
      </div>

      <div
        class={[
          "grid gap-1 border-b border-[var(--border)] p-2",
          hasLyrics.value ? "grid-cols-2" : "grid-cols-1",
        ]}
      >
        <Button
          type="button"
          color={activeTab.value === "player" ? "purple" : "alternative"}
          size="xs"
          class="rounded-xl py-2 text-xs"
          onClick$={() => (activeTab.value = "player")}
          aria-pressed={activeTab.value === "player"}
        >
          播放器
        </Button>
        {hasLyrics.value && (
          <Button
            id="player-tab-lyrics"
            type="button"
            color={activeTab.value === "lyrics" ? "purple" : "alternative"}
            size="xs"
            class="rounded-xl py-2 text-xs"
            onClick$={() => (activeTab.value = "lyrics")}
            aria-pressed={activeTab.value === "lyrics"}
          >
            歌词
          </Button>
        )}
      </div>

      {activeTab.value === "player" || !hasLyrics.value ? (
        <div class="overflow-y-auto p-4">
          <div class="mb-3 flex items-center justify-center gap-6">
            <Button
              type="button"
              color="alternative"
              pill
              size="md"
              class="flex h-10 w-10 items-center justify-center p-0"
              onClick$={() => player.changeTrack(-1)}
              aria-label="上一首"
            >
              <IconChevronLeftSolid class="h-5 w-5" />
            </Button>
            <Button
              id="global-player-toggle"
              type="button"
              color="purple"
              pill
              size="lg"
              disabled={!currentTrack.value}
              class="flex h-12 w-12 items-center justify-center p-0 shadow-lg shadow-[var(--accent-glow)] transition hover:scale-105"
              onClick$={() => player.togglePlay()}
              aria-label={player.isPlaying.value ? "暂停" : "播放"}
            >
              {player.isPlaying.value ? (
                <IconPauseSolid class="h-5 w-5" />
              ) : (
                <IconPlaySolid class="ml-0.5 h-6 w-6" />
              )}
            </Button>
            <Button
              type="button"
              color="alternative"
              pill
              size="md"
              class="flex h-10 w-10 items-center justify-center p-0"
              onClick$={() => player.changeTrack(1)}
              aria-label="下一首"
            >
              <IconChevronRightSolid class="h-5 w-5" />
            </Button>
          </div>

          <div class="flex items-center gap-2.5">
            <span class="w-9 text-right font-mono text-[10px] text-[var(--subtle)]">
              {formatAudioTime(player.currentTime.value)}
            </span>
            <Range
              min="0"
              max={duration || 0}
              step="0.1"
              bind:value={seekValue}
              class="music-range flex-1"
              aria-label="播放进度"
            />
            <span class="w-9 font-mono text-[10px] text-[var(--subtle)]">
              {formatAudioTime(duration)}
            </span>
          </div>

          <div class="mt-4 flex items-center gap-2.5">
            <IconVolumeUpOutline class="h-4 w-4 text-[var(--subtle)]" />
            <Range
              min="0"
              max="1"
              step="0.05"
              bind:value={volumeValue}
              class="music-range flex-1"
              aria-label="音量"
            />
          </div>

          {player.playError.value && (
            <Alert color="failure" class="mt-4 rounded-xl px-3 py-2 text-xs">
              {player.playError.value}
            </Alert>
          )}

          <div class="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-[11px]">
            <FlowbiteLink
              href="/music/"
              tag={Link as any}
              class="font-medium text-[var(--accent-hover)] hover:no-underline"
              onClick$={() => (activeTab.value = "player")}
            >
              查看完整歌单
            </FlowbiteLink>
            <span class="text-[var(--subtle)]">全站连续播放</span>
          </div>
        </div>
      ) : (
        <div class="flex min-h-0 flex-1 flex-col">
          {lyrics.value &&
            !lyrics.value.instrumental &&
            !lyrics.value.empty && (
              <div class="flex items-center justify-center gap-2 border-b border-[var(--border)] p-2">
                {(["yrc", "lrc"] as LyricFormat[]).map((format) => {
                  const available =
                    format === "yrc"
                      ? lyrics.value!.yrc.length
                      : lyrics.value!.lrc.length;
                  if (!available) return null;
                  return (
                    <Button
                      key={format}
                      id={`lyrics-format-${format}`}
                      type="button"
                      color={
                        lyricMode.value === format ? "purple" : "alternative"
                      }
                      size="xs"
                      class="rounded-lg px-3 py-1.5 text-[11px]"
                      onClick$={() => (lyricMode.value = format)}
                      aria-pressed={lyricMode.value === format}
                    >
                      {format === "yrc" ? "逐字 YRC" : "逐行 LRC"}
                    </Button>
                  );
                })}
              </div>
            )}

          <div
            ref={lyricsRef}
            id="floating-lyrics"
            class="min-h-64 flex-1 overflow-y-auto px-5 py-6"
            aria-live="polite"
          >
            {lyricStatus.value === "loading" || lyricStatus.value === "idle" ? (
              <div class="flex min-h-56 flex-col items-center justify-center gap-4 text-center">
                <Spinner color="purple" size="8" />
                <p class="text-sm text-[var(--subtle)]">歌词加载中…</p>
              </div>
            ) : lyricStatus.value === "error" ? (
              <div class="flex min-h-56 flex-col items-center justify-center text-center">
                <p class="text-sm text-[var(--muted)]">歌词暂时无法加载</p>
                <Button
                  type="button"
                  color="alternative"
                  size="xs"
                  prefix={IconRefreshOutline}
                  class={`${iconButtonClass} mt-4`}
                  onClick$={() => loadLyrics(player.currentId.value)}
                >
                  重新加载
                </Button>
              </div>
            ) : lyrics.value?.instrumental ? (
              <LyricMessage text="纯音乐 · 请欣赏" />
            ) : lyrics.value?.empty || !activeLines.value.length ? (
              <LyricMessage text="暂无歌词" />
            ) : (
              <div class="space-y-4">
                {activeLines.value.map((line, index) => (
                  <Button
                    key={`${line.time}-${index}`}
                    type="button"
                    color="alternative"
                    size="sm"
                    full
                    data-lyric-index={index}
                    onClick$={() => seekTo(line.time)}
                    class={[
                      "block w-full rounded-xl px-3 py-2 text-center text-sm leading-7 shadow-none",
                      activeLineIndex.value === index
                        ? "border-transparent bg-[var(--accent-soft)] font-semibold text-[var(--accent-hover)] dark:bg-[var(--accent-soft)]"
                        : "border-transparent bg-transparent text-[var(--subtle)] hover:text-[var(--text)] dark:bg-transparent",
                    ]}
                  >
                    {lyricMode.value === "yrc" &&
                    activeLineIndex.value === index &&
                    line.words ? (
                      <span>
                        {line.words.map((word, wordIndex) => (
                          <span
                            key={`${word.time}-${wordIndex}`}
                            class={
                              milliseconds >= word.time + word.duration
                                ? "text-[var(--text)]"
                                : milliseconds >= word.time
                                  ? "font-bold text-[var(--accent)]"
                                  : "text-[var(--subtle)] opacity-45"
                            }
                          >
                            {word.text}
                          </span>
                        ))}
                      </span>
                    ) : (
                      line.text || "♪"
                    )}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
});

const LyricMessage = component$<{ text: string }>(({ text }) => (
  <div class="flex min-h-56 flex-col items-center justify-center text-center text-[var(--subtle)]">
    <IconListMusicOutline class="mb-4 h-8 w-8" />
    <p class="text-sm">{text}</p>
  </div>
));
