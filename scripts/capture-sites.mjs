/**
 * Captures the top screen of every site listed in scripts/site-works.txt.
 *
 *   npm run capture            capture only sites without an image yet
 *   npm run capture -- --all   re-capture everything
 *   npm run capture -- --retry re-capture only entries that failed last time
 *
 * Output:
 *   public/images/sites/<slug>.webp          960×600 screenshot (first view)
 *   src/content/siteWorks.generated.json     list + page titles, read by the site
 *
 * Needs Google Chrome installed (set CHROME_PATH to override the location).
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LIST = join(ROOT, "scripts", "site-works.txt");
const OUT_DIR = join(ROOT, "public", "images", "sites");
const DATA = join(ROOT, "src", "content", "siteWorks.generated.json");
const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : process.platform === "darwin"
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : "/usr/bin/google-chrome");

const VIEW = { width: 1440, height: 900 };
const SHOT = { width: 960, height: 600 };
const CONCURRENCY = Number(process.env.CAPTURE_CONCURRENCY) || 6;

/**
 * Titles of bot-check and error pages. Some sites block automated visits;
 * a screenshot of the block page is worse than none, so those cards fall
 * back to a placeholder. Add a real screenshot by hand if you want one:
 * save it as public/images/sites/<slug>.webp and set "image" in the JSON.
 */
const BAD_TITLE =
  /just a moment|しばらくお待ち|access denied|attention required|forbidden|^403|^404|not found|request could not be satisfied|security checkpoint|ページが見つかりません|captcha|confirm you are human|checking your browser|connection timed out|web server is down|bad gateway|service unavailable/i;

const all = process.argv.includes("--all");
/** --only=slug1,slug2 (or --only=@file.txt): re-capture just these entries. */
const onlyArg = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const only = onlyArg
  ? new Set((onlyArg.startsWith("@") ? (await readFile(onlyArg.slice(1), "utf8")).split(/\s+/) : onlyArg.split(",")).filter(Boolean))
  : null;
const retry = process.argv.includes("--retry");
/** Re-capture screenshots that came out (nearly) blank, waiting longer for intro animations. */
const fixBlank = process.argv.includes("--fix-blank");
const SETTLE_MS = Number(process.env.CAPTURE_SETTLE_MS) || (fixBlank || retry || only ? 7000 : 2500);

/**
 * Close what covers the first screen: cookie/consent banners, region pop-ups,
 * newsletter modals. Clicks an obvious accept/close button first, then hides
 * any remaining fixed overlay that covers a large part of the viewport.
 */
async function clearOverlays(page) {
  await page.keyboard.press("Escape").catch(() => {});
  await page
    .evaluate(() => {
      const OK = /^(同意|同意する|同意して閉じる|すべて(を)?許可|すべて(を)?受け入れる|許可する|OK|閉じる|×|✕|Accept( all)?( cookies)?|Allow all|Agree|I agree|Got it|Close|Continue( to shop)?|はい|確認しました)$/i;
      for (const el of document.querySelectorAll("button, a, [role=button], input[type=button], input[type=submit]")) {
        const label = (el.innerText || el.value || el.getAttribute("aria-label") || "").trim();
        // never press a menu toggle (some hamburger buttons carry a hidden "Close" label)
        const what = `${el.className} ${el.id} ${el.getAttribute("aria-label") ?? ""} ${el.getAttribute("aria-controls") ?? ""}`;
        if (el.getAttribute("aria-expanded") === "false" || /hamburger|menu|nav|drawer|toggle|メニュー|開く/i.test(what)) continue;
        if (label && label.length <= 24 && OK.test(label)) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) el.click();
        }
      }
      const vw = innerWidth, vh = innerHeight;
      const COVER = /cookie|consent|onetrust|cookiebot|gdpr|privacy|modal|popup|overlay|dialog|newsletter/i;
      for (const el of document.querySelectorAll("body *")) {
        const cs = getComputedStyle(el);
        if (cs.position !== "fixed") continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 1 && r.height < vh * 0.22) continue; // a header bar
        const area = (Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))) / (vw * vh);
        const tag = `${el.id} ${typeof el.className === "string" ? el.className : ""}`;
        if ((COVER.test(tag) && area > 0.04) || (area > 0.5 && +cs.zIndex > 50 && el.tagName !== "HEADER")) {
          el.style.setProperty("display", "none", "important");
        }
      }
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    })
    .catch(() => {});
}

