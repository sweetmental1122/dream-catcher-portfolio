/**
 * ポートフォリオ（サイト制作実績）のスクリーンショットを撮り直します。
 *
 *   node scripts/capture-top.mjs                 # all sites in siteWorks.generated.json
 *   node scripts/capture-top.mjs slug1 slug2     # only these
 *
 * For each site: open the URL in Chrome, wait until the page has loaded, then 10 more seconds, close cookie banners and
 * take the first screen (1440×900 → 960×600).
 *
 * Shots go to a temporary folder first; nothing in public/images/sites is touched
 * until the run is over. Then:
 *   - a site that opened is saved with its real screenshot (a Package-style
 *     placeholder card is replaced by it);
 *   - a site that refuses automated browsers (HTTP 403/429, a bot-check page) keeps its
 *     earlier real screenshot; if it only had a placeholder, it is left out;
 *   - a site whose URL could not be opened (no answer, DNS error, HTTP error, an
 *     error page) is marked ok:false and left out of the portfolio.
 * The run log is scripts/capture-top.log.json (status of every site).
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { ROOT } from "./person-art.mjs";

const DATA = join(ROOT, "src", "content", "siteWorks.generated.json");
const OUT = join(ROOT, "public", "images", "sites");
const TMP = join(ROOT, "scripts", ".capture-tmp");
const LOG = join(ROOT, "scripts", "capture-top.log.json");
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const WAIT_MS = Number(process.env.CAPTURE_WAIT_MS) || 10000;   // CAPTURE_WAIT_MS=5000 → 5 s
const CONCURRENCY = Number(process.env.CAPTURE_CONCURRENCY) || 8;
const BAD_TITLE =
  /just a moment|しばらくお待ち|access denied|attention required|forbidden|^403|^404|not found|request could not be satisfied|security checkpoint|ページが見つかりません|captcha|confirm you are human|checking your browser|connection timed out|web server is down|bad gateway|service unavailable|this site can.t be reached|err_/i;

const data = JSON.parse(await readFile(DATA, "utf8"));
// --patient: for pages still showing an intro or loading screen at 10 s — keep taking a shot
// every 3 s up to 40 s after loading and keep the one with the most detail
const patient = process.argv.includes("--patient");
const only = new Set(process.argv.slice(2).filter((a) => !a.startsWith("--")));
const todo = data.sites.filter((s) => !only.size || only.has(s.slug));
await rm(TMP, { recursive: true, force: true });
await mkdir(TMP, { recursive: true });

async function closeOverlays(page) {
  await page.evaluate(() => {
    const OK = /^(同意|同意する|同意して閉じる|すべて(を)?許可|すべて(を)?受け入れる|許可する|OK|閉じる|×|✕|Accept( all)?( cookies)?|Allow all|Agree|I agree|Got it|Close)$/i;
    for (const el of document.querySelectorAll("button, a, [role=button], [class*=agree], [class*=accept], [class*=consent] button")) {
      const label = (el.innerText || el.getAttribute("aria-label") || "").replace(/[→›>＞]/g, "").trim();
      const what = `${el.className} ${el.id} ${el.getAttribute("aria-label") ?? ""}`;
      if (/hamburger|menu|nav|drawer|toggle|メニュー/i.test(what)) continue;
      if (label && label.length <= 20 && OK.test(label)) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) el.click();
      }
    }
  }).catch(() => {});
}

/** How much is drawn on the screen: the spread of an edge filter (blank or loading screens ≈ 0). */
async function detail(png) {
  const { channels } = await sharp(png).greyscale().resize(720, 450)
    .convolve({ width: 3, height: 3, kernel: [0, -1, 0, -1, 4, -1, 0, -1, 0], offset: 128 }).stats();
  return channels[0].stdev;
}

