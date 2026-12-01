/**
 * システム開発実績のカード画像（1600×1000）を作ります。 npm run system-cards
 *
 * 料金カードと同じ女性（scripts/person-cut/ の切り抜き）と、
 * 「どんなシステムなのか」が一目で分かる画面のイメージ（カンバン、決済API、予約アプリ…）を
 * 組み合わせます。出力：public/images/works/<slug>/cover.webp
 */
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { FIT_SCRIPT, FONTS_LINK, ROOT, closeBrowser, esc, icon, render } from "./person-art.mjs";

/* ── Screen mock-ups: what each system looks like ─────────────── */
const kanban = () => `
<div class="win"><div class="bar"><i></i><i></i><i></i><span>案件管理ボード</span></div>
<div class="kpis"><div><small>今月の売上</small><b>¥12.4M</b></div><div><small>進行中の案件</small><b>18件</b></div><div><small>今週の期限</small><b class="warn">4件</b></div></div>
<div class="cols">${[
  ["未着手", "#9aa7c7", ["LP改修", "見積作成", "要件ヒアリング"]],
  ["進行中", "#4c6cff", ["予約機能", "API連携", "管理画面"]],
  ["完了", "#22b07d", ["会員登録", "請求書発行"]],
].map(([h, c, items]) => `<div class="col"><p style="color:${c}">● ${h}</p>${items.map((t, i) => `<div class="kc" style="border-left-color:${c}"><b>${t}</b><span><em style="width:${40 + i * 22}%;background:${c}"></em></span></div>`).join("")}</div>`).join("")}</div></div>`;

const imageAI = () => `
<div class="win"><div class="bar"><i></i><i></i><i></i><span>物件写真 AI自動タグ付け</span></div>
<div class="photos">${[
  ["リビング", "98%", "linear-gradient(135deg,#f4e3c9,#c9a77c)"],
  ["キッチン", "96%", "linear-gradient(135deg,#e7eef5,#9fb4c8)"],
  ["寝室", "94%", "linear-gradient(135deg,#efe3f2,#b89fc4)"],
  ["浴室", "97%", "linear-gradient(135deg,#dff2f4,#8cc4cc)"],
  ["外観", "99%", "linear-gradient(135deg,#dfeedd,#8fb38a)"],
  ["眺望", "92%", "linear-gradient(135deg,#dbe8ff,#86a8e6)"],
].map(([t, p, bg]) => `<div class="ph" style="background:${bg}"><span class="box"></span><b>${t} <i>${p}</i></b></div>`).join("")}</div>
<div class="tags">${["日当たり良好", "南向き", "フローリング", "対面キッチン", "収納多め"].map((t) => `<span>#${t}</span>`).join("")}</div></div>`;

const paymentAPI = () => `
<div class="win dark"><div class="bar"><i></i><i></i><i></i><span>Payment API Monitor</span></div>
<div class="flow">${["加盟店", "API Gateway", "決済処理", "DB / 記録"].map((t, i) => `<div class="node n${i}">${t}</div>${i < 3 ? '<div class="arrow"></div>' : ""}`).join("")}</div>
<div class="code"><p><span class="m">POST</span> /v1/payments</p><p><span class="k">"amount"</span>: 12800, <span class="k">"currency"</span>: "JPY"</p><p class="ok">← 200 OK · 23ms · 承認済み</p></div>
<div class="spark">${[38, 52, 44, 70, 58, 82, 66, 90, 74, 96, 84, 92].map((h) => `<span style="height:${h}%"></span>`).join("")}<b>1,240 req/s</b></div></div>`;

