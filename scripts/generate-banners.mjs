/**
 * 料金カードのバナー（1600×900）を作ります。 npm run banners
 *
 *   public/images/services/<slug>.webp   サービスごとのバナー
 *   public/images/hero/person.webp       ヒーロー画像（サンプル画像をそのまま）
 *   public/images/avatar.webp            ヘッダーのアイコン
 *
 * 人物は public/Package の画像に写っている同じ女性を、サービスごとに
 * 違う服装・ポーズで切り抜いて使います（scripts/person-art.mjs の POSES）。
 * 人物は背景を切り抜いた PNG（scripts/person-cut/、python scripts/cut-person.py で作成）を
 * 大きく配置し、白いフチ取りと後光で際立たせます。サービス名と料金はカードの大きさでも読めるサイズです。
 * 形式は参考画像に合わせた4種類（LOOKS）：pastel / luxe / strategy / app
 *
 * 料金・納期は src/content/services.json から入るので、カードと食い違いません。
 * 一部だけ作り直す： npm run banners -- wordpress shopify
 * 自分で用意した人物画像を使う： public/images/services/person/<slug>.png（背景透過）
 */
import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { FIT_SCRIPT, FONTS_LINK, ROOT, closeBrowser, esc, render } from "./person-art.mjs";

const OUT = join(ROOT, "public", "images");
const services = JSON.parse(await readFile(join(ROOT, "src", "content", "services.json"), "utf8"));

/** Format and pose per service. Repeated poses are mirrored and framed tighter. */
/**
 * Pose per service. The 15 poses of the same woman are each used once in the
 * first five rows; the last two rows reuse six of them mirrored, never twice
 * in the same row.
 */
const PLAN = {
  wordpress: ["blueshirt"], "seo-lp": ["cardigan"], shopify: ["ec"],
  framer: ["strategy"], "vue-ai-site": ["floral"], makeshop: ["pinkjacket"],
  nextjs: ["sys1"], "mobile-app": ["android"], matching: ["call"],
  "salesforce-kintone": ["ai"], "desktop-app": ["sys2"], "rag-chatbot": ["thinking"],
  "llm-app": ["sys2", { flip: true }], "mail-bot": ["call", { flip: true }], "realestate-notify": ["bed"],
  scraping: ["floral", { flip: true }], "ai-consulting": ["blazer", { flip: true }], security: ["strategy", { flip: true }],
  "server-migration": ["sys1", { flip: true }], "debug-review": ["thinking", { flip: true }], devops: ["android", { flip: true }],
};

/** One colour look per row of three cards (the price list is three columns wide). */
const ROW_LOOKS = ["pastel", "luxe", "app", "strategy", "teal", "sunset", "wine"];

/** Title in two lines; [accent, main]. The accent line gets the highlight treatment. */
const TITLE = {
  wordpress: ["WordPress", "サイト制作"],
  "seo-lp": ["SEOに強い", "HP・LP制作"],
  shopify: ["Shopify", "ネットショップ制作"],
  framer: ["Framerで", "HP・LP制作"],
  "vue-ai-site": ["Vue.js×AI", "集客サイト制作"],
  makeshop: ["メイクショップ", "ベーシック終了対策"],
  nextjs: ["React・Next.js", "Web開発"],
  "mobile-app": ["スマホアプリ・", "モバイル開発"],
  matching: ["マッチング", "システム開発"],
  "salesforce-kintone": ["Salesforce・", "kintone連携"],
  "desktop-app": ["デスクトップ", "アプリ開発"],
  "rag-chatbot": ["資料から答える", "AIチャットボット"],
  "llm-app": ["生成AIで", "業務を自動化"],
  "mail-bot": ["問い合わせメール", "AIで自動仕分け"],
  "realestate-notify": ["不動産の新着", "AIが毎朝お届け"],
  scraping: ["毎日のコピペ", "作業をなくす"],
  "ai-consulting": ["生成AIを", "現場に定着"],
  security: ["中小企業の", "セキュリティ対策"],
  "server-migration": ["サーバー", "移行・構築"],
  "debug-review": ["バグ修正・", "コードレビュー"],
  devops: ["デプロイ自動化", "CI/CD構築"],
};

