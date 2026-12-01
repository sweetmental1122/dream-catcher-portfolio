/**
 * 料金カードの画像の仕上げ：scripts/scene/<slug>.png（文字とカードを取り除いた Package の画像、
 * scripts/make-service-images.py で作成）に、料金表の内容に合わせた見出しとカードを描きます。
 *
 *   npm run banners        (make-service-images.py → add-card-text.mjs)
 *   node scripts/add-card-text.mjs nextjs mail-bot     # only these
 *
 * Layers, bottom to top:
 *   1. the scene
 *   2. a soft panel on the text side (white on light scenes, navy on night scenes) that
 *      covers the areas the removed text and cards left behind, with a few light dots
 *   3. the headline (a different decorated lettering per card) and the cards
 *   4. the woman again (scripts/scene/<slug>.her.png), so nothing ever covers her
 * Output: public/images/services/<slug>.webp (1600×900)
 */
import { join } from "node:path";
import sharp from "sharp";
import { ROOT, closeBrowser, esc, icon, render } from "./person-art.mjs";

const SCENE = join(ROOT, "scripts", "scene");
const OUT = join(ROOT, "public", "images", "services");
const FONTS =
  "https://fonts.googleapis.com/css2?family=Yusei+Magic&family=Mochiy+Pop+One&family=Dela+Gothic+One&family=Kaisei+Decol:wght@700&family=Potta+One&family=Hachi+Maru+Pop&family=RocknRoll+One&family=Zen+Maru+Gothic:wght@700;900&family=Shippori+Mincho+B1:wght@600;800&family=Zen+Old+Mincho:wght@700;900&family=Yuji+Syuku&display=block";

/* ── Headline looks ───────────────────────────────────────────────────────
 * Each is a font plus a treatment; .pk marks the key words.               */
const LOOKS = {
  // round pop letters, navy with pink key words, a thick white outline
  pop: { font: "Mochiy Pop One", size: 74, css: `
    .head{color:#1f2d63;-webkit-text-stroke:12px #fff;paint-order:stroke fill;filter:drop-shadow(0 6px 10px rgba(30,40,90,.18))}
    .head .pk{color:#f2589a}` },
  // heavy display letters filled with a pink-to-violet gradient
  gradient: { font: "Dela Gothic One", size: 76, css: `
    .head span.l{background:linear-gradient(90deg,#ff5fa2,#a259ff 60%,#4f7bff);-webkit-background-clip:text;background-clip:text;color:transparent;
      filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 6px rgba(255,255,255,.9))}
    .head .pk{background:none;color:inherit}` },
  // white letters with a pink neon glow (night scenes)
  neon: { font: "Zen Maru Gothic", weight: 900, size: 78, css: `
    .head{color:#fff;text-shadow:0 0 6px #ff8fc7,0 0 16px #ff5fa2,0 0 30px rgba(255,95,162,.7)}
    .head .pk{color:#ffe1f0}` },
  // elegant serif with a gold underline
  elegant: { font: "Kaisei Decol", weight: 700, size: 74, css: `
    .head{color:#24305e;text-shadow:0 0 12px rgba(255,255,255,.95),0 0 3px #fff}
    .head .pk{color:#c2549a}
    .stroke path{stroke:#d9b45a}` },
  // each line on a pink ribbon, white letters
  ribbon: { font: "Potta One", size: 66, css: `
    .head{color:#fff;line-height:1.35}
    .head span.l{display:inline-block;padding:2px 26px 8px;margin:4px 0;background:linear-gradient(90deg,#ff6fae,#ff9ac9);
      border-radius:10px 40px 10px 40px;box-shadow:0 8px 18px rgba(240,80,150,.3)}
    .head span.l + br + span.l{background:linear-gradient(90deg,#6f7dff,#a58bff);box-shadow:0 8px 18px rgba(90,100,240,.3)}
    .head .pk{color:#fff7a8}
    .stroke{display:none}` },
  // handwritten marker with a yellow highlighter under the key words
  marker: { font: "Yusei Magic", size: 80, css: `
    .head{color:#1c2b5a;text-shadow:0 0 12px rgba(255,255,255,.95),0 0 3px #fff}
    .head .pk{color:#1c2b5a;background:linear-gradient(transparent 58%,#ffe46b 58%,#ffe46b 92%,transparent 92%)}` },
  // retro pop: colour letters with an offset shadow
  retro: { font: "RocknRoll One", size: 72, css: `
    .head{color:#ff5f9e;-webkit-text-stroke:3px #fff;paint-order:stroke fill;text-shadow:5px 5px 0 #3b4bb8}
    .head .pk{color:#ffd23f}` },
  // cute round letters, pink, with sparkles
  cute: { font: "Hachi Maru Pop", size: 70, css: `
    .head{color:#e9468d;-webkit-text-stroke:10px #fff;paint-order:stroke fill;filter:drop-shadow(0 5px 8px rgba(233,70,141,.25))}
    .head .pk{color:#7a5cff}` },
  // white serif on night scenes with a soft blue glow and a gold accent
  night: { font: "Shippori Mincho B1", weight: 800, size: 76, css: `
    .head{color:#fff;text-shadow:0 0 10px rgba(80,140,255,.8),0 2px 6px rgba(0,10,40,.6)}
    .head .pk{color:#ffd77a}
    .stroke path{stroke:#ffd77a}` },
  /* Japanese modern (system development cards): Mincho lettering, vermilion key words,
     a red seal (落款) and thin gold rules */
  wa: { font: "Shippori Mincho B1", weight: 800, size: 74, wa: true, css: `
    .head{color:#1d2a4d;letter-spacing:.04em;text-shadow:0 0 12px rgba(255,255,255,.95),0 0 3px #fff}
    .head .pk{color:#c8372d}` },
  waNight: { font: "Zen Old Mincho", weight: 900, size: 76, wa: true, css: `
    .head{color:#fff;letter-spacing:.05em;text-shadow:0 0 12px rgba(10,20,60,.8),0 2px 6px rgba(0,10,40,.6)}
    .head .pk{color:#f3c969}` },
  waBrush: { font: "Yuji Syuku", size: 78, wa: true, css: `
    .head{color:#1d2a4d;text-shadow:0 0 12px rgba(255,255,255,.95),0 0 3px #fff}
    .head .pk{color:#c8372d}` },
};

