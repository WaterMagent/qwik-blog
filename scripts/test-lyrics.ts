import assert from "node:assert/strict";
import { hasPureMusicHint, parseLrc, parseYrc } from "../src/lib/lyrics";

const lrc = parseLrc(
  "[offset:100]\n[00:02.00][00:01.00]同一行两个时间\n[00:04.50]下一句",
);
assert.equal(lrc.length, 3);
assert.equal(lrc[0].time, 1100);
assert.equal(lrc[1].time, 2100);
assert.equal(lrc[2].text, "下一句");
assert.equal(lrc[0].duration, 1000);

const colonLrc = parseLrc(
  "[00:00.00] 作词 : 窓辺リカ\n[00:00.77] 作曲 : 窓辺リカ\n[00:01:55]頭が割れる\n[00:03:43]今何時何分何回の世界？\n[00:43:60]穴あきの蚊帳の内で堂々巡り",
);
assert.equal(colonLrc.length, 5);
assert.equal(colonLrc[2].time, 1550);
assert.equal(colonLrc[2].text, "頭が割れる");
assert.equal(colonLrc[3].time, 3430);
assert.equal(colonLrc[4].time, 43600);

const absoluteYrc = parseYrc("[31510,2240](31510,220,0)待(31730,130,0)ち");
assert.equal(absoluteYrc.length, 1);
assert.equal(absoluteYrc[0].text, "待ち");
assert.equal(absoluteYrc[0].words?.[1].time, 31730);

const relativeYrc = parseYrc("[1000,500](0,200,0)A(200,300,0)B");
assert.equal(relativeYrc[0].words?.[0].time, 1000);
assert.equal(relativeYrc[0].words?.[1].time, 1200);

assert.equal(hasPureMusicHint("[00:00.000] 纯音乐，请欣赏"), true);
assert.equal(hasPureMusicHint("[00:00.000] 此歌曲为纯音乐"), true);
assert.equal(hasPureMusicHint("[00:00.000] 一首普通的歌"), false);

console.log("LRC、YRC 与纯音乐识别测试全部通过");