const clinicApp = () => `
<div class="phones"><div class="phone"><div class="notch"></div>
<p class="ph-h">診療予約</p><p class="ph-s">さくら内科クリニック</p>
<div class="cal">${["月", "火", "水", "木", "金", "土", "日"].map((d) => `<i>${d}</i>`).join("")}${[...Array(14)].map((_, i) => `<span class="${i === 9 ? "sel" : i % 6 === 5 ? "off" : ""}">${i + 8}</span>`).join("")}</div>
<div class="slots">${["9:30", "10:00", "10:30", "11:00", "14:00", "15:30"].map((t, i) => `<span class="${i === 2 ? "sel" : ""}">${t}</span>`).join("")}</div>
<div class="cta">この時間で予約する</div></div>
<div class="phone p2"><div class="notch"></div><p class="ph-h">デジタル診察券</p>
<div class="card"><small>診察券番号</small><b>No. 004218</b><div class="qr">${[...Array(49)].map((_, i) => `<i style="opacity:${(i * 7) % 3 ? 1 : 0}"></i>`).join("")}</div></div>
<div class="wait"><small>現在の待ち人数</small><b>3人</b></div></div></div>`;

const shop = () => `
<div class="win"><div class="bar"><i></i><i></i><i></i><span>NEW ARRIVALS</span></div>
<div class="shop"><div class="side">${["すべて", "トップス", "ワンピース", "アウター", "小物"].map((t, i) => `<span class="${i === 2 ? "on" : ""}">${t}</span>`).join("")}<p>価格</p><div class="range"><em></em></div></div>
<div class="items">${[
  ["#f6d5df", "#e7a5b9", "フレアワンピース", "¥8,900"],
  ["#dfe6f7", "#9db0e0", "リネンシャツ", "¥5,400"],
  ["#efe6d6", "#cdb48c", "トレンチコート", "¥16,500"],
  ["#e3f0e6", "#9cc6a6", "ニットベスト", "¥4,900"],
  ["#ece2f5", "#b59bd6", "プリーツスカート", "¥6,800"],
  ["#f7ecd9", "#e0be86", "レザーバッグ", "¥12,000"],
].map(([a, b, t, p]) => `<div class="it"><div class="pic" style="background:linear-gradient(160deg,${a},${b})"></div><b>${t}</b><span>${p}</span></div>`).join("")}</div></div></div>`;

const logistics = () => `
<div class="win"><div class="bar"><i></i><i></i><i></i><span>在庫・配送ステータス</span></div>
<div class="route"><span class="dot d1"></span><span class="line"><em></em></span><span class="truck">${icon("rocket", 30, 2)}</span><span class="dot d2"></span><b class="from">東京倉庫</b><b class="to">大阪センター</b></div>
<table>${[
  ["PKG-20418", "精密機器", "入庫済み", "#9aa7c7"],
  ["PKG-20419", "食品（冷蔵）", "出荷準備", "#f0a43a"],
  ["PKG-20420", "日用品", "配送中", "#4c6cff"],
  ["PKG-20421", "衣料品", "配達完了", "#22b07d"],
  ["PKG-20422", "家電", "配送中", "#4c6cff"],
].map(([id, k, s, c]) => `<tr><td>${id}</td><td>${k}</td><td><span style="background:${c}1f;color:${c}">● ${s}</span></td></tr>`).join("")}</table></div>`;

const orderForm = () => `
<div class="win"><div class="bar"><i></i><i></i><i></i><span>食材・消耗品の発注（渋谷店）</span></div>
<div class="order">${[
  ["🥬", "キャベツ（10玉）", 2],
  ["🍅", "トマト（4kg）", 3],
  ["🥩", "鶏もも肉（2kg）", 5],
  ["🧻", "ペーパータオル", 1],
].map(([e, t, n]) => `<div class="row"><span class="em">${e}</span><b>${t}</b><span class="step"><i>−</i><em>${n}</em><i>＋</i></span></div>`).join("")}
<div class="sum"><span>合計 11点 ／ 納品予定 明日 9:00</span><b>本部に発注する</b></div></div></div>`;