/** Short catch line (ribbon) and three feature bubbles per service. */
const COPY = {
  wordpress: ["自社で更新できるホームページを", [["phone", "スマホ対応"], ["pencil", "更新しやすい"], ["search", "SEOに配慮"]]],
  "seo-lp": ["動きのあるデザインを、速く", [["target", "成果につながる"], ["phone", "スマホで速い"], ["search", "検索に強い"]]],
  shopify: ["売れる仕組みをつくる", [["cart", "買いやすい"], ["phone", "スマホ対応"], ["search", "見つかりやすい"]]],
  framer: ["スクロールで動く、印象に残るサイト", [["sparkles", "動きのある演出"], ["pencil", "ノーコード更新"], ["rocket", "最短7日"]]],
  "vue-ai-site": ["集客とAIチャットをひとつに", [["search", "SEO対策"], ["chat", "AIチャット"], ["check", "動作確認つき"]]],
  makeshop: ["今の見た目のまま、新モードへ", [["shield", "見た目そのまま"], ["cart", "売上を止めない"], ["check", "移行後も安心"]]],
  nextjs: ["設計から公開後まで一人で担当", [["code", "高速なWeb"], ["users", "会員システム"], ["shield", "公開後も保守"]]],
  "mobile-app": ["iPhone・Android 両方に対応", [["phone", "iOS / Android"], ["code", "設計から開発"], ["rocket", "ストア公開"]]],
  matching: ["検索・おすすめ・決済まで", [["search", "検索"], ["sparkles", "AIおすすめ"], ["shield", "本人確認・決済"]]],
  "salesforce-kintone": ["二重入力をなくして、業務をつなぐ", [["cloud", "API連携"], ["gear", "自動化"], ["chart", "データ一元化"]]],
  "desktop-app": ["Excel・Accessの置き換えに", [["monitor", "Windows / Mac"], ["gear", "機器連携"], ["chart", "業務効率化"]]],
  "rag-chatbot": ["御社の資料をもとに答えるAI", [["chat", "24時間回答"], ["search", "出典を表示"], ["shield", "社内データ安全"]]],
  "llm-app": ["ChatGPT・Claudeで社内ツールを", [["sparkles", "AIエージェント"], ["gear", "業務自動化"], ["chart", "時間を削減"]]],
  "mail-bot": ["急ぎのメールを見逃さない", [["mail", "自動で仕分け"], ["chat", "Slack・LINE通知"], ["check", "対応漏れ防止"]]],
  "realestate-notify": ["条件に合う物件だけをお届け", [["home", "新着物件"], ["sparkles", "AIが判定"], ["chat", "LINE・メール"]]],
  scraping: ["Webの情報を自動で集めて整える", [["search", "自動収集"], ["chart", "Excel・CSV"], ["calendar", "毎日自動"]]],
  "ai-consulting": ["業務の洗い出しから定着まで", [["users", "現場に寄り添う"], ["sparkles", "AI活用"], ["chart", "効果を測定"]]],
  security: ["弱いところを見つけて直す", [["shield", "診断"], ["search", "優先順位"], ["check", "対策まで"]]],
  "server-migration": ["止まる時間をできるだけ短く", [["server", "AWS・VPS"], ["cloud", "移行代行"], ["shield", "安全に移行"]]],
  "debug-review": ["原因をつかんでから直す", [["bug", "バグ修正"], ["code", "レビュー"], ["check", "テスト"]]],
  devops: ["公開作業をボタンひとつに", [["rocket", "自動デプロイ"], ["gear", "GitHub Actions"], ["cloud", "Docker化"]]],
};

const yen = (n) => n.toLocaleString("ja-JP");

/**
 * Seven looks, one per row of cards (from the Package images). Every banner uses the same layout,
 * built to read at card size: the woman cut out large on the right with a
 * white outline and a halo, a big two-line title, and a big price.
 */
