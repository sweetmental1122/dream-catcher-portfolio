/**
 * トップ画面を撮影できなかった実績サイトの代わりに、Package と同じ形式
 * （同じ女性＋サイト名・業種・URL）の画像を作ります。 npm run site-cards
 *
 *   対象：src/content/siteWorks.generated.json で image が無いサイト
 *         ＋ scripts/site-cards.txt に書いた slug（撮影できても使えない画面のもの）
 *   出力：public/images/sites/<slug>.webp（960×600）と JSON の image / generated
 *
 * あとで本物のスクリーンショットが撮れたら `npm run capture -- --only=<slug>` で置き換わります。
 */
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { FIT_SCRIPT, FONTS_LINK, ROOT, closeBrowser, esc, icon, render } from "./person-art.mjs";

const DATA = join(ROOT, "src", "content", "siteWorks.generated.json");
const LIST = join(ROOT, "scripts", "site-cards.txt");
const data = JSON.parse(await readFile(DATA, "utf8"));
const forced = existsSync(LIST)
  ? new Set((await readFile(LIST, "utf8")).split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter(Boolean))
  : new Set();
const only = process.argv.slice(2);

const targets = data.sites.filter((s) => (only.length ? only.includes(s.slug) : !s.image || s.generated || forced.has(s.slug)));

/** Colour themes, rotated so neighbouring cards differ. */
const THEMES = [
  { bg: "linear-gradient(115deg,#fff4fa,#fbeaf6 45%,#efe8ff)", a: "#ff5fa2", b: "#b46cff", ink: "#4a2b48", band: "linear-gradient(90deg,#ff7eb6,#c77dff)", font: "'Zen Maru Gothic'" },
  { bg: "linear-gradient(120deg,#f5f9ff,#e8f1ff 45%,#ece8ff)", a: "#1d5cf5", b: "#8a4dff", ink: "#0b1c55", band: "linear-gradient(90deg,#0a1a56,#3a1f8f)", font: "'Noto Sans JP'" },
  { bg: "linear-gradient(120deg,#fffaf0,#f5f1ff 50%,#eaf1ff)", a: "#1a2a78", b: "#8a52d6", ink: "#1b2352", band: "linear-gradient(90deg,#9c6b1e,#d7a948 45%,#c08a2d)", font: "'Shippori Mincho B1'" },
  { bg: "linear-gradient(115deg,#f7f8ff,#eef0ff 45%,#efe6ff)", a: "#1355e8", b: "#7aa9ff", ink: "#0f1f5c", band: "linear-gradient(90deg,#1640c9,#8a63ff)", font: "'Noto Sans JP'" },
];

const CAT_ICON = [
  [/教育|学校|スクール/, "users"], [/医療|クリニック|病院|歯科|整骨/, "heart"], [/求人|採用|人材/, "users"],
  [/不動産|建設|住宅|建築/, "home"], [/ホテル|旅行|観光/, "calendar"], [/飲食|食品|フード/, "heart"],
  [/EC|通販|ショップ|物販/, "cart"], [/アプリ|ゲーム|エンタメ/, "phone"], [/IT|SaaS|システム|Web/, "code"],
];
const catIcon = (name) => CAT_ICON.find(([re]) => re.test(name))?.[1] ?? "monitor";

// Alternate very different outfits so neighbouring cards never look alike.
const poseIds = ["ai", "floral", "blazer", "bed", "call", "pinkjacket", "sys1-solo", "ec", "strategy", "sample", "android", "cardigan-solo", "sys2", "thinking", "blueshirt"];

/** The woman cut out of her background (scripts/person-cut/), sized to stand in the right half. */
async function cutout(id) {
  const buf = await sharp(join(ROOT, "scripts", "person-cut", `${id}.png`)).trim({ threshold: 0 }).png().toBuffer();
  const { width, height } = await sharp(buf).metadata();
  const aspect = width / height;
  const h = Math.min(520, Math.round((aspect > 1.2 ? 520 : 440) / aspect));
  return { uri: `data:image/png;base64,${buf.toString("base64")}`, w: Math.round(h * aspect), h };
}