async function capture(browser, site) {
  const page = await browser.newPage();
  try {
    await page.setExtraHTTPHeaders({ "Accept-Language": "ja,en-US;q=0.8,en;q=0.6" });
    await page.setViewport({ width: 1440, height: 900 });
    let res;
    try {
      res = await page.goto(site.url, { waitUntil: "load", timeout: 45000 });
    } catch (e) {
      // a page that keeps loading forever still counts if it has shown something
      if (!/timeout/i.test(e.message)) throw e;
    }
    const status = res?.status() ?? 0;
    if (status === 403 || status === 429) return { ok: false, blocked: true, error: `HTTP ${status} (refuses automated browsers)` };
    if (status >= 400) throw new Error(`HTTP ${status}`);
    await new Promise((r) => setTimeout(r, WAIT_MS));   // 10 seconds after the page has loaded
    await closeOverlays(page);
    await page.evaluate(() => scrollTo(0, 0)).catch(() => {});
    await new Promise((r) => setTimeout(r, 800));
    const title = await page.title().catch(() => "");
    if (BAD_TITLE.test(title)) return { ok: false, blocked: /moment|お待ち|denied|attention|checkpoint|captcha|human|checking/i.test(title), error: `error page: ${title}` };
    const text = await page.evaluate(() => (document.body?.innerText || "").trim().length).catch(() => 0);
    let png = await page.screenshot({ type: "png" });
    if (patient) {
      let best = await detail(png);
      for (let t = WAIT_MS; t < 40000; t += 3000) {
        await new Promise((r) => setTimeout(r, 3000));
        await closeOverlays(page);
        const next = await page.screenshot({ type: "png" });
        const sc = await detail(next);
        if (sc > best * 1.05) { png = next; best = sc; }
      }
    }
    const { channels } = await sharp(png).stats();
    const contrast = channels.slice(0, 3).reduce((a, c) => a + c.stdev, 0) / 3;
    if (contrast < 4 && text < 5) throw new Error("blank page");
    if (patient && (await detail(png)) < 2.2) throw new Error("still loading / no content after 40 s");
    await sharp(png).resize(960, 600, { fit: "cover", position: "top" }).webp({ quality: 76 }).toFile(join(TMP, `${site.slug}.webp`));
    return { ok: true, status, title, contrast: Math.round(contrast) };
  } catch (e) {
    return { ok: false, error: String(e.message ?? e).slice(0, 160) };
  } finally {
    await page.close().catch(() => {});
  }
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  protocolTimeout: 120000,
  args: ["--hide-scrollbars", "--no-first-run", "--mute-audio",
    ...(process.env.CAPTURE_NOGL ? [] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])],
});
const results = {};
let done = 0;
const queue = [...todo];
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) {
    const site = queue.shift();
    const r = await capture(browser, site);
    results[site.slug] = { url: site.url, ...r };
    done += 1;
    console.log(`[${done}/${todo.length}] ${r.ok ? "ok" : "NG"} ${site.url} ${r.ok ? "" : r.error}`);
  }
}));
await browser.close();

// apply: real screenshots in, unreachable sites out
for (const site of data.sites) {
  const r = results[site.slug];
  if (!r) continue;
  if (r.ok) {
    await rename(join(TMP, `${site.slug}.webp`), join(OUT, `${site.slug}.webp`));
    site.ok = true;
    site.image = `/images/sites/${site.slug}.webp`;
    delete site.generated;
    if (r.title && !site.titleOverride && (!site.rawTitle || site.generated)) site.rawTitle = r.title;
  } else if (r.blocked && !site.generated && site.image && existsSync(join(OUT, `${site.slug}.webp`))) {
    // the site opens for people but refuses automated browsers: keep its earlier real screenshot
    site.ok = true;
  } else {
    // could not be opened (or only a placeholder exists): left out of the portfolio
    site.ok = false;
    site.image = null;
    delete site.generated;
  }
}
await writeFile(DATA, JSON.stringify(data, null, 2) + "\n");
const prev = existsSync(LOG) && !only.size ? {} : existsSync(LOG) ? JSON.parse(await readFile(LOG, "utf8")) : {};
await writeFile(LOG, JSON.stringify({ ...prev, ...results }, null, 2) + "\n");
await rm(TMP, { recursive: true, force: true });
const ng = Object.entries(results).filter(([, r]) => !r.ok);
console.log(`\nDone. ${todo.length - ng.length} captured, ${ng.length} could not be opened.`);
for (const [slug, r] of ng) console.log("  NG", slug, r.url, r.error);