const LOOKS = {
  pastel: {
    bg: "radial-gradient(ellipse 60% 70% at 18% 30%,#fff 0%,#fff0 70%),linear-gradient(115deg,#fff2f8 0%,#fbe6f4 40%,#efe6ff 75%,#e6eeff 100%)",
    halo: "radial-gradient(circle at 50% 45%,#fff 0%,#ffe1ef 45%,#f6c6ff 75%,#f6c6ff00 76%)",
    ring: "#ff8cc0", glow: "#ff7eb6",
    head: "'Zen Maru Gothic'", t1: "linear-gradient(100deg,#ff3f8e 0%,#ff6fae 45%,#a95cff 100%)", t2: "#4a2b48",
    mark: "#ffe36e", script: ["Let's Create!", "'Dancing Script'", "#ff5fa2"],
    ribbon: "linear-gradient(90deg,#ff7eb6,#c77dff)",
    price: { bg: "linear-gradient(135deg,#ff4f9a,#c060ff)", ink: "#fff", sub: "#fff3b0" },
    motif: "petal",
  },
  luxe: {
    bg: "radial-gradient(ellipse 55% 75% at 18% 35%,#fff 0%,#fff0 75%),linear-gradient(120deg,#fffaf0 0%,#f5f1ff 45%,#e8efff 100%)",
    halo: "radial-gradient(circle at 50% 45%,#fff 0%,#fdf3dc 40%,#e9dcff 74%,#e9dcff00 75%)",
    ring: "#d7a948", glow: "#c99a3e",
    head: "'Shippori Mincho B1'", t1: "linear-gradient(100deg,#13206b 0%,#3a3fb4 50%,#8a52d6 100%)", t2: "#1b2352",
    mark: null, script: ["Your Business Growth", "'Great Vibes'", "#b8862b"],
    ribbon: "linear-gradient(90deg,#9c6b1e,#d7a948 40%,#f3d58a 60%,#c08a2d)",
    price: { bg: "linear-gradient(135deg,#0c1a52,#24308a)", ink: "#f6d98c", sub: "#fff", border: "linear-gradient(135deg,#9c6b1e,#f3d58a,#b07d25)" },
    motif: "spark",
  },
  strategy: {
    bg: "radial-gradient(ellipse 55% 70% at 18% 40%,#fff 0%,#fff0 75%),linear-gradient(115deg,#f7f8ff 0%,#eceffe 40%,#e3eaff 75%,#eee4ff 100%)",
    halo: "radial-gradient(circle at 50% 45%,#fff 0%,#e3ecff 45%,#d9ccff 74%,#d9ccff00 75%)",
    ring: "#5b7dff", glow: "#4d6dff",
    head: "'Noto Sans JP'", t1: "linear-gradient(100deg,#0f4fe6 0%,#3f8bff 55%,#7a5cff 100%)", t2: "#0f1f5c",
    mark: null, script: ["Design × Strategy", "'Great Vibes'", "#b8862b"], skew: true,
    ribbon: "linear-gradient(90deg,#1640c9,#3d6bff 60%,#8a63ff)",
    price: { bg: "linear-gradient(135deg,#fff,#f3f0ff)", ink: "#1646e0", sub: "#1b2a6b", border: "linear-gradient(135deg,#b8862b,#f6dc95,#b07d25)" },
    motif: "streak",
  },
  app: {
    bg: "radial-gradient(ellipse 55% 70% at 18% 40%,#fff 0%,#fff0 75%),linear-gradient(120deg,#f3f8ff 0%,#e4eeff 45%,#ebe4ff 100%)",
    halo: "radial-gradient(circle at 50% 45%,#fff 0%,#dcebff 45%,#cdd6ff 74%,#cdd6ff00 75%)",
    ring: "#3b6dff", glow: "#3b5bff",
    head: "'Noto Sans JP'", t1: "linear-gradient(100deg,#0b1c55,#1b2f7a)", t2grad: "linear-gradient(100deg,#1d5cf5 0%,#4c6cff 45%,#8a4dff 100%)",
    mark: null, script: ["Build Your App", "'Dancing Script'", "#4c6cff"],
    ribbon: "linear-gradient(90deg,#1d4ff0,#6b46f5)",
    price: { bg: "linear-gradient(135deg,#0a1a56,#3a1f8f)", ink: "#ffd84a", sub: "#fff" },
    motif: "wave",
  },
  teal: {
    bg: "radial-gradient(ellipse 55% 70% at 18% 40%,#fff 0%,#fff0 75%),linear-gradient(120deg,#effcf9 0%,#e0f6f1 45%,#e3efff 100%)",
    halo: "radial-gradient(circle at 50% 45%,#fff 0%,#d4f5ec 45%,#bfe6ff 74%,#bfe6ff00 75%)",
    ring: "#12b3a0", glow: "#0e9f8e",
    head: "'Noto Sans JP'", t1: "linear-gradient(100deg,#078b7c 0%,#10b6a2 50%,#2f86ff 100%)", t2: "#0b3a44",
    mark: "#b8f2e6", script: ["Smart Solutions", "'Great Vibes'", "#0e9f8e"],
    ribbon: "linear-gradient(90deg,#0aa392,#2f86ff)",
    price: { bg: "linear-gradient(135deg,#067c6f,#0f5fbf)", ink: "#fff", sub: "#c9fff4" },
    motif: "wave",
  },
  sunset: {
    bg: "radial-gradient(ellipse 55% 70% at 18% 40%,#fff 0%,#fff0 75%),linear-gradient(120deg,#fff6ee 0%,#ffeadf 45%,#ffe6ef 100%)",
    halo: "radial-gradient(circle at 50% 45%,#fff 0%,#ffe2cc 45%,#ffd0de 74%,#ffd0de00 75%)",
    ring: "#ff8a4c", glow: "#f06a2f",
    head: "'Zen Maru Gothic'", t1: "linear-gradient(100deg,#f0561f 0%,#ff8a3d 50%,#ff4f86 100%)", t2: "#4a2416",
    mark: "#ffe08a", script: ["Your Success", "'Dancing Script'", "#f0561f"],
    ribbon: "linear-gradient(90deg,#ff7a3d,#ff4f86)",
    price: { bg: "linear-gradient(135deg,#f0561f,#e83f7a)", ink: "#fff", sub: "#fff1c2" },
    motif: "spark",
  },
  wine: {
    bg: "radial-gradient(ellipse 55% 75% at 18% 35%,#fff 0%,#fff0 75%),linear-gradient(120deg,#fff5f6 0%,#f8e8ef 45%,#efe8f8 100%)",
    halo: "radial-gradient(circle at 50% 45%,#fff 0%,#f9dbe4 42%,#e6d4f2 74%,#e6d4f200 75%)",
    ring: "#c23a64", glow: "#a8244f",
    head: "'Shippori Mincho B1'", t1: "linear-gradient(100deg,#8e1340 0%,#c23a64 50%,#7a3cc2 100%)", t2: "#3a1024",
    mark: null, script: ["Quality & Trust", "'Great Vibes'", "#b8862b"],
    ribbon: "linear-gradient(90deg,#8e1340,#c23a64 60%,#d9a441)",
    price: { bg: "linear-gradient(135deg,#5c0b2a,#8e1340)", ink: "#f6d98c", sub: "#fff", border: "linear-gradient(135deg,#9c6b1e,#f3d58a,#b07d25)" },
    motif: "petal",
  },
};