for (const [i, s] of targets.entries()) {
  const round = Math.floor(i / 15); // 15 poses; each round changes colour and mirroring
  const th = THEMES[(i + round) % THEMES.length];
  const who = await cutout(poseIds[i % poseIds.length]);
  const flip = round % 2 === 1;
  const host = new URL(s.url).host.replace(/^www\./, "");
  const title = s.titleOverride ?? s.title ?? host;
  const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS_LINK}"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:960px;height:600px;overflow:hidden}
body{position:relative;font-family:'Noto Sans JP',sans-serif;background:${th.bg}}
.glow{position:absolute;left:-80px;top:-60px;width:620px;height:520px;background:radial-gradient(#fff,#fff0 70%)}
.halo{position:absolute;right:-40px;top:40px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,#fff 0%,${th.a}26 55%,${th.b}00 72%)}
.ring{position:absolute;right:0;top:80px;width:440px;height:440px;border-radius:50%;border:3px dashed ${th.a};opacity:.35}
.person{position:absolute;right:0;top:${538 - who.h}px;width:${who.w}px;height:${who.h}px;z-index:1;
  filter:drop-shadow(-4px 0 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(-10px 0 24px ${th.a}66)}
.person img{width:100%;height:100%;display:block;${flip ? "transform:scaleX(-1);" : ""}}
.copy{position:absolute;left:44px;top:0;bottom:62px;width:480px;z-index:2;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.cat{display:inline-flex;align-items:center;gap:8px;padding:7px 18px;border-radius:999px;background:${th.band};color:#fff;font-weight:700;font-size:19px}
.cat svg{color:#fff}
.label{margin-top:22px;font-family:'Great Vibes';font-size:44px;line-height:1;color:${th.a};opacity:.85}
h1{margin-top:8px;font-family:${th.font};font-weight:900;font-size:58px;line-height:1.22;max-width:470px;
  background:linear-gradient(100deg,${th.a},${th.b});-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #fff) drop-shadow(0 8px 14px #0002);
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-break:strict;overflow-wrap:anywhere}
.url{display:inline-flex;align-items:center;gap:8px;margin-top:22px;padding:9px 18px;border-radius:12px;background:#ffffffd9;border:1px solid #fff;color:${th.ink};font-weight:700;font-size:20px;box-shadow:0 10px 22px -14px #0004}
.band{position:absolute;z-index:3;left:0;right:0;bottom:0;height:62px;background:${th.band};color:#fff;display:flex;align-items:center;padding-left:44px;gap:10px;font-weight:700;font-size:20px;letter-spacing:.04em}
</style>${FIT_SCRIPT}</head><body>
<span class="glow"></span>
<span class="halo"></span><span class="ring"></span>
<div class="person"><img src="${who.uri}"></div>
<div class="copy">
  <span class="cat">${icon(catIcon(s.categoryName), 22, 2.2)}${esc(s.categoryName)}</span>
  <p class="label">Website Works</p>
  <h1 style="font-size:${title.length <= 8 ? 66 : title.length <= 13 ? 54 : title.length <= 20 ? 44 : 36}px">${esc(title)}</h1>
  <span class="url">${icon("monitor", 22, 2)}${esc(host)}</span>
</div>
<div class="band">${icon("sparkles", 22, 2)}制作実績・クリックでサイトを開きます</div>
</body></html>`;
  await render(html, join(ROOT, "public", "images", "sites", `${s.slug}.webp`), { width: 960, height: 600, quality: 82 });
  s.image = `/images/sites/${s.slug}.webp`;
  s.generated = true;
  console.log(`[${i + 1}/${targets.length}] ${s.slug}  ${title}`);
}
await closeBrowser();
await writeFile(DATA, JSON.stringify(data, null, 2) + "\n");
console.log(`\n${targets.length} cards generated.`);