/* ── Systems: slug → look, pose, copy ────────────────────────── */
const SYSTEMS = [
  { slug: "project-management-system", pose: "sys1-solo", mock: kanban, kind: "案件・売上・顧客を一元管理", title: ["案件管理・", "業務効率化システム"],
    feats: [["chart", "売上の見える化"], ["users", "権限管理"], ["calendar", "進捗・期限"]], tech: ["Java", "Spring Boot", "React", "PostgreSQL"], a: "#1d5cf5", b: "#8a4dff" },
  { slug: "property-image-ai-annotation", pose: "thinking", mock: imageAI, kind: "物件写真をAIが自動で分類", title: ["物件画像", "AI自動タグ付け"],
    feats: [["sparkles", "画像を自動分類"], ["search", "特徴タグ生成"], ["cloud", "大量処理"]], tech: ["Python", "FastAPI", "PyTorch", "AWS"], a: "#7a3cff", b: "#ff5fa2" },
  { slug: "fintech-payment-api", pose: "blazer", mock: paymentAPI, kind: "大量の決済を、速く安全に", title: ["決済処理", "API基盤"],
    feats: [["shield", "安全な決済"], ["rocket", "高速処理"], ["server", "取引を記録"]], tech: ["Go", "PostgreSQL", "Redis", "AWS"], a: "#0f2a8a", b: "#1fb6c9" },
  { slug: "clinic-booking-app", pose: "android", mock: clinicApp, kind: "検索・予約・診察券をアプリで", title: ["クリニック", "予約アプリ"],
    feats: [["calendar", "リアルタイム予約"], ["phone", "iOS / Android"], ["heart", "デジタル診察券"]], tech: ["React Native", "NestJS", "MySQL"], a: "#0a9f8f", b: "#3b82ff" },
  { slug: "apparel-ec-frontend", pose: "ec", mock: shop, kind: "速くて、買いやすいECに", title: ["アパレルEC", "フロント刷新"],
    feats: [["cart", "買いやすい導線"], ["phone", "スマホ対応"], ["rocket", "表示を高速化"]], tech: ["Vue.js", "Nuxt.js", "TypeScript"], a: "#e0457b", b: "#a24dff" },
  { slug: "logistics-status-api", pose: "sys2", mock: logistics, kind: "荷物と配送の状況をひと目で", title: ["在庫・配送", "ステータス管理"],
    feats: [["home", "倉庫の在庫"], ["rocket", "配送状況"], ["chart", "データ抽出"]], tech: ["Java", "Spring Boot", "MySQL"], a: "#0b5ed7", b: "#22b07d" },
  { slug: "restaurant-ordering-ui", pose: "cardigan-solo", mock: orderForm, kind: "店舗から本部へ、かんたん発注", title: ["飲食チェーン", "発注管理ツール"],
    feats: [["cart", "かんたん発注"], ["check", "入力ミス防止"], ["calendar", "納品予定"]], tech: ["JavaScript", "Bootstrap", "Node.js"], a: "#e46a1f", b: "#e0457b" },
];

