export type LyricFormat = "lrc" | "yrc";

export interface LyricWord {
  time: number;
  duration: number;
  text: string;
}

export interface LyricLine {
  time: number;
  duration: number;
  text: string;
  words?: LyricWord[];
}

export interface SongLyrics {
  lrc: LyricLine[];
  yrc: LyricLine[];
  instrumental: boolean;
  empty: boolean;
}

export function hasPureMusicHint(source: string) {
  return /(^|\n)\s*(\[[^\]]+\]\s*)*(纯音乐([，,]?\s*(请欣赏|无歌词|没有歌词))?|此歌曲为纯音乐)/.test(
    source,
  );
}

export function parseLrc(source: string): LyricLine[] {
  if (!source) return [];
  const offset = Number(source.match(/\[offset:([+-]?\d+)\]/i)?.[1] ?? 0);
  const lines: LyricLine[] = [];

  source.split(/\r?\n/).forEach((row) => {
    const timestamps = Array.from(
      row.matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g),
    );
    if (!timestamps.length) return;
    const text = row.replace(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g, "").trim();
    timestamps.forEach((match) => {
      const fraction = match[3] ? Number(`0.${match[3]}`) : 0;
      const time = Math.max(
        0,
        Math.round(
          (Number(match[1]) * 60 + Number(match[2]) + fraction) * 1000 + offset,
        ),
      );
      lines.push({ time, duration: 0, text });
    });
  });

  return lines
    .sort((a, b) => a.time - b.time)
    .map((line, index, all) => ({
      ...line,
      duration: Math.max(0, (all[index + 1]?.time ?? line.time) - line.time),
    }));
}

export function parseYrc(source: string): LyricLine[] {
  if (!source) return [];
  const lines: LyricLine[] = [];

  source.split(/\r?\n/).forEach((row) => {
    const header = row.match(/^\s*\[(\d+),(\d+)\](.*)$/);
    if (!header) return;
    const lineTime = Number(header[1]);
    const lineDuration = Number(header[2]);
    const body = header[3];
    const words: LyricWord[] = [];

    for (const match of body.matchAll(/\((\d+),(\d+),\d+\)([^(]*)/g)) {
      const wordTime = Number(match[1]);
      words.push({
        time: wordTime >= lineTime ? wordTime : lineTime + wordTime,
        duration: Number(match[2]),
        text: match[3],
      });
    }

    const text = words.length
      ? words.map((word) => word.text).join("").trim()
      : body.trim();
    lines.push({
      time: lineTime,
      duration: lineDuration,
      text,
      words: words.length ? words : undefined,
    });
  });

  return lines.sort((a, b) => a.time - b.time);
}