const TILES = ["#f7a8c8", "#7fb2f5", "#b49cf2", "#6fd3c4", "#f6b27a"];
// traditional colours: 藍 indigo, 朱 vermilion, 若竹 bamboo, 山吹 gold, 藤 wisteria
const WA_TILES = ["#2f4f86", "#c8372d", "#5a9a78", "#d39b2a", "#8a6bb0"];

/**
 * slug: { side, look, dark, wash (share of the width the panel covers), veil (a light layer over
 *         the whole background, 0–1, where the filled areas are on both sides), top, size,
 *         tag, head: [line, line] (<p>…</p> = key words), cards: [[icon, title, sub], …] }
 */
const CARDS = {
  wordpress: { side: "L", look: "elegant", tag: "自社で更新できるホームページを", head: ["<p>WordPress</p>で", "サイト制作"],
    cards: [["phone", "スマホ対応", "どの画面でも見やすく"], ["pencil", "更新しやすい", "お知らせ・ブログを自社で"], ["search", "SEOに配慮", "検索で見つかる構成に"]] },
  "seo-lp": { side: "L", look: "gradient", tag: "動きのあるデザインを、速く", head: ["SEOに強い", "HP・LP制作"],
    cards: [["target", "成果につながる", "問い合わせまでの導線設計"], ["phone", "スマホで速い", "表示の速さにこだわる"], ["search", "検索に強い", "内部SEOをしっかり"]] },
  shopify: { side: "L", look: "pop", tag: "売れる仕組みをつくる", head: ["<p>Shopify</p>で", "ネットショップ制作"],
    cards: [["cart", "買いやすい", "迷わない購入の流れ"], ["phone", "スマホ対応", "スマホで快適に買える"], ["search", "見つかりやすい", "商品が検索に強い"]] },
  framer: { side: "L", look: "retro", tag: "スクロールで動く、印象に残るサイト", head: ["<p>Framer</p>で", "HP・LP制作"],
    cards: [["sparkles", "動きのある演出", "スクロールで魅せる"], ["pencil", "ノーコード更新", "公開後も自社で編集"], ["rocket", "最短7日", "スピード公開"]] },
  "vue-ai-site": { side: "L", look: "cute", tag: "集客とAIチャットをひとつに", head: ["<p>Vue.js×AI</p>の", "集客サイト制作"],
    cards: [["search", "SEO対策", "検索から集客"], ["chat", "AIチャット", "お客様の質問に自動で回答"], ["check", "動作確認つき", "納品前にしっかり確認"]] },
  makeshop: { side: "L", look: "ribbon", size: 60, tag: "今の見た目のまま、新モードへ", head: ["メイクショップ", "ベーシック終了対策"],
    cards: [["shield", "見た目そのまま", "デザインを引き継いで移行"], ["cart", "売上を止めない", "営業中のまま切り替え"], ["check", "移行後も安心", "動作確認とサポート"]] },
  nextjs: { side: "R", look: "gradient", size: 68, wash: 0.55, veil: 0.6, tag: "設計から公開後まで一人で担当", head: ["React・Next.jsで", "Web開発"],
    cards: [] },
  "mobile-app": { side: "R", look: "cute", tag: "iPhone・Android 両方に対応", head: ["<p>スマホアプリ</p>を", "まるごと開発"],
    cards: [["phone", "iOS / Android", "ひとつのコードで両方に"], ["code", "設計から開発", "画面設計から実装まで"], ["rocket", "ストア公開", "申請・公開もおまかせ"]] },
  matching: { side: "R", look: "pop", wash: 0.6, tag: "検索・おすすめ・決済まで", head: ["<p>マッチング</p>", "システム開発"],
    cards: [["search", "検索", "条件で相手を探せる"], ["sparkles", "AIおすすめ", "相性の良い相手を提案"], ["shield", "本人確認・決済", "安心して使える仕組み"]] },
  "salesforce-kintone": { side: "L", look: "ribbon", size: 54, top: 40, wash: 0.3, tag: "二重入力をなくして、業務をつなぐ", head: ["Salesforce・", "kintone連携"], cards: [] },
  "desktop-app": { side: "L", look: "marker", tag: "Excel・Accessの置き換えに", head: ["<p>デスクトップ</p>", "アプリ開発"],
    cards: [["monitor", "Windows / Mac", "社内PCで動くアプリ"], ["gear", "機器連携", "プリンター・計測器とも"], ["chart", "業務効率化", "手作業をアプリに"]] },
  "rag-chatbot": { side: "R", look: "neon", dark: true, size: 60, wash: 0.42, tag: "御社の資料をもとに答えるAI", head: ["資料から答える", "<p>AIチャットボット</p>"],
    cards: [["chat", "24時間回答", "社員・お客様の質問に"], ["search", "出典を表示", "答えの根拠がわかる"], ["shield", "社内データ安全", "情報は社外に出さない"]] },
  "llm-app": { side: "R", look: "night", dark: true, wash: 0.5, tag: "ChatGPT・Claudeで社内ツールを", head: ["<p>生成AI</p>で", "業務を自動化"],
    cards: [["sparkles", "AIエージェント", "作業をまとめて自動に"], ["gear", "業務自動化", "社内ツールとつなぐ"], ["chart", "時間を削減", "効果を数字で確認"]] },
  "mail-bot": { side: "R", look: "neon", dark: true, wash: 0.6, size: 70, tag: "急ぎのメールを見逃さない", head: ["問い合わせメールを", "<p>AIで自動仕分け</p>"],
    cards: [["mail", "自動で仕分け", "内容と緊急度を判定"], ["chat", "Slack・LINE通知", "急ぎはすぐにお知らせ"], ["check", "対応漏れ防止", "返信状況もひと目で"]] },
  "realestate-notify": null,   // the picture never had a headline: it stays as it is
  scraping: { side: "R", look: "retro", dark: true, wash: 0.6, top: 40, tag: "Webの情報を自動で集めて整える", head: ["毎日の<p>コピペ</p>", "作業をなくす"],
    cards: [["search", "自動収集", "必要な情報だけを集める"], ["chart", "Excel・CSV", "使える形に整えて出力"]] },
  "ai-consulting": { side: "R", look: "night", dark: true, wash: 0.62, tag: "業務の洗い出しから定着まで", head: ["<p>生成AI</p>を", "現場に定着"],
    cards: [["users", "現場に寄り添う", "業務を一緒に洗い出し"], ["sparkles", "AI活用", "使える場面を提案"], ["chart", "効果を測定", "削減時間を見える化"]] },
  security: { side: "L", look: "elegant", size: 64, top: 40, wash: 0.42, tag: "弱いところを見つけて直す", head: ["中小企業の", "<p>セキュリティ対策</p>"],
    cards: [["shield", "診断", "弱いところを見つける"], ["check", "対策まで", "優先順位をつけて直す"]] },
  "server-migration": { side: "R", look: "marker", size: 74, wash: 0.55, veil: 0.6, tag: "止まる時間をできるだけ短く", head: ["<p>サーバー</p>", "移行・構築"],
    cards: [] },
  "debug-review": { side: "L", look: "pop", wash: 0.52, tag: "原因をつかんでから直す", head: ["<p>バグ修正</p>・", "コードレビュー"],
    cards: [["bug", "バグ修正", "原因を調べて確実に"], ["code", "レビュー", "読みやすく安全なコードに"], ["check", "テスト", "直したあとも確認"]] },
  devops: { side: "L", look: "gradient", size: 70, tag: "公開作業をボタンひとつに", head: ["デプロイ自動化", "CI/CD構築"],
    cards: [["rocket", "自動デプロイ", "押すだけで公開"], ["gear", "GitHub Actions", "テストも自動で実行"], ["cloud", "Docker化", "どこでも同じ環境に"]] },
};

