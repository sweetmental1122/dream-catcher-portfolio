/**
 * Shared pieces for the artwork scripts (料金カードのバナー / 実績の代替画像).
 *
 * POSES: the same woman in different outfits and poses, cut out of the
 * images in public/Package (and the original sample image). Each box is a
 * fraction of the source image [left, top, right, bottom], chosen so that
 * no baked-in text from the source ends up in the crop.
 *
 * render(): draws an HTML page in Chrome and saves a screenshot, so the
 * banners can use real typography (gradients, outlines, script fonts).
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PKG = join(ROOT, "public", "Package");

sharp.cache(false);

/** id → source file, crop box, short description (outfit / pose). */
export const POSES = {
  ai: { file: "AIのパッケージ.png", box: [0.4, 0.0, 0.585, 0.58], note: "ネイビーのパーカー・ヘッドホン・頬杖" },
  ec: { file: "ECサイトのパッケージ.png", box: [0.585, 0.14, 0.82, 0.66], note: "白い花柄ブラウス・スマホを操作" },
  android: { file: "アンドロイドのパッケージ.png", box: [0.45, 0.0, 0.68, 0.62], note: "花柄キャミソール・スマホを両手で" },
  sys1: { file: "システムのパッケージ-１.png", box: [0.0, 0.08, 0.225, 0.74], note: "グレーのパーカー・ノートPCで笑顔" },
  sys2: { file: "システムのパッケージ-２.png", box: [0.0, 0.27, 0.235, 0.7], note: "グレーのパーカー・ヘッドホン・タイピング" },
  call: { file: "スマホアプリ開発まるごとサポート.png", box: [0.45, 0.0, 0.7, 0.68], note: "白いニット・デニム・電話" },
  strategy: { file: "ホームページのパッケージ１.png", box: [0.565, 0.0, 0.81, 0.95], note: "ラベンダーのブラウス・腕時計・頬杖" },
  thinking: { file: "ホームページのパッケージ２.png", box: [0.66, 0.0, 1.0, 0.84], note: "ラベンダーのボウタイブラウス・ペンを持って考える" },
  floral: { file: "ホームページのパッケージ３.png", box: [0.67, 0.0, 1.0, 0.84], note: "ピンクの花柄ブラウス・笑顔でタイピング" },
  blazer: { file: "ランディングページのパッケージ１.png", box: [0.0, 0.0, 0.4, 1.0], note: "ネイビーのジャケット・画面を指さす" },
  cardigan: { file: "ランディングページのパッケージ２.png", box: [0.735, 0.02, 1.0, 0.82], note: "ピンクのカーディガン・頬杖で画面を見る" },
  pinkjacket: { file: "ワードプレスのパッケージ１-1.png", box: [0.695, 0.0, 0.845, 0.56], note: "ピンクのジャケット・リボンブラウス" },
  blueshirt: { file: "ワードプレスのパッケージ１.png", box: [0.68, 0.0, 0.875, 0.8], note: "ブルーのシャツ・頬杖でノートPC" },
  bed: { file: "ワードプレスのパッケージ２.png", box: [0.56, 0.26, 1.0, 1.0], note: "ピンクのルームウェア・ベッドで猫と" },
  sample: { file: "../Webシステムサンプル画像.png", box: [0.455, 0.0, 0.755, 0.55], note: "ニット・頬杖でモニターの前" },
};

/**
 * Crops one pose. `zoom` < 1 tightens the crop around the upper part
 * (face and shoulders) so a pose used twice still looks different.
 */
export async function poseImage(id, { flip = false, zoom = 1, maxW = 1100 } = {}) {
  const p = POSES[id];
  const buf = await readFile(join(PKG, p.file));
  const { width, height } = await sharp(buf).metadata();
  let [l, t, r, b] = p.box;
  if (zoom < 1) {
    const w = (r - l) * zoom;
    const cx = (l + r) / 2;
    l = Math.max(p.box[0], cx - w / 2);
    r = Math.min(p.box[2], l + w);
    b = t + (b - t) * zoom;
  }
  const left = Math.round(l * width);
  const top = Math.round(t * height);
  const w = Math.round((r - l) * width);
  const h = Math.round((b - t) * height);
  let img = sharp(buf).extract({ left, top, width: w, height: h });
  if (flip) img = img.flop();
  const scale = Math.min(1, maxW / w);
  const out = await img
    .resize(Math.round(w * scale * 1.6), null, { kernel: "lanczos3" }) // upscale a little for a sharper paint
    .jpeg({ quality: 90 })
    .toBuffer();
  return { uri: `data:image/jpeg;base64,${out.toString("base64")}`, aspect: w / h };
}