const MOCK_CSS = `
.mock{position:absolute;left:600px;top:250px;width:680px;z-index:2;transform:perspective(1600px) rotateY(-9deg) rotateX(3deg);transform-origin:left center}
.win{background:#fff;border-radius:22px;box-shadow:0 40px 80px -30px #0b1a5599,0 0 0 1px #0b1a5512;overflow:hidden;font-size:20px;color:#1b2352}
.win.dark{background:#0d1530;color:#dfe6ff}
.bar{display:flex;align-items:center;gap:9px;padding:14px 18px;background:#f2f5fc;border-bottom:1px solid #e3e8f5}
.dark .bar{background:#0a1026;border-color:#1d2a55}
.bar i{width:13px;height:13px;border-radius:50%;background:#ff6058}.bar i:nth-child(2){background:#ffbd2e}.bar i:nth-child(3){background:#28c940}
.bar span{margin-left:12px;font-weight:700;font-size:19px;opacity:.75}
.kpis{display:flex;gap:14px;padding:18px 20px 6px}.kpis div{flex:1;padding:12px 16px;border-radius:14px;background:#f5f7ff}
.kpis small{display:block;font-size:15px;opacity:.65}.kpis b{font-size:30px;font-family:'Noto Sans JP'}.kpis .warn{color:#f0663a}
.cols{display:flex;gap:14px;padding:14px 20px 22px}.col{flex:1}.col p{font-weight:900;font-size:17px;margin-bottom:10px}
.kc{background:#fff;border:1px solid #e6eaf5;border-left:6px solid;border-radius:12px;padding:11px 12px;margin-bottom:10px;box-shadow:0 6px 12px -10px #0b1a5560}
.kc b{display:block;font-size:17px;margin-bottom:8px}.kc span{display:block;height:7px;border-radius:9px;background:#eef1fa}.kc em{display:block;height:100%;border-radius:9px}
.photos{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:18px 20px 10px}
.ph{position:relative;height:118px;border-radius:14px;overflow:hidden}
.ph .box{position:absolute;left:18%;top:16%;right:22%;bottom:30%;border:3px solid #fff;border-radius:6px;box-shadow:0 0 0 2px #7a3cff}
.ph b{position:absolute;left:8px;bottom:8px;padding:4px 10px;border-radius:999px;background:#7a3cff;color:#fff;font-size:15px}.ph b i{font-style:normal;opacity:.8}
.tags{display:flex;flex-wrap:wrap;gap:8px;padding:6px 20px 22px}.tags span{padding:6px 14px;border-radius:999px;background:#f1ecff;color:#5b2bd6;font-weight:700;font-size:16px}
.flow{display:flex;align-items:center;gap:6px;padding:26px 20px 12px}.node{padding:14px 12px;border-radius:14px;background:#1a2754;border:1px solid #33468a;font-weight:700;font-size:17px;white-space:nowrap}
.node.n2{background:linear-gradient(135deg,#1fb6c9,#2f6bff);border:0;color:#fff}.arrow{flex:1;height:3px;background:linear-gradient(90deg,#33468a,#1fb6c9);position:relative}
.arrow:after{content:"";position:absolute;right:-2px;top:-5px;border:6px solid transparent;border-left:9px solid #1fb6c9}
.code{margin:10px 20px;padding:16px 18px;border-radius:14px;background:#070c1f;font-family:'Noto Sans JP',monospace;font-size:18px;line-height:1.7}
.code .m{color:#ffb24a;font-weight:900}.code .k{color:#7fd3ff}.code .ok{color:#3ee08f;font-weight:700}
.spark{position:relative;display:flex;align-items:flex-end;gap:8px;height:110px;margin:6px 20px 22px;padding-top:10px}
.spark span{flex:1;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#1fb6c9,#2f6bff)}.spark b{position:absolute;right:0;top:-6px;color:#3ee08f;font-size:22px}
.phones{position:relative;height:600px}
.phone{position:absolute;left:40px;top:-40px;width:300px;height:610px;border-radius:44px;background:#fff;border:10px solid #111a33;box-shadow:0 40px 70px -30px #0b1a55aa;padding:44px 20px 20px;color:#1b2352}
.phone.p2{left:370px;top:10px;transform:rotate(4deg)}
.notch{position:absolute;left:50%;top:10px;width:110px;height:22px;margin-left:-55px;border-radius:20px;background:#111a33}
.ph-h{font-weight:900;font-size:26px}.ph-s{font-size:15px;opacity:.6;margin-bottom:12px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center;font-size:15px}.cal i{font-style:normal;opacity:.5}
.cal span{padding:7px 0;border-radius:9px;background:#f3f6fb;font-weight:700}.cal .sel{background:#0a9f8f;color:#fff}.cal .off{opacity:.35}
.slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px}.slots span{padding:9px 0;text-align:center;border-radius:10px;border:2px solid #d7e6ee;font-weight:700;font-size:16px}
.slots .sel{border-color:#0a9f8f;background:#e3f7f4;color:#0a7f72}
.cta{margin-top:18px;padding:14px;border-radius:14px;background:linear-gradient(90deg,#0a9f8f,#3b82ff);color:#fff;text-align:center;font-weight:900;font-size:18px}
.card{margin-top:14px;padding:16px;border-radius:18px;background:linear-gradient(135deg,#0a9f8f,#3b82ff);color:#fff}.card small{font-size:14px;opacity:.85}.card b{display:block;font-size:26px;margin:4px 0 12px}
.qr{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;width:150px;padding:10px;background:#fff;border-radius:10px}.qr i{aspect-ratio:1;background:#111a33}
.wait{margin-top:16px;padding:14px;border-radius:14px;background:#f3f6fb}.wait small{font-size:14px;opacity:.6}.wait b{display:block;font-size:32px;color:#0a9f8f}
.shop{display:flex;gap:16px;padding:18px 20px 22px}.side{width:150px;display:flex;flex-direction:column;gap:8px;font-size:16px}
.side span{padding:8px 12px;border-radius:10px}.side .on{background:#ffe6ef;color:#d22f6a;font-weight:900}.side p{margin-top:8px;font-weight:700;font-size:15px;opacity:.7}
.range{height:6px;border-radius:9px;background:#f0e6ee}.range em{display:block;width:60%;height:100%;margin-left:15%;border-radius:9px;background:#e0457b}
.items{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.it .pic{height:120px;border-radius:12px}.it b{display:block;font-size:15px;margin-top:6px}.it span{font-size:16px;font-weight:900;color:#d22f6a}
.route{position:relative;height:110px;margin:16px 24px 4px}.route .dot{position:absolute;top:30px;width:20px;height:20px;border-radius:50%;background:#0b5ed7;box-shadow:0 0 0 6px #0b5ed72a}
.d1{left:0}.d2{right:0;background:#22b07d!important;box-shadow:0 0 0 6px #22b07d2a!important}
.route .line{position:absolute;left:20px;right:20px;top:38px;height:5px;border-radius:9px;background:#e6ecf7}.route .line em{display:block;width:62%;height:100%;border-radius:9px;background:linear-gradient(90deg,#0b5ed7,#22b07d)}
.route .truck{position:absolute;left:58%;top:6px;width:54px;height:54px;border-radius:50%;background:#fff;box-shadow:0 8px 20px -8px #0b1a5580;display:grid;place-items:center;color:#0b5ed7}
.route .from,.route .to{position:absolute;top:70px;font-size:17px}.from{left:0}.to{right:0}
table{width:calc(100% - 40px);margin:0 20px 22px;border-collapse:collapse;font-size:18px}td{padding:11px 8px;border-top:1px solid #eef1f8}td:first-child{font-weight:700;opacity:.7}
td span{padding:5px 12px;border-radius:999px;font-weight:700;font-size:16px;white-space:nowrap}
.order{padding:16px 20px 22px}.row{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:14px;background:#fbf7f3;margin-bottom:10px}
.row .em{font-size:30px}.row b{flex:1;font-size:19px}.step{display:flex;align-items:center;gap:12px}.step i{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-style:normal;background:#fff;border:2px solid #f1d5c2;color:#e46a1f;font-weight:900}
.step em{font-style:normal;font-weight:900;font-size:22px;min-width:22px;text-align:center}
.sum{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:6px;font-size:16px;opacity:.95}.sum b{padding:12px 22px;border-radius:12px;background:linear-gradient(90deg,#e46a1f,#e0457b);color:#fff;font-size:18px;white-space:nowrap}
`;