/** System development cards (public/images/works/<slug>/cover.webp). scene = the pricing card
 *  whose cleaned picture they share; seal = two characters on the red seal. */
const SYSTEM = {
  // project-management-system: its cover is the supplied picture
  // (public/system-portfolio/Japanese Business Efficiency System Presentation.png), not generated here
  "_project-management-system": { scene: "salesforce-kintone", side: "L", look: "wa", size: 50, top: 30, left: 34, wash: 0.36, seal: "管理",
    tag: "案件・売上・顧客をひとつに", head: ["業務を<p>ととのえる</p>", "案件管理システム"], cards: [] },
  // supplied picture (public/system-portfolio/居心地よい住まいとAI物件解析.png), not generated here
  "_property-image-ai-annotation": { scene: "realestate-notify", side: "R", look: "waNight", dark: true, bottom: 40, wash: 0.5, size: 58, seal: "画像",
    tag: "", head: ["写真が<p>語る</p>、", "物件の魅力"], cards: [] },
  // supplied picture (public/system-portfolio/Japanese FinTech API Office Scene.png), not generated here
  "_fintech-payment-api": { scene: "llm-app", side: "R", look: "waNight", dark: true, wash: 0.5, seal: "決済",
    tag: "大量の決済を、遅延なく安全に", head: ["止まらない<p>決済</p>を", "支えるAPI基盤"],
    cards: [["shield", "安全な処理", "不正と二重決済を防ぐ"], ["rocket", "高速応答", "大量のリクエストも遅延なく"], ["server", "確かな記録", "すべての取引を保存"]] },
  // supplied picture (public/system-portfolio/Pastel Medical App Bedroom Poster.png), not generated here
  "_clinic-booking-app": { scene: "mobile-app", side: "R", look: "waBrush", seal: "予約",
    tag: "検索・予約・診察券をひとつに", head: ["<p>診療予約</p>を", "てのひらに"],
    cards: [["calendar", "リアルタイム予約", "空き時間がすぐわかる"], ["phone", "デジタル診察券", "受付もスマホで"], ["users", "待ち人数の表示", "院内で待たずにすむ"]] },
  // supplied picture (public/system-portfolio/Apparel E-Commerce Frontend Refresh.png), not generated here
  "_apparel-ec-frontend": { scene: "makeshop", side: "L", look: "wa", seal: "刷新",
    tag: "Nuxt.jsで、速く、美しく", head: ["装いを<p>軽やか</p>に", "ECフロント刷新"],
    cards: [["rocket", "高速表示", "ページの切り替えが一瞬"], ["phone", "レスポンシブ", "スマホでも見やすく"], ["search", "絞り込み検索", "欲しい一着にすぐ届く"]] },
  // supplied picture (public/system-portfolio/Smart Logistics API Workspace.png), not generated here
  "_logistics-status-api": { scene: "desktop-app", side: "L", look: "waBrush", seal: "物流",
    tag: "在庫と配送のステータス管理API", head: ["荷物の<p>いま</p>が", "ひと目でわかる"],
    cards: [["server", "在庫ステータス", "倉庫の中を正確に記録"], ["rocket", "配送状況", "トラックの位置と進み具合"], ["chart", "データ抽出", "必要な情報をすぐ取り出す"]] },
  // supplied picture (public/system-portfolio/Restaurant Ordering Tool Case Study.png), not generated here
  "_restaurant-ordering-ui": { scene: "shopify", side: "L", look: "wa", seal: "発注",
    tag: "飲食チェーンの社内発注ツール", head: ["店舗の発注を", "<p>すっきり</p>と"],
    cards: [["cart", "かんたん発注", "食材と消耗品を数タップで"], ["check", "承認の流れ", "本部の確認もスムーズ"], ["chart", "発注履歴", "店舗ごとに見える化"]] },
};

