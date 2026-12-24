import snapshot from "../../content/music-playlist.json";
import type { MusicPlaylist, MusicPlaylistData } from "./music";
import { fetchNeteasePlaylist } from "./netease.server";

const CACHE_DURATION = 24 * 60 * 60 * 1000;
const fallback = snapshot as MusicPlaylist;

interface CacheEntry {
  data: MusicPlaylist;
  expiresAt: number;
}

const shared = globalThis as typeof globalThis & {
  __riemuliMusicCache?: CacheEntry;
  __riemuliMusicPending?: Promise<MusicPlaylist>;
};

function withStatus(
  data: MusicPlaylist,
  stale: boolean,
  syncError: string | null,
): MusicPlaylistData {
  return { ...data, stale, syncError };
}

export async function getMusicPlaylist(): Promise<MusicPlaylistData> {
  const now = Date.now();
  if (shared.__riemuliMusicCache && shared.__riemuliMusicCache.expiresAt > now) {
    return withStatus(shared.__riemuliMusicCache.data, false, null);
  }

  if (!shared.__riemuliMusicPending) {
    shared.__riemuliMusicPending = fetchNeteasePlaylist();
  }

  try {
    const data = await shared.__riemuliMusicPending;
    shared.__riemuliMusicCache = {
      data,
      expiresAt: Date.now() + CACHE_DURATION,
    };
    return withStatus(data, false, null);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "无法连接网易云音乐";
    if (shared.__riemuliMusicCache) {
      return withStatus(
        shared.__riemuliMusicCache.data,
        true,
        `实时更新暂时失败，正在展示最近缓存：${message}`,
      );
    }
    return withStatus(
      fallback,
      true,
      `实时更新暂时失败，正在展示每日快照：${message}`,
    );
  } finally {
    shared.__riemuliMusicPending = undefined;
  }
}
