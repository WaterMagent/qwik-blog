import { component$ } from "@builder.io/qwik";
import { routeLoader$, type DocumentHead } from "@builder.io/qwik-city";
import { MusicExperience } from "~/components/music-experience";
import { getMusicPlaylist } from "~/lib/music.server";

export const usePlaylist = routeLoader$(async () => {
  return await getMusicPlaylist();
});

export default component$(() => {
  const playlist = usePlaylist();
  return <MusicExperience playlist={playlist.value} />;
});

export const head: DocumentHead = {
  title: "音乐 · Riemuli",
  meta: [
    {
      name: "description",
      content: "Riemuli 的网易云音乐歌单，记录写代码与生活中的循环旋律。",
    },
  ],
};
