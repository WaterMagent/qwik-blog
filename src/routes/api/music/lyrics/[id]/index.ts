import type { RequestHandler } from "@builder.io/qwik-city";
import { getMusicPlaylist } from "~/lib/music.server";
import {
  hasPureMusicHint,
  parseLrc,
  parseYrc,
  type SongLyrics,
} from "~/lib/lyrics";

interface LyricResponse {
  code: number;
  nolyric?: boolean;
  uncollected?: boolean;
  lrc?: { lyric?: string };
  yrc?: { lyric?: string };
}

interface CacheEntry {
  data: SongLyrics;
  expiresAt: number;
  version: number;
}

const LYRIC_PARSER_VERSION = 2;

const shared = globalThis as typeof globalThis & {
  __riemuliLyricCache?: Map<number, CacheEntry>;
};

export const onGet: RequestHandler = async ({ params, json, text }) => {
  const id = Number(params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    text(400, "无效的歌曲 ID");
    return;
  }

  const playlist = await getMusicPlaylist();
  if (!playlist.tracks.some((track) => track.id === id)) {
    text(404, "这首歌曲不在当前歌单中");
    return;
  }

  const cache = (shared.__riemuliLyricCache ??= new Map());
  const cached = cache.get(id);
  if (
    cached &&
    cached.version === LYRIC_PARSER_VERSION &&
    cached.expiresAt > Date.now()
  ) {
    json(200, cached.data);
    return;
  }

  try {
    const response = await fetch(
      `https://music.163.com/api/song/lyric?id=${id}&lv=1&kv=1&tv=1&yv=1`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
          Referer: `https://music.163.com/song?id=${id}`,
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) {
      text(502, `网易云歌词接口返回 HTTP ${response.status}`);
      return;
    }

    const data = (await response.json()) as LyricResponse;
    if (data.code !== 200) {
      text(502, `网易云歌词接口返回代码 ${data.code}`);
      return;
    }

    const lrcSource = data.lrc?.lyric ?? "";
    const yrcSource = data.yrc?.lyric ?? "";
    const instrumental = Boolean(
      data.nolyric || hasPureMusicHint(`${lrcSource}\n${yrcSource}`),
    );
    const result: SongLyrics = {
      lrc: instrumental ? [] : parseLrc(lrcSource),
      yrc: instrumental ? [] : parseYrc(yrcSource),
      instrumental,
      empty: false,
    };
    result.empty =
      !result.instrumental && !result.lrc.length && !result.yrc.length;

    cache.set(id, {
      data: result,
      expiresAt: Date.now() + 86400000,
      version: LYRIC_PARSER_VERSION,
    });
    json(200, result);
  } catch {
    text(502, "暂时无法获取歌词，请稍后再试");
  }
};
