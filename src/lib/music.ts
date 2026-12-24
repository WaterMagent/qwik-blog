export const PLAYLIST_ID = "14292629226";
export const MUSIC_PAGE_SIZE = 50;

export interface MusicTrack {
  id: number;
  name: string;
  artists: string;
  album: string;
  cover: string;
  duration: number;
}

export interface MusicPlaylist {
  id: string;
  name: string;
  description: string;
  cover: string;
  creator: string;
  playCount: number;
  trackCount: number;
  updatedAt: number;
  syncedAt: string;
  tracks: MusicTrack[];
}

export interface MusicPlaylistData extends MusicPlaylist {
  stale: boolean;
  syncError: string | null;
}

export function getTrackStreamUrl(id: number) {
  return `/api/music/stream/${id}/`;
}

export function getNeteaseTrackStreamUrl(id: number) {
  return `https://music.163.com/song/media/outer/url?id=${id}.mp3`;
}

export function getTrackPageUrl(id: number) {
  return `https://music.163.com/#/song?id=${id}`;
}

export function formatTrackDuration(milliseconds: number) {
  if (!milliseconds) return "--:--";
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatAudioTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function formatPlayCount(count: number) {
  if (count >= 100000000) return `${(count / 100000000).toFixed(1)} 亿`;
  if (count >= 10000) return `${(count / 10000).toFixed(1)} 万`;
  return String(count);
}
