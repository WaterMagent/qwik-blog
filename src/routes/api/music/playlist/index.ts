import type { RequestHandler } from "@builder.io/qwik-city";
import { getMusicPlaylist } from "~/lib/music.server";

export const onGet: RequestHandler = async ({ json, cacheControl }) => {
  const playlist = await getMusicPlaylist();
  cacheControl({
    public: false,
    maxAge: 0,
    staleWhileRevalidate: 0,
  });
  json(200, playlist);
};