async function cutout(pose) {
  const buf = await sharp(join(ROOT, "scripts", "person-cut", `${pose}.png`)).trim({ threshold: 0 }).png().toBuffer();
  const { width, height } = await sharp(buf).metadata();
  const aspect = width / height;
  const h = Math.min(820, Math.round((aspect > 1.2 ? 780 : 610) / aspect));
  return { uri: `data:image/png;base64,${buf.toString("base64")}`, w: Math.round(h * aspect), h };
}

for (const s of SYSTEMS) {
  const p = await cutout(s.pose);
  const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS_LINK}"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1600px;height:1000px;overflow:hidden}
body{position:relative;font-family:'Noto Sans JP',sans-serif;background:radial-gradient(ellipse 50% 60% at 15% 25%,#fff,#fff0 70%),linear-gradient(125deg,#f6f8ff 0%,#eef1ff 45%,${s.b}22 100%)}
.halo{position:absolute;right:-120px;top:120px;width:880px;height:880px;border-radius:50%;background:radial-gradient(circle,#fff 0%,${s.a}24 55%,${s.b}00 72%)}
.ring{position:absolute;right:-60px;top:180px;width:760px;height:760px;border-radius:50%;border:3px dashed ${s.a};opacity:.35}
.grid{position:absolute;inset:0;background-image:linear-gradient(${s.a}10 1px,transparent 1px),linear-gradient(90deg,${s.a}10 1px,transparent 1px);background-size:60px 60px;-webkit-mask-image:radial-gradient(ellipse 70% 60% at 60% 50%,#000,transparent)}
.copy{position:absolute;left:70px;top:70px;width:1100px;z-index:4}
.ribbon{display:inline-flex;align-items:center;gap:10px;padding:10px 26px;border-radius:999px;background:linear-gradient(90deg,${s.a},${s.b});color:#fff;font-weight:900;font-size:30px;box-shadow:0 12px 24px -12px ${s.a}}
.script{font-family:'Great Vibes';font-size:62px;color:${s.a};margin:14px 0 -8px 6px;text-shadow:0 3px 0 #fff}
h1{display:flex;flex-direction:column}
h1 span{display:block;white-space:nowrap;max-width:530px;font-weight:900;line-height:1.12;letter-spacing:-.02em}
.t1{font-size:96px;color:#0f1d55;text-shadow:0 5px 0 #fff,0 0 22px #fff}
.t2{font-size:84px;background:linear-gradient(100deg,${s.a},${s.b});-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 5px 0 #fff) drop-shadow(0 12px 20px #0002)}
.feats{position:absolute;left:70px;bottom:150px;z-index:4;display:flex;flex-direction:column;gap:14px}
.feat{display:flex;align-items:center;gap:14px;padding:12px 24px 12px 12px;border-radius:999px;background:#ffffffe8;border:2px solid #fff;box-shadow:0 14px 26px -16px #0b1a5580;font-weight:900;font-size:30px;color:#0f1d55;white-space:nowrap;width:max-content}
.feat i{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,${s.a},${s.b});color:#fff}
.tech{position:absolute;left:0;right:0;bottom:0;height:100px;z-index:5;display:flex;align-items:center;gap:14px;padding-left:70px;background:linear-gradient(90deg,#0b1a55,#1d2a7a 60%,${s.a});color:#fff;font-weight:700;font-size:26px}
.tech span{padding:6px 18px;border-radius:10px;background:#ffffff22;border:1px solid #ffffff44}
.tech em{font-style:normal;opacity:.8;margin-right:6px}
.person{position:absolute;right:0;bottom:100px;width:${p.w}px;height:${p.h}px;z-index:3;filter:drop-shadow(-5px 0 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(-14px 0 30px ${s.a}66)}
.person img{width:100%;height:100%;display:block}
${MOCK_CSS}
</style>${FIT_SCRIPT}</head><body>
<span class="grid"></span><span class="halo"></span><span class="ring"></span>
<div class="copy"><span class="ribbon">${icon("code", 30, 2.4)}${esc(s.kind)}</span><p class="script">System Works</p>
<h1><span class="t1" data-fit="40">${esc(s.title[0])}</span><span class="t2" data-fit="36">${esc(s.title[1])}</span></h1></div>
<div class="mock">${s.mock()}</div>
<div class="person"><img src="${p.uri}"></div>
<div class="feats">${s.feats.map(([ic, t]) => `<div class="feat"><i>${icon(ic, 30, 2.4)}</i>${esc(t)}</div>`).join("")}</div>
<div class="tech"><em>使用技術</em>${s.tech.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
</body></html>`;
  await mkdir(join(ROOT, "public", "images", "works", s.slug), { recursive: true });
  await render(html, join(ROOT, "public", "images", "works", s.slug, "cover.webp"), { width: 1600, height: 1000, quality: 86 });
  console.log("system card", s.slug);
}
await closeBrowser();