/** True while the page still shows a loading screen. */
async function stillLoading(page) {
  return page
    .evaluate(() => {
      const text = (document.body?.innerText || "").slice(0, 400).trim();
      return /now loading|^loading|読み込み中/i.test(text) || text.length < 2;
    })
    .catch(() => false);
}

/** Mean per-channel standard deviation: near 0 means a blank or single-colour shot. */
async function flatness(input) {
  const { channels } = await sharp(input).stats();
  return channels.slice(0, 3).reduce((sum, c) => sum + c.stdev, 0) / 3;
}

/* ── Parse the list ─────────────────────────────────────────── */
function parseList(text) {
  const entries = [];
  const seen = new Set();
  let category = null;
  let sub = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const cat = line.match(/^■\s*(\d+)\.\s*(.+)$/);
    if (cat) {
      category = { no: Number(cat[1]), name: cat[2].trim() };
      sub = null;
      continue;
    }
    const subMatch = line.match(/^【(.+)】$/);
    if (subMatch) {
      sub = subMatch[1];
      continue;
    }
    const url = line.match(/^(https?:\/\/\S+)/)?.[1];
    if (!url || !category) continue;
    const note = line.slice(url.length).trim().replace(/^（|）$/g, "") || undefined;
    const u = new URL(url);
    const key = (u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, "") + u.search).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const slug = key
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
    entries.push({ slug, url, category: category.no, categoryName: category.name, sub, note });
  }
  return entries;
}

/* ── Clean a <title> into a short card title ─────────────────── */
function cleanTitle(title, url) {
  const host = new URL(url).host.replace(/^www\./, "");
  if (!title) return host;
  let t = title.replace(/\s+/g, " ").trim();
  // Keep the most specific segment: before the first common separator,
  // unless that leaves something too short to mean anything.
  const parts = t.split(/\s*[|｜]\s*|\s+[-–—]\s+|\s*／\s*/).filter(Boolean);
  if (parts.length > 1 && parts[0].length >= 4) t = parts[0];
  if (t.length > 48) t = t.slice(0, 47) + "…";
  return t || host;
}

/* ── Capture one entry ───────────────────────────────────────── */
async function capture(browser, entry) {
  const page = await browser.newPage();
  try {
    await page.setViewport(VIEW);
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    );
    await page.setExtraHTTPHeaders({ "Accept-Language": "ja,en;q=0.8" });
    const res = await page.goto(entry.url, { waitUntil: "load", timeout: 60000 }).catch(async (e) => {
      // Some sites never fire "load" (endless trackers); carry on if the page is there.
      if (!(await page.evaluate(() => document.body?.innerText.length ?? 0).catch(() => 0))) throw e;
      return null;
    });
    await page.waitForNetworkIdle({ idleTime: 1200, timeout: 14000 }).catch(() => {});
    // Walk down the page and back so lazy images and scroll-in effects load, then wait for every
    // image and web font in the first screen to finish, and for sliders / intro animations to settle.
    await page
      .evaluate(async () => {
        const step = innerHeight * 0.8;
        for (let y = 0; y < Math.min(document.body.scrollHeight, innerHeight * 4); y += step) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 250));
        }
        scrollTo(0, 0);
      })
      .catch(() => {});
    await page.waitForNetworkIdle({ idleTime: 1200, timeout: 10000 }).catch(() => {});
    await page
      .evaluate(async () => {
        await document.fonts?.ready;
        const inView = [...document.images].filter((img) => img.getBoundingClientRect().top < innerHeight);
        await Promise.race([
          Promise.all(inView.map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })))),
          new Promise((r) => setTimeout(r, 15000)),
        ]);
      })
      .catch(() => {});
    await new Promise((r) => setTimeout(r, SETTLE_MS)); // let opening animations and the first slide settle
    // Some first screens only appear after the visitor moves or scrolls a little.
    // Move the pointer, but only along the bottom-right corner: hovering the middle of the page
    // opens mega-menus and dropdowns on some sites and hides the real first screen.
    await page.mouse.move(1430, 880).catch(() => {});
    await page.mouse.move(1436, 892, { steps: 4 }).catch(() => {});
    await page.evaluate(() => window.scrollTo(0, 240)).catch(() => {});
    await new Promise((r) => setTimeout(r, 900));
    await clearOverlays(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 1200));
    const title = await page.title().catch(() => "");
    if (BAD_TITLE.test(title)) throw new Error(`blocked or error page: ${title}`);
    let png = await page.screenshot({ type: "png" });
    // Loading screens and intro animations: wait and try again, up to ~20s more.
    for (let i = 0; i < 4 && ((await flatness(png)) < 14 || (await stillLoading(page))); i++) {
      await new Promise((r) => setTimeout(r, 5000));
      await clearOverlays(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      png = await page.screenshot({ type: "png" });
    }
    // Sliders and intro overlays fade in and out: take a few more shots a moment apart and
    // keep the clearest one (highest contrast), so the card never shows a half-faded frame.
    let best = await flatness(png);
    for (let i = 0; i < 2; i++) {
      await new Promise((r) => setTimeout(r, 2200));
      const next = await page.screenshot({ type: "png" });
      const score = await flatness(next);
      if (score > best * 1.04) { png = next; best = score; }
    }
    if (best < 3) throw new Error("blank screen after load");
    await sharp(png)
      .resize(SHOT.width, SHOT.height, { fit: "cover", position: "top" })
      .webp({ quality: 74 })
      .toFile(join(OUT_DIR, `${entry.slug}.webp`));
    return { ok: true, status: res?.status() ?? 0, rawTitle: title, title: cleanTitle(title, entry.url) };
  } catch (error) {
    if (!only) await rm(join(OUT_DIR, `${entry.slug}.webp`), { force: true }); // keep the old shot when re-doing
    return { ok: false, error: String(error.message ?? error).slice(0, 160), title: cleanTitle("", entry.url), rawTitle: "" };
  } finally {
    await page.close().catch(() => {});
  }
}