export const FONTS_LINK =
  "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;900&family=Zen+Maru+Gothic:wght@700;900&family=Shippori+Mincho+B1:wght@700;800&family=Great+Vibes&family=Dancing+Script:wght@700&family=Klee+One:wght@600&display=block";

const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : process.platform === "darwin"
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : "/usr/bin/google-chrome");

let browser;
export async function openBrowser() {
  browser ??= await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--force-color-profile=srgb"] });
  return browser;
}
export async function closeBrowser() {
  await browser?.close();
  browser = undefined;
}

/**
 * Renders an HTML document of width×height and writes it as webp.
 * The page may define window.__fit() to shrink text to its box before the shot.
 */
export async function render(html, outFile, { width, height, scale = 1, quality = 86 }) {
  const b = await openBrowser();
  const page = await b.newPage();
  try {
    await page.setViewport({ width, height, deviceScaleFactor: scale });
    await page.setContent(html, { waitUntil: "networkidle0", timeout: 60000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (typeof window.__fit === "function") window.__fit();
    });
    const png = await page.screenshot({ type: "png" });
    await sharp(png).resize(width, height).webp({ quality }).toFile(outFile);
  } finally {
    await page.close();
  }
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Small line icons (24×24, stroke = currentColor). */
const ICON_PATHS = {
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  pencil: '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z"/><path d="M14 7l3 3"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6L12 3z"/><path d="M8.8 12l2.2 2.2 4.4-4.4"/>',
  code: '<path d="M8.5 8L4.5 12l4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18.5H7z"/>',
  sparkles: '<path d="M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8L12 3.5z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>',
  chat: '<path d="M4 5.5h16v10H10l-4.5 3.5v-3.5H4v-10z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  server: '<rect x="4" y="4" width="16" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="16" height="6.5" rx="1.5"/><path d="M8 7.2h.01M8 16.8h.01"/>',
  bug: '<rect x="7.5" y="7.5" width="9" height="12" rx="4.5"/><path d="M12 7.5V19.5M4 13h3.5M16.5 13H20M5 8.5l2.8 1.8M19 8.5l-2.8 1.8M5 18l2.8-1.6M19 18l-2.8-1.6M9.5 5.5l1 2M14.5 5.5l-1 2"/>',
  rocket: '<path d="M14 4.5c3-1 5.5-1 5.5-1s0 2.5-1 5.5l-5.5 5.5-4.5-4.5L14 4.5z"/><path d="M8.5 10L5 10.5 3.5 13l4 .5M14 15.5l-.5 3.5-2.5 1.5-.5-4M6 18l-1.5 1.5"/>',
  cart: '<path d="M3.5 4.5h2.2l2 10.5h10.6l1.8-7.5H6.6"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',
  home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5v10h11v-10"/><path d="M10.5 19.5v-5h3v5"/>',
  chart: '<path d="M4 20h16"/><rect x="6" y="12" width="3" height="6"/><rect x="11" y="8" width="3" height="10"/><rect x="16" y="4.5" width="3" height="13.5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.8 14.2c2.5.1 4.2 1.7 4.7 4.3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
};
export function icon(name, size = 40, stroke = 2) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] ?? ICON_PATHS.check}</svg>`;
}

/**
 * In-page helper: shrinks every [data-fit] element until it fits its
 * max-width (data-fit holds the minimum font size in px).
 */
export const FIT_SCRIPT = `<script>
window.__fit = () => {
  for (const el of document.querySelectorAll('[data-fit]')) {
    const min = +el.dataset.fit || 20;
    let size = parseFloat(getComputedStyle(el).fontSize);
    const max = parseFloat(getComputedStyle(el).maxWidth) || el.parentElement.clientWidth;
    while (el.scrollWidth > max + 1 && size > min) { size -= 2; el.style.fontSize = size + 'px'; }
  }
};
</script>`;
