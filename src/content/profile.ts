import type { Profile } from "./types";

/**
 * ─────────────────────────────────────────────────────────────
 *  Everything about you on the home page reads from this object:
 *  the hero, the stats row, the career timeline and the skills.
 *  Every visible string has a `ja` and an `en` form.
 * ─────────────────────────────────────────────────────────────
 */
export const profile: Profile = {
  role: { ja: "フルスタックエンジニア", en: "Full-Stack Engineer" },

  eyebrow: {
    ja: "FULL-STACK ENGINEER · JAPAN / SINGAPORE",
    en: "FULL-STACK ENGINEER · JAPAN / SINGAPORE",
  },

  heroBio: {
    ja: "2019年から、シンガポールと日本の受託開発の現場でWebシステム・業務システム・モバイルアプリを作ってきました。設計から公開まで一人で通し、公開したあとも責任を持ってお付き合いします。",
    en: "Since 2019 I've built web systems, business systems and mobile apps at software agencies in Singapore and Japan. I take projects from design to launch myself, and stay with them after they go live.",
  },

  chips: [
    { ja: "実務7年", en: "7 years in practice" },
    { ja: "Java / Go / Python / Node.js", en: "Java / Go / Python / Node.js" },
    { ja: "React / Vue.js / React Native", en: "React / Vue.js / React Native" },
    { ja: "AWS / Docker", en: "AWS / Docker" },
    { ja: "フルリモート対応", en: "Fully remote" },
  ],

  /** `{works}` and `{categories}` are filled in from the works list at render time. */
  stats: [
    { value: "7", unit: { ja: "年", en: "yrs" }, label: { ja: "2019年から、受託開発ひとすじ", en: "of agency development, since 2019" } },
    { value: "2", unit: { ja: "か国", en: "countries" }, label: { ja: "シンガポールと日本で開発", en: "Singapore and Japan" } },
    { value: "{works}", unit: { ja: "件", en: "sites" }, label: { ja: "{categories}業種の制作実績", en: "of work across {categories} industries" } },
    { value: "21", unit: { ja: "種", en: "services" }, label: { ja: "料金と納期を明示したメニュー", en: "with prices and timelines up front" } },
    { value: "100", unit: { ja: "%", en: "%" }, label: { ja: "フルリモートで対応", en: "remote-ready" } },
  ],

  intro: {
    ja: [
      "はじめまして、Dream_Catcherです。2019年から、シンガポールと日本の受託開発の現場で、Webシステム・業務システム・モバイルアプリの開発に携わってきました。",
      "金融決済、医療、物流、EC、不動産、飲食チェーンの社内ツールまで、業界も規模も異なるプロジェクトを担当してきました。Java (Spring Boot)、Go、Python (FastAPI)、Node.js (NestJS) によるバックエンドを軸に、React / Vue.js (Nuxt.js) / React Native でのフロントエンド・モバイル開発まで一貫して対応しています。",
      "リリースの日は華やかですが、その後何年も使われるシステムにとって本当に大切なのは、誰が見ても理解できるコード、変更が発生しても壊れにくい設計、運用する方が困らない仕組みだと考えています。",
      "完全フルリモートでの業務委託も経験しており、Slackでの進捗の即時共有、Gitのブランチ運用の事前すり合わせ、API仕様書の早期共有など、認識のズレを減らす進め方を大切にしています。こうした部分が品質と納期を大きく左右すると考えています。",
    ],
    en: [
      "I'm Dream_Catcher. Since 2019 I've built web systems, business systems and mobile apps at software agencies in Singapore and Japan.",
      "I've delivered across payments, healthcare, logistics, e-commerce, real estate and internal tooling for restaurant chains. My core is backend work in Java (Spring Boot), Go, Python (FastAPI) and Node.js (NestJS), extending through to front-end and mobile with React, Vue.js (Nuxt.js) and React Native.",
      "Launch day is the exciting part, but for a system that will run for years what actually matters is code anyone can read, a design that doesn't break when requirements move, and something the people operating it can live with.",
      "I've also worked fully remote on contract. Sharing progress in Slack as it happens, agreeing Git branching rules up front, publishing API specs early — closing gaps in understanding is what decides both quality and whether the deadline holds.",
    ],
  },

  credentials: [
    {
      title: { ja: "対応可能な業務", en: "What I take on" },
      items: [
        { ja: "Webシステム・業務システム開発", en: "Web and business system development" },
        { ja: "REST API設計・バックエンド開発", en: "REST API design and backend development" },
        { ja: "React / Vue.js によるフロントエンド開発", en: "Front-end development in React / Vue.js" },
        { ja: "React Native によるモバイルアプリ開発", en: "Mobile apps with React Native" },
        { ja: "スクレイピング・業務自動化・AI連携", en: "Scraping, workflow automation, AI integration" },
        { ja: "AWS / Docker 環境構築、CI/CD整備", en: "AWS and Docker setup, CI/CD" },
        { ja: "既存システムの改修・保守・機能追加", en: "Refactoring, maintenance and feature work" },
        { ja: "コーポレートサイト・LP制作、WordPress構築", en: "Corporate sites, landing pages, WordPress" },
      ],
    },
    {
      title: { ja: "経験のある業界", en: "Industries" },
      items: [
        { ja: "金融・決済 (FinTech)", en: "Finance and payments (FinTech)" },
        { ja: "医療", en: "Healthcare" },
        { ja: "物流", en: "Logistics" },
        { ja: "EC・アパレル", en: "E-commerce and apparel" },
        { ja: "不動産", en: "Real estate" },
        { ja: "飲食チェーン", en: "Restaurant chains" },
        { ja: "中小企業向け業務システム", en: "SMB business systems" },
      ],
    },
  ],

  experience: [
    {
      period: { ja: "2025.10 — 2026.05", en: "Oct 2025 — May 2026" },
      title: { ja: "フルスタックエンジニア", en: "Full-Stack Engineer" },
      org: { ja: "Rosso株式会社 · 業務委託・フルリモート", en: "Rosso Inc. · Contract · Fully remote" },
      body: {
        ja: "中小企業向けの案件進捗・売上・顧客情報を一元管理するWebシステムをフルスクラッチで新規構築。Java (Spring Boot) で認証・権限管理・案件データのREST APIを設計・実装し、React / TypeScript でカレンダー形式のスケジュール画面とカンバンボードUIを担当しました。フルスタックエンジニア2名と機能単位で分担し、Gitのブランチ運用を事前に合意することで遠隔開発でのコンフリクトを回避。AWS (EC2 / RDS) へのDockerデプロイ手順を標準化し、予定通りの納期でローンチしました。",
        en: "Built, from scratch, a system that unifies project progress, revenue and customer data for a small-business client. Designed and implemented the authentication, permissions and project-data REST APIs in Java (Spring Boot), and built the calendar schedule view and kanban board UI in React and TypeScript. Work was split by feature across three full-stack engineers; agreeing Git branching rules up front kept a fully remote team clear of conflicts. Standardised Docker deployment to AWS (EC2 / RDS) and shipped on the planned date.",
      },
      current: true,
    },
    {
      period: { ja: "2019.09 — 2024.12", en: "Sep 2019 — Dec 2024" },
      title: { ja: "ソフトウェアエンジニア", en: "Software Engineer" },
      org: { ja: "Codigo Pte. Ltd.（シンガポール）· 正社員", en: "Codigo Pte. Ltd. (Singapore) · Full-time" },
      body: {
        ja: "多業界向けのWebシステム・モバイルアプリの受託開発に従事。不動産向けのAI画像解析基盤 (Python / FastAPI)、決済処理API (Go)、医療機関向け予約アプリ (React Native / NestJS)、アパレルECのNuxt.jsリプレイス、物流の配送ステータス管理API (Spring Boot) と、バックエンドからフロントエンド・モバイルまで横断して担当しました。",
        en: "Delivered client web systems and mobile apps across many sectors: an AI image-analysis pipeline for real estate (Python / FastAPI), a payments processing API (Go), a patient booking app for clinics (React Native / NestJS), a Nuxt.js replatform of an apparel storefront, and delivery-status APIs for logistics (Spring Boot) — spanning backend, front-end and mobile.",
      },
    },
    {
      period: { ja: "2015.09 — 2019.08", en: "Sep 2015 — Aug 2019" },
      title: { ja: "コンピュータサイエンス学士", en: "BSc Computer Science" },
      org: { ja: "シンガポール工科大学 (SIT)", en: "Singapore Institute of Technology (SIT)" },
      body: {
        ja: "コンピュータサイエンスを専攻し、学士号を取得。卒業後はそのままシンガポールの受託開発企業でキャリアを開始しました。",
        en: "Read Computer Science to a bachelor's degree, then started straight into agency development work in Singapore.",
      },
    },
  ],

  skillGroups: [
    {
      key: "front",
      title: { ja: "フロントエンド", en: "Front end" },
      sub: { ja: "使っていて気持ちのいい画面", en: "Interfaces people enjoy using" },
      skills: ["TypeScript", "JavaScript", "React", "Next.js", "Vue.js", "Nuxt.js", "Gatsby", "HTML5 / CSS3", "Bootstrap"],
    },
    {
      key: "back",
      title: { ja: "バックエンド", en: "Back end" },
      sub: { ja: "API、業務のロジック、決済", en: "APIs, business logic, payments" },
      skills: ["Java", "Spring Boot", "Go", "Gin", "Node.js", "NestJS", "Python", "FastAPI", "Django", "PHP / Laravel", ".NET / VB.NET", "REST API", "Stripe"],
    },
    {
      key: "mobile",
      title: { ja: "スマホアプリ", en: "Mobile" },
      sub: { ja: "一つのコードで両方のストアへ", en: "One codebase, both stores" },
      skills: ["React Native", "Flutter", "FlutterFlow", "Firebase", "iOS", "Android"],
    },
    {
      key: "cloud",
      title: { ja: "データ・クラウド", en: "Data and cloud" },
      sub: { ja: "データベースとインフラ", en: "Databases and infrastructure" },
      skills: ["AWS (EC2 / S3 / RDS)", "Lambda", "Google Cloud", "PostgreSQL", "MySQL", "Redis", "Oracle", "SQL Server", "Docker", "Kubernetes", "Terraform", "Linux", "GitHub Actions"],
    },
    {
      key: "cms",
      title: { ja: "CMS・EC", en: "CMS and e-commerce" },
      sub: { ja: "御社の中で回せるサイト", en: "Sites your team can run" },
      skills: ["WordPress", "WooCommerce", "ACF", "Shopify", "MakeShop", "Wix", "Studio", "BASE", "ecforce", "EC-CUBE", "ヘッドレスCMS"],
    },
    {
      key: "ai",
      title: { ja: "AI・自動化", en: "AI and automation" },
      sub: { ja: "手作業を減らす", en: "Less manual work" },
      skills: ["PyTorch", "OpenCV", "RAG（出典つきAI検索）", "AIエージェント", "n8n", "LINE Messaging API", "Google Apps Script", "kintone", "Zapier / Make", "Excel VBA", "スクレイピング"],
    },
    {
      key: "design",
      title: { ja: "デザイン・ツール", en: "Design and tools" },
      sub: { ja: "ワイヤーフレームから運用まで", en: "From wireframe to day-to-day work" },
      skills: ["Figma", "Illustrator", "Photoshop", "UIデザイン", "Git", "Swagger", "Slack"],
    },
  ],

  principles: [
    {
      title: { ja: "先に決める", en: "Agree first" },
      body: {
        ja: "作り始める前に、画面と機能ごとに「何をどうするか」をすり合わせます。最後に慌てないための、いちばん大事な一歩です。",
        en: "Before any code, we agree on what each screen and feature should do. That's what keeps the end of a project calm.",
      },
    },
    {
      title: { ja: "早めに見せる", en: "See it early" },
      body: {
        ja: "動く画面を早めにお見せし、進み具合もこまめにご報告します。直すのが簡単なうちに、方向を決められます。",
        en: "You see real screens early and get regular progress updates, so you can steer while changes are still cheap.",
      },
    },
    {
      title: { ja: "確認は削らない", en: "Tested, not rushed" },
      body: {
        ja: "何をどう試すかを最初に決め、最後の確認は削りません。変更は本番の前に、複製の環境で試します。",
        en: "I decide up front what will be tested and how, and I don't cut those checks at the end. Changes are tried on a copy before they go live.",
      },
    },
    {
      title: { ja: "御社の手元に残す", en: "Yours to keep" },
      body: {
        ja: "コード、アカウント、資料は御社の手元に。触ったところの一覧もお渡しし、公開したあともお付き合いします。",
        en: "Code, accounts and documents stay with you, with a clear list of what changed. And I stick around after launch.",
      },
    },
  ],

  process: [
    { ja: "要件整理・技術選定", en: "Requirements and stack selection" },
    { ja: "設計・API仕様の共有", en: "Design and API specification" },
    { ja: "実装", en: "Implementation" },
    { ja: "テスト", en: "Testing" },
    { ja: "リリース・保守", en: "Release and maintenance" },
  ],
};