function motifs(kind) {
  if (kind === "petal")
    return [...Array(10)].map((_, i) => `<span class="petal" style="left:${60 + ((i * 167) % 1500)}px;top:${30 + ((i * 97) % 800)}px;transform:rotate(${i * 47}deg) scale(${0.7 + (i % 3) * 0.3})"></span>`).join("");
  if (kind === "spark")
    return [...Array(14)].map((_, i) => `<span class="spark" style="left:${50 + ((i * 151) % 1500)}px;top:${30 + ((i * 89) % 820)}px;opacity:${0.35 + (i % 3) * 0.22}"></span>`).join("");
  if (kind === "streak")
    return [...Array(6)].map((_, i) => `<span class="streak" style="left:${-100 + i * 300}px;top:${120 + i * 120}px;width:${380 + (i % 3) * 140}px;opacity:${0.4 + (i % 2) * 0.3}"></span>`).join("");
  return [0, 1, 2].map((i) => `<span class="wave" style="top:${560 + i * 70}px"></span>`).join("");
}

function design(s, ctx) {
  const L = LOOKS[ctx.kind];
  const [a, m] = ctx.title;
  const P = ctx.person;
  const pr = L.price;
  const CW = Math.min(820, P.left - 100); // copy column ends where the woman begins
  const t2style = L.t2grad
    ? `background:${L.t2grad};-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 5px 0 #fff) drop-shadow(0 14px 22px #0002)`
    : `color:${L.t2};text-shadow:0 5px 0 #fff,0 0 26px #fff`;
  const css = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1600px;height:900px;overflow:hidden}
