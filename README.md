# Dream_Catcher ポートフォリオ

Next.js 16（App Router）+ TypeScript のポートフォリオサイトです。日本語 / 英語の2言語、ライト / ダークの2テーマに対応しています。

## ページ構成

| URL | 内容 |
|---|---|
| `/ja` `/en` | トップ（1ページ構成）：ヒーロー → 01 サービスと料金 → 02 制作実績 → 03 進め方 → 04 スキル → 05 経歴 → 06 お問い合わせ |
| `/ja/services/<slug>` | サービス詳細（21種）：お悩み・選ばれる理由・3プランの比較表・オプション・進め方・使う技術・注意事項・FAQ |
| `/ja/works` | 全実績：業種カテゴリーで絞り込み・検索・「もっと見る」 |
| `/ja/works/<slug>` | システム開発実績の詳細（7件） |
| `/ja/privacy` | プライバシーポリシー |

`/about` と `/contact` はトップの「経歴」「お問い合わせ」へリダイレクトします。

## どこを編集するか

| 変えたいもの | ファイル |
|---|---|
| 名前・メール・LINE・Chatwork・URL | `src/content/site.ts` |
| 自己紹介・統計・経歴・スキル・進め方 | `src/content/profile.ts` |
| サービス内容・料金・プラン・FAQ | `src/content/services.json`（編集後 `npm run banners`） |
| 制作実績のURL一覧（カテゴリー別） | `scripts/site-works.txt`（編集後 `npm run capture`） |
| システム開発実績 | `src/content/works.ts` |
| 画面の文言（ボタン・見出し） | `src/i18n/dictionaries.ts` |
| デザイン（色・余白など） | `src/app/globals.css` |

## コマンド

```bash
npm install
npm run dev          # 開発サーバー http://localhost:3000
npm run build        # 本番ビルド
npm run typecheck    # 型チェック

npm run banners      # 料金カードのバナー画像（16:9・4形式）を再生成（public/images/services/）
npm run site-cards   # 撮影できなかった実績サイトの代替画像（人物入り）を作成
npm run system-cards # システム開発実績のカード画像（人物＋画面イメージ）を作成
npm run capture      # 実績サイトのトップ画面を撮影（新しく追加したURLだけ）
npm run capture -- --retry      # 撮影できなかったサイトを再撮影
npm run capture -- --fix-blank  # 読み込み中で真っ白になった画像を、長めに待って撮り直し
```

`npm run capture` には Google Chrome が必要です（別の場所にある場合は `CHROME_PATH` を指定）。

### 実績サイトの画像について

- トップ画面を撮影できないサイト（自動アクセスのブロック、メンテナンス中・閉店・ログイン画面など）は、
  `npm run site-cards` で Package と同じ形式の代替画像（同じ女性＋サイト名・業種・URL）になります。
- 撮影はできても使えない画面のサイトは、`scripts/site-cards.txt` に slug を書くと代替画像の対象になります。
- 後で本物が撮れたら `npm run capture -- --only=<slug>` で置き換わります（site-cards.txt からも消してください）。
- 日本国内のPCで撮り直すと、代替画像になっている61件の多くは本物のトップ画面になります：
  `npm run capture -- --only=@scripts/recapture-in-japan.txt`（撮れたサイトは site-cards.txt から消してください）
- 手動で撮ったスクリーンショットは `public/images/sites/<slug>.webp`（960×600）に保存すれば使われます。
- カードのタイトルを手で直す場合は、`src/content/siteWorks.generated.json` のエントリに `"titleOverride": "表示名"` を追加します。

### 料金カードの人物画像について

バナーは `public/Package` の画像に写っている同じ女性を、背景ごと切り抜いて（白いフチ取り＋後光）大きく配置し、
サービス名と料金を大きく載せています。

- 切り抜き画像：`scripts/person-cut/<ポーズ>.png`（`python scripts/cut-person.py` で Package から作り直せます。
  事前に `pip install "rembg[cpu]" opencv-python-headless`）
- 切り抜く範囲・使うモデル：`scripts/cut-person.py` の `POSES`（腰の位置で水平にカットし、人物の上半身全体が入るように設定）
- サービスごとのポーズ：`scripts/generate-banners.mjs` の `PLAN`、行ごとの色：`ROW_LOOKS`（料金表の1行＝3枚が同じ色）
- 別の人物画像を使う場合は、背景を透過した PNG を `public/images/services/person/<slug>.png` に置いて `npm run banners`

### システム開発実績の画像について

`npm run system-cards` で、料金カードと同じ女性と「どんなシステムか」が分かる画面イメージ
（カンバン、決済API、予約アプリ、在庫・配送、発注フォームなど）を組み合わせた画像を
`public/images/works/<slug>/cover.webp` に作ります。文言や画面の中身は `scripts/generate-system-cards.mjs` の `SYSTEMS` です。

### 撮影の待ち方について

`npm run capture` は、ページの読み込み完了 → 下までスクロールして遅延読み込みの画像を読み込み →
最初の画面の画像・フォントの読み込み完了を待ってから撮影し、スライダーのフェード途中を避けるため
少し間をあけて3回撮って一番くっきりしたものを使います。待ち時間は `CAPTURE_SETTLE_MS`、
同時に開くページ数は `CAPTURE_CONCURRENCY` で変えられます。

### アニメーションについて

`src/components/Motion.tsx` にまとめています。初回訪問時のオープニング（円相が描かれ「夢」が浮かび、障子が左右に開く）、
スクロールで現れるカード・見出しの筆の下線・画像の引き戸のような表示・数字のカウントアップ・上部の進捗ライン・
カードにマウスを乗せたときの光の反射。OS で「動きを減らす」設定の閲覧者には動きません。

### トップの背景画像について

`public/images/hero/hero-bg.webp` は、`public/Webシステムサンプル画像.png` から文字・カードを取り除き、
女性とPCと背景だけを残した画像です（`python scripts/make-hero-bg.py` で作り直せます）。
桜の花びら・青海波・文字の書き出しなどのアニメーションは、OS で「動きを減らす」設定の閲覧者には表示されません。

## デプロイ

Netlify（`netlify.toml`）と Cloudflare Workers（`npm run cf:deploy`）のどちらにも対応しています。
本番URLは `src/content/site.ts` の `url`（または環境変数 `NEXT_PUBLIC_SITE_URL`）で設定します。
お問い合わせフォームは EmailJS 経由で送信されます（`src/content/emailjs.ts` / `.env.example`）。
