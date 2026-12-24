import type { RequestHandler } from "@builder.io/qwik-city";
import { getNeteaseTrackStreamUrl } from "~/lib/music";
import { getMusicPlaylist } from "~/lib/music.server";

const handler: RequestHandler = async ({ params, request, send, text }) => {
  if (!/^\d+$/.test(params.id)) {
    text(400, "无效的歌曲 ID");
    return;
  }

  const range = request.headers.get("range");
  const upstreamHeaders = new Headers({
    "User-Agent":
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
    Referer: `https://music.163.com/song?id=${params.id}`,
    Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.8",
  });
  if (range) upstreamHeaders.set("Range", range);

  try {
    const playlist = await getMusicPlaylist();
    if (!playlist.tracks.some((track) => track.id === Number(params.id))) {
      text(404, "这首歌曲不在当前歌单中");
      return;
    }

    const upstream = await fetch(getNeteaseTrackStreamUrl(Number(params.id)), {
      headers: upstreamHeaders,
      redirect: "follow",
    });
    if (!upstream.ok && upstream.status !== 206) {
      text(502, `网易云音频返回 HTTP ${upstream.status}`);
      return;
    }

    const headers = new Headers();
    [
      "content-type",
      "content-length",
      "content-range",
      "accept-ranges",
      "etag",
      "last-modified",
    ].forEach((name) => {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    });
    if (!headers.has("content-type")) headers.set("content-type", "audio/mpeg");
    if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
    headers.set("Cache-Control", "private, no-cache");
    headers.set("X-Content-Type-Options", "nosniff");

    send(
      new Response(request.method === "HEAD" ? null : upstream.body, {
        status: upstream.status,
        headers,
      }),
    );
  } catch {
    text(502, "暂时无法获取这首歌曲，请稍后再试");
  }
};

export const onGet = handler;
export const onHead = handler;