body{position:relative;font-family:'Noto Sans JP',sans-serif;-webkit-font-smoothing:antialiased;background:${L.bg}}
.petal{position:absolute;width:30px;height:20px;border-radius:60% 0;background:#ffc3de;opacity:.85}
.spark{position:absolute;width:12px;height:12px;background:#f3d58a;transform:rotate(45deg);box-shadow:0 0 14px #f3d58a}
.streak{position:absolute;height:3px;border-radius:3px;background:linear-gradient(90deg,#fff0,#b9a4ff,#fff0);transform:rotate(-14deg)}
.wave{position:absolute;left:-200px;right:-200px;height:280px;border-radius:50%;border-top:3px solid #8fb4ff;opacity:.5}
.halo{position:absolute;left:${P.cx - 400}px;top:${P.haloTop}px;width:800px;height:800px;border-radius:50%;background:${L.halo}}
.ring{position:absolute;left:${P.cx - 360}px;top:${P.haloTop + 40}px;width:720px;height:720px;border-radius:50%;border:4px dashed ${L.ring};opacity:.55}
.ring2{position:absolute;left:${P.cx - 430}px;top:${P.haloTop - 30}px;width:860px;height:860px;border-radius:50%;border:2px solid ${L.ring};opacity:.3}
.person{position:absolute;left:${P.left}px;top:${P.top}px;width:${P.w}px;height:${P.h}px;z-index:2;
  filter:drop-shadow(-5px 0 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(-14px 0 30px ${L.glow}66)}
.person img{width:100%;height:100%;display:block;${P.flip ? "transform:scaleX(-1);" : ""}}
.script{position:absolute;z-index:4;left:96px;bottom:292px;font-family:${L.script[1]};font-size:66px;line-height:1.2;color:${L.script[2]};transform:rotate(-5deg);transform-origin:left;white-space:nowrap;text-shadow:0 3px 0 #fff,0 0 18px #fff}
.copy{position:absolute;left:70px;top:90px;width:${CW}px;z-index:4}
.ribbon{display:inline-block;overflow:hidden;text-overflow:ellipsis;align-items:center;gap:12px;padding:12px 30px;border-radius:999px;background:${L.ribbon};color:#fff;font-weight:900;font-size:34px;font-family:${L.head};box-shadow:0 12px 26px -12px ${L.glow};white-space:nowrap;max-width:${CW}px}
.title{display:flex;flex-direction:column;margin-top:26px;${L.skew ? "transform:skewX(-7deg);transform-origin:left;" : ""}}
.title span{display:block;white-space:nowrap;max-width:${CW}px;line-height:1.1;font-family:${L.head};font-weight:900;letter-spacing:-.02em}
.t1{font-size:128px;background:${L.t1};-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 5px 0 #fff) drop-shadow(0 14px 22px #0002)}
.t2{font-size:116px;${t2style}}
.t2 mark{background:linear-gradient(transparent 62%,${L.mark ?? "transparent"} 62%,${L.mark ?? "transparent"} 92%,transparent 92%);color:inherit;padding:0 4px}
.price{position:absolute;left:70px;bottom:62px;z-index:5;display:flex;align-items:center;gap:28px;padding:22px 44px 22px 36px;border-radius:30px;
  background:${pr.border ? `${pr.bg} padding-box,${pr.border} border-box` : pr.bg};border:${pr.border ? "7px solid transparent" : "0"};
  box-shadow:0 0 0 8px #ffffffcc,0 30px 50px -20px ${L.glow}cc}
.price .lab{display:flex;align-items:center;justify-content:center;width:120px;height:120px;flex:none;border-radius:50%;background:#ffffff26;border:3px solid ${pr.sub};color:${pr.sub};font-weight:900;font-size:36px}
.price .num{font-family:'Noto Sans JP';font-weight:900;font-size:${s.price >= 100000 ? 124 : 136}px;line-height:1;letter-spacing:-.03em;color:${pr.ink};white-space:nowrap}
.price .num i{font-style:normal;font-size:56px;margin-left:6px}
.price .days{margin-top:8px;color:${pr.sub};font-weight:700;font-size:34px;white-space:nowrap}
`;
  const html = `
${motifs(L.motif)}
<span class="ring2"></span><span class="halo"></span><span class="ring"></span>
<div class="person"><img src="${P.uri}"></div>
<p class="script">${esc(L.script[0])}</p>
<div class="copy">
  <span class="ribbon">${esc(ctx.catch)}</span>
  <h1 class="title"><span class="t1" data-fit="64">${esc(a)}</span><span class="t2" data-fit="60">${L.mark ? `<mark>${esc(m)}</mark>` : esc(m)}</span></h1>
</div>
<div class="price"><span class="lab">料金</span><div><p class="num">${yen(s.price)}<i>円〜</i></p><p class="days">納期 ${s.days}日〜 ／ 3プランから選べます</p></div></div>`;
  return { css, html };
}

/**
 * The woman, cut out of her background: scripts/person-cut/<pose>.png
 * (made from the Package images by scripts/cut-person.py). A file at
 * public/images/services/person/<slug>.png (transparent) overrides it.
 */
async function cutout(slug, poseId, flip) {
  let file = join(ROOT, "scripts", "person-cut", `${poseId}.png`);
  for (const ext of ["png", "webp"]) {
    const f = join(OUT, "services", "person", `${slug}.${ext}`);
    if (existsSync(f)) file = f;
  }
  const buf = await sharp(file).trim({ threshold: 0 }).png().toBuffer();
  const { width, height } = await sharp(buf).metadata();
  const aspect = width / height;
  // Waist-up, standing on the bottom edge and flush with the right edge.
  // a very wide scene (lying down with a laptop) stays clear of the price box on the left
  const maxW = aspect > 1.6 ? 760 : Infinity;
  const h = Math.min(880, Math.round((aspect > 1.2 ? 920 : 800) / aspect), Math.round(maxW / aspect));
  const w = Math.round(h * aspect);
  const left = 1600 - w;
  return {
    uri: `data:image/png;base64,${buf.toString("base64")}`,
    w, h, left, top: 900 - h, cx: left + Math.round(w / 2), haloTop: Math.max(-80, 900 - h - 70), flip,
  };
}

async function banner(s) {
  const [poseId, opts = {}] = PLAN[s.slug] ?? ["floral"];
  const kind = ROW_LOOKS[Math.floor(services.indexOf(s) / 3) % ROW_LOOKS.length];
  const person = await cutout(s.slug, poseId, !!opts.flip);
  const [catchLine] = COPY[s.slug];
  const f = design(s, { kind, title: TITLE[s.slug], person, catch: catchLine });
  const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS_LINK}"><style>${f.css}</style>${FIT_SCRIPT}</head><body>${f.html}</body></html>`;
  await render(html, join(OUT, "services", `${s.slug}.webp`), { width: 1600, height: 900, quality: 86 });
  return `${kind} / ${poseId}${opts.flip ? " (反転)" : ""}`;
}

await mkdir(join(OUT, "services", "person"), { recursive: true });
await mkdir(join(OUT, "hero"), { recursive: true });

// Hero: the whole sample image, uncropped. Avatar: her face.
const SAMPLE = join(ROOT, "public", "Webシステムサンプル画像.png");
// (skipped when the source is gone: the images made earlier are kept)
if (existsSync(SAMPLE)) {
  await sharp(SAMPLE).webp({ quality: 88 }).toFile(join(OUT, "hero", "person.webp"));
  await sharp(SAMPLE).extract({ left: 745, top: 105, width: 320, height: 320 }).resize(256, 256).webp({ quality: 86 }).toFile(join(OUT, "avatar.webp"));
}

const only = process.argv.slice(2);
for (const s of services) {
  if (only.length && !only.includes(s.slug)) continue;
  console.log("banner", s.no, s.slug, await banner(s));
}
await closeBrowser();