const headLine = (t) => `<span class="l">${esc(t).replace(/&lt;p&gt;(.*?)&lt;\/p&gt;/g, '<span class="pk">$1</span>')}</span>`;

/** A few soft light dots on the panel (fixed per card, so a re-run gives the same picture). */
function dots(seed, side, dark) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: 9 }, () => {
    const r = 10 + rnd() * 46, x = (side === "L" ? 0 : 1600 * 0.45) + rnd() * 1600 * 0.55, y = rnd() * 900;
    const col = dark ? `rgba(150,190,255,${0.10 + rnd() * 0.15})` : `rgba(255,${170 + rnd() * 60 | 0},${210 + rnd() * 40 | 0},${0.18 + rnd() * 0.2})`;
    return `<i style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;background:radial-gradient(circle,${col},transparent 70%)"></i>`;
  }).join("");
}

function html(bg, her, c, seed) {
  const L = LOOKS[c.look];
  const ink = c.dark ? "#fff" : "#1c2b5a";
  const wash = c.wash ?? 0.5;
  const dir = c.bottom != null ? "to top" : c.side === "L" ? "to right" : "to left";
  const panel = c.dark
    ? `linear-gradient(${dir}, rgba(14,26,70,.9) 0%, rgba(20,34,86,.82) ${wash * 70}%, rgba(20,34,86,0) ${wash * 100}%)`
    : `linear-gradient(${dir}, rgba(255,255,255,.93) 0%, rgba(255,248,252,.86) ${wash * 70}%, rgba(255,255,255,0) ${wash * 100}%)`;
  const pos = (c.side === "L" ? `left:${c.left ?? 60}px` : "right:56px") + (c.bottom != null ? `;bottom:${c.bottom}px` : `;top:${c.top ?? 56}px`);
  const tiles = L.wa ? WA_TILES : TILES;
  const align = c.side === "L" ? "flex-start" : "flex-end";
  const cards = c.cards.map(([ic, t, sub], i) => `
    <div class="card"><span class="tile" style="background:${tiles[i % tiles.length]}">${icon(ic, 34, 2.2)}</span>
      <span class="txt"><b>${esc(t)}</b><small>${esc(sub)}</small></span></div>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}"><style>
html,body{margin:0;width:1600px;height:900px;overflow:hidden}
body{background:url(${bg}) 0 0/1600px 900px no-repeat;font-family:'Zen Maru Gothic',sans-serif;position:relative}
.panel{position:absolute;inset:0;background:${panel}${c.veil ? `, linear-gradient(rgba(250,246,255,${c.veil}),rgba(250,246,255,${c.veil}))` : ""}}
.dots i{position:absolute;border-radius:50%}
.her{position:absolute;inset:0;width:1600px;height:900px}
.block{position:absolute;${pos};display:flex;flex-direction:column;align-items:${align};max-width:820px}
.tag{white-space:nowrap;font-family:'Yusei Magic';font-size:34px;color:${ink};transform:rotate(-2deg);margin:0 6px 10px;
  ${c.dark ? "text-shadow:0 0 8px rgba(10,30,80,.6);" : "text-shadow:0 0 10px #fff,0 0 3px #fff;"}}
.tag::before,.tag::after{content:"✦";color:${c.dark ? "#ffd77a" : "#f2589a"};margin:0 10px;font-size:.8em}
.head{font-family:'${L.font}';font-weight:${L.weight ?? 400};font-size:${c.size ?? L.size}px;line-height:1.18;white-space:nowrap;
  transform:rotate(-2deg);text-align:${c.side === "L" ? "left" : "right"}}
.stroke{width:520px;height:30px;margin:2px 8px 0;transform:rotate(-2deg)}
.stroke path{stroke:#f06aa5}
${L.css}
.cards{display:flex;flex-direction:column;gap:16px;margin-top:22px}
.card{display:flex;align-items:center;gap:18px;width:430px;padding:14px 22px 14px 14px;border-radius:18px;
  background:rgba(255,255,255,.94);box-shadow:0 10px 26px rgba(20,40,90,.2)}
.tile{flex:none;width:64px;height:64px;border-radius:16px;display:grid;place-items:center;color:#fff}
.txt{display:flex;flex-direction:column;line-height:1.25}
.txt b{font-size:30px;font-weight:900;color:#1c2b5a}
.txt small{font-size:21px;font-weight:700;color:#55617f;margin-top:3px}
${L.wa ? `
.tag{font-family:'Shippori Mincho B1';font-weight:600;letter-spacing:.12em;transform:none}
.tag::before,.tag::after{content:"";display:inline-block;width:46px;height:1px;background:#c9a24a;vertical-align:middle;margin:0 14px}
.head{transform:none}
.stroke{transform:none}
.stroke path{stroke:#c9a24a;stroke-width:3}
.card{border-radius:6px;border-left:4px solid #c8372d;background:rgba(255,253,248,.95)}
.tile{border-radius:4px}
.txt b{font-family:'Shippori Mincho B1';font-weight:800}
.tagrow{display:flex;align-items:center;gap:16px;flex-direction:${c.side === "L" ? "row" : "row-reverse"};margin-bottom:6px}
.tagrow .tag{margin:0}
.seal{flex:none;width:66px;height:66px;border:4px solid #c8372d;border-radius:8px;
  color:#c8372d;font-family:'Zen Old Mincho';font-weight:900;font-size:25px;line-height:1.05;display:grid;place-items:center;writing-mode:vertical-rl;
  background:rgba(255,255,255,.7);transform:rotate(-6deg)}` : ""}
</style></head><body>
<div class="panel"></div><div class="dots">${dots(seed, c.side, c.dark)}</div>
<div class="block">
  <div class="tagrow">${c.seal ? `<div class="seal">${esc(c.seal)}</div>` : ""}${c.tag ? `<div class="tag">${esc(c.tag)}</div>` : ""}</div>
  <div class="head">${c.head.map(headLine).join("<br>")}</div>
  <svg class="stroke" viewBox="0 0 520 30"><path d="M6 20 C 140 6, 300 2, 512 10" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/></svg>
  ${c.cards.length ? `<div class="cards">${cards}</div>` : ""}
</div>
<img class="her" src="${her}">
</body></html>`;
}

const uri = async (img) => `data:image/png;base64,${(await img.png().toBuffer()).toString("base64")}`;

const only = process.argv.slice(2);
let seed = 7;
for (const [slug, c] of Object.entries(CARDS)) {
  seed += 101;
  if (only.length && !only.includes(slug)) continue;
  const src = join(SCENE, `${slug}.png`);
  const out = join(OUT, `${slug}.webp`);
  if (!c) {
    await sharp(src).webp({ quality: 88 }).toFile(out);
  } else {
    // her, cut from the same scene by her mask, laid back on top of everything
    const her = sharp(src).joinChannel(await sharp(join(SCENE, `${slug}.her.png`)).toColourspace("b-w").raw().toBuffer(), { raw: { width: 1600, height: 900, channels: 1 } });
    await render(html(await uri(sharp(src)), await uri(her), c, seed), out, { width: 1600, height: 900, quality: 88 });
  }
  console.log("card", slug);
}
for (const [slug, c] of Object.entries(SYSTEM)) {
  if (slug.startsWith("_")) continue;
  if (only.length && !only.includes(slug)) continue;
  const src = join(SCENE, `${c.scene}.png`);
  const her = sharp(src).joinChannel(await sharp(join(SCENE, `${c.scene}.her.png`)).toColourspace("b-w").raw().toBuffer(), { raw: { width: 1600, height: 900, channels: 1 } });
  await render(html(await uri(sharp(src)), await uri(her), c, 3), join(ROOT, "public", "images", "works", slug, "cover.webp"), { width: 1600, height: 900, quality: 88 });
  console.log("system", slug);
}
await closeBrowser();
