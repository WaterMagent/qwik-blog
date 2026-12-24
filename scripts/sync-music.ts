import { writeFile } from "node:fs/promises";
import { fetchNeteasePlaylist } from "../src/lib/netease.server";

const playlist = await fetchNeteasePlaylist();
const output = new URL("../content/music-playlist.json", import.meta.url);
await writeFile(output, `${JSON.stringify(playlist, null, 2)}\n`, "utf8");
console.log(`已同步 ${playlist.tracks.length} 首歌曲：${playlist.name}`);
