import {
  PLAYLIST_ID,
  type MusicPlaylist,
  type MusicTrack,
} from "./music";

interface Artist {
  name: string;
}

interface Album {
  name?: string;
  picUrl?: string;
}

interface ApiTrack {
  id: number;
  name: string;
  ar?: Artist[];
  artists?: Artist[];
  al?: Album;
  album?: Album;
  dt?: number;
  duration?: number;
}

interface PlaylistResponse {
  code: number;
  playlist?: {
    id: number;
    name: string;
    description?: string;
    coverImgUrl?: string;
    creator?: { nickname?: string };
    playCount?: number;
    trackCount: number;
    trackUpdateTime?: number;
    updateTime?: number;
    tracks?: ApiTrack[];
    trackIds: Array<{ id: number }>;
  };
}

interface SongDetailResponse {
  code: number;
  songs?: ApiTrack[];
}

const headers = {
  "User-Agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  Referer: `https://music.163.com/playlist?id=${PLAYLIST_ID}`,
  Accept: "application/json",
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`网易云接口返回 HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

function normalizeTrack(track: ApiTrack, fallbackCover: string): MusicTrack {
  const artists = track.ar ?? track.artists ?? [];
  const album = track.al ?? track.album;
  return {
    id: track.id,
    name: track.name,
    artists: artists.map((artist) => artist.name).join(" / ") || "未知艺术家",
    album: album?.name || "未知专辑",
    cover: (album?.picUrl || fallbackCover).replace(/^http:/, "https:"),
    duration: track.dt ?? track.duration ?? 0,
  };
}

function chunk<T>(items: T[], size: number) {
  const groups: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    groups.push(items.slice(index, index + size));
  }
  return groups;
}

export async function fetchNeteasePlaylist(): Promise<MusicPlaylist> {
  const detailUrl = `https://music.163.com/api/v6/playlist/detail?id=${PLAYLIST_ID}`;
  const detail = await fetchJson<PlaylistResponse>(detailUrl);
  if (detail.code !== 200 || !detail.playlist) {
    throw new Error(`网易云歌单详情返回代码 ${detail.code}`);
  }

  const source = detail.playlist;
  const cover = (source.coverImgUrl || "").replace(/^http:/, "https:");
  const trackIds = source.trackIds.map((track) => track.id);
  const initialTracks = new Map(
    (source.tracks ?? []).map((track) => [
      track.id,
      normalizeTrack(track, cover),
    ]),
  );
  const missingIds = trackIds.filter((id) => !initialTracks.has(id));
  const idGroups = chunk(missingIds, 100);
  const detailGroups = chunk(idGroups, 3);

  for (const groups of detailGroups) {
    const responses = await Promise.all(
      groups.map((ids) => {
        const query = encodeURIComponent(
          JSON.stringify(ids.map((id) => ({ id }))),
        );
        return fetchJson<SongDetailResponse>(
          `https://music.163.com/api/v3/song/detail?c=${query}`,
        );
      }),
    );
    responses.forEach((response) => {
      if (response.code !== 200) {
        throw new Error(`网易云歌曲详情返回代码 ${response.code}`);
      }
      (response.songs ?? []).forEach((track) => {
        initialTracks.set(track.id, normalizeTrack(track, cover));
      });
    });
  }

  const tracks = trackIds.map(
    (id) =>
      initialTracks.get(id) ?? {
        id,
        name: "歌曲信息暂不可用",
        artists: "网易云音乐",
        album: "未知专辑",
        cover,
        duration: 0,
      },
  );

  return {
    id: String(source.id),
    name: source.name,
    description: source.description || "来自网易云音乐的私人歌单。",
    cover,
    creator: source.creator?.nickname || "Riemuli",
    playCount: source.playCount ?? 0,
    trackCount: source.trackCount,
    updatedAt: source.trackUpdateTime ?? source.updateTime ?? Date.now(),
    syncedAt: new Date().toISOString(),
    tracks,
  };
}