/* ── Main ────────────────────────────────────────────────────── */
await mkdir(OUT_DIR, { recursive: true });
const entries = parseList(await readFile(LIST, "utf8"));
const previous = existsSync(DATA) ? JSON.parse(await readFile(DATA, "utf8")) : { sites: [] };
const prevBySlug = new Map(previous.sites.map((s) => [s.slug, s]));

const blank = new Set();
if (fixBlank) {
  for (const e of entries) {
    const file = join(OUT_DIR, `${e.slug}.webp`);
    if (existsSync(file) && (await flatness(file)) < 12) blank.add(e.slug);
  }
}
const todo = entries.filter((e) => {
  const prev = prevBySlug.get(e.slug);
  if (only) return only.has(e.slug);
  if (fixBlank) return blank.has(e.slug);
  if (all) return true;
  if (retry) return prev && !prev.ok;
  return !prev || !existsSync(join(OUT_DIR, `${e.slug}.webp`)) && prev.ok !== false;
});
console.log(`${entries.length} sites listed, capturing ${todo.length}…`);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    "--hide-scrollbars", "--no-first-run", "--disable-notifications", "--mute-audio",
    // CAPTURE_GPU=1: software WebGL, for sites that draw their first screen with WebGL
    ...(process.env.CAPTURE_GPU ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : []),
  ],
});
const results = new Map();
let done = 0;
const queue = [...todo];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) {
      const entry = queue.shift();
      const r = await capture(browser, entry);
      results.set(entry.slug, r);
      done += 1;
      console.log(`[${done}/${todo.length}] ${r.ok ? "ok " : "NG "} ${entry.url}  ${r.ok ? r.title : r.error}`);
    }
  }),
);
await browser.close();

const sites = entries.map((e) => {
  const prev = prevBySlug.get(e.slug) ?? {};
  const r = results.get(e.slug) ?? {};
  const merged = { ...e, ...prev, ...e, ...r };
  // A manual title override in the JSON (titleOverride) always wins.
  return {
    slug: e.slug,
    url: e.url,
    category: e.category,
    categoryName: e.categoryName,
    sub: e.sub ?? null,
    note: e.note ?? null,
    title: merged.titleOverride ?? merged.title ?? new URL(e.url).host,
    // A Package-style card stays marked as generated until a real screenshot replaces it.
    ...(prev.generated && !r.ok ? { generated: true } : {}),
    ...(merged.titleOverride ? { titleOverride: merged.titleOverride } : {}),
    rawTitle: merged.rawTitle ?? "",
    ok: merged.ok ?? existsSync(join(OUT_DIR, `${e.slug}.webp`)),
    image: existsSync(join(OUT_DIR, `${e.slug}.webp`)) ? `/images/sites/${e.slug}.webp` : null,
  };
});
await writeFile(DATA, JSON.stringify({ generatedAt: new Date().toISOString(), sites }, null, 2) + "\n");
const failed = sites.filter((s) => !s.image);
console.log(`\nDone. ${sites.length - failed.length} with screenshots, ${failed.length} without.`);
for (const f of failed) console.log("  no image:", f.url);
