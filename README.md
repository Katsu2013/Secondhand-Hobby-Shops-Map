# ホビめぐ（Hobimegu） - 全国中古＆ホビーショップ巡りマップ 🗺️✨

[![CI](https://github.com/Katsu2013/Secondhand-Hobby-Shops-Map/actions/workflows/ci.yml/badge.svg)](https://github.com/Katsu2013/Secondhand-Hobby-Shops-Map/actions/workflows/ci.yml)
[![Scheduled Official Shop Data Update & Deploy](https://github.com/Katsu2013/Secondhand-Hobby-Shops-Map/actions/workflows/update-shops.yml/badge.svg)](https://github.com/Katsu2013/Secondhand-Hobby-Shops-Map/actions/workflows/update-shops.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue.svg)](tsconfig.json)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**公開ページ:** https://katsu2013.github.io/Secondhand-Hobby-Shops-Map/

> **探す手間ゼロ。現在地や指定駅から「今から行ける」ホビー・中古ショップを即座に一覧・ルート案内。**
> ハードオフ、ホビーオフ、駿河屋、アニメイト、ゲオ、イエローサブマリン、ポポンデッタ、ボークス、カードラボ、手芸店など、全国 **約 3,300 店舗**（2026年12月時点で 3,306 店舗・毎日自動更新）の最新情報を網羅した巡回マップウェブアプリです。

---

## 🌟 主な特徴・機能

### 1. 全国 約 3,300 店舗・26チェーン・6ジャンル体系
各チェーンの公式サイトや一次情報API等から取得し、国土地理院APIにより番地レベルでジオコーディングされたデータベースを内蔵しています（店舗数は毎日の自動更新により変動します）。
オプション画面ではジャンル別の小見出しおよび30区分の詳細サブジャンルにより、目的の店舗を直感的に絞り込めます。

| ジャンル分類 | 収録チェーン（全26チェーン） |
| :--- | :--- |
| **💻 PC・スマホ・デジタル系** | イオシス、じゃんぱら、パソコン工房 / グッドウィル、ショップインバース |
| **🏠 総合リユース・ハードオフ系** | ハードオフ、ホビーオフ、オフハウス（モード / ガレージ / リカー含）、ブックオフ（SUPER BAZAAR / PLUS含）、駿河屋 |
| **🎮 ゲーム・エンタメ・大型リユース系** | ゲオ（GEO / ゲオモバイル）、古本市場・ふるいち・トレカパーク、お宝創庫グループ、万代 / 万代書店、マンガ倉庫、お宝あっとマーケット / クイーンオフ、鑑定団グループ |
| **✨ アニメ・キャラクター・同人系** | アニメイト、らしんばん、メロンブックス、まんだらけ |
| **🎲 ホビー・模型・カード専門店系** | イエローサブマリン、ポポンデッタ、ボークス、カードラボ、ジャングル |
| **🧵 手芸・ハンドメイド・クラフト系** | ユザワヤ / クラフトハートトーカイ / オカダヤ / パンドラハウス |

### 2. ハードオフ公式アプリ風「縦積みブランド看板バルーン」
ハードオフ＋ホビーオフ＋オフハウスのような大型複合店では、公式アプリのように各ブランドの看板プレートを縦に積み重ねて表示します。
オプション設定で特定のチェーン（例: オフハウス）をOFFにすると、そのブランドの看板プレートだけがリアルタイムに除外されます。

### 3. APIキー不要のハイブリッド地図エンジン
- **内蔵マップ（OpenStreetMap + Leaflet）**: APIキーを入力することなく、初回アクセス時から即座に全国の店舗表示・検索・所要時間確認・ルート案内が使えます。
- **Google Maps モード**: お手持ちの Google Maps API キーを画面内の設定モーダルから入力することで、ストリートビュー、航空写真、およびリアルタイム渋滞予測を考慮したルート検索へいつでもアップグレード可能です。

### 4. 5つの移動手段 ＆ ハイブリッド所要時間計算
- **対応移動モード（5種類）**:
  - 🚗💨 車（有料道路優先）
  - 🚗 車（一般道優先）
  - 🚃 電車・バス（公共交通）
  - 🚲 自転車
  - 🚶 徒歩
- **2段階速度モデル（市街地＋幹線・高速）**: 地図画面内の全店舗に対して、直線距離×迂回係数と速度モデルによるリアルタイム概算時間を常時表示（待ち時間ゼロ）。
- 店舗をクリックした際は、Google Routes/Directions API、Mapbox Directions API（トークン設定時）、または OSRM（Open Source Routing Machine）による実道路ルート検索へ更新されます。

### 5. リアルタイム「閉店に間に合うか」到着判定
店舗ごとに大きく異なる営業時間（20:00閉店、22:00閉店、深夜営業、24時間営業など）を自動解析。
出発時刻（現在時刻または指定時刻）と移動所要時間から、到着時に店舗が開いているかを判定して色分け表示します：
- 🟢 **間に合う**: 閉店まで30分以上の十分な買い物時間がある状態
- 🟠 **ギリギリ**: 閉店前には着けるが、残り30分未満の状態
- 🔴 **間に合わない**: 到着予定時刻にはすでに閉店している状態（「間に合わない店舗を非表示」フィルタ連動）
- 🔵 **開店前着**: 朝の出発などで開店前に到着する状態

### 6. 最適巡回（ハシゴ）ルート検索
休日に複数店舗を巡りたい時、気になる店舗を「+巡回ハシゴ」ボタンでリストに追加するだけで、最近傍法（Nearest Neighbor）により最も効率的な立ち寄り順序へ自動整列。複数店舗を巡る最適ルートと合計所要時間を一度に計算します。

---

## 🛠️ 自動更新パイプライン（GitHub Actions）

本リポジトリは、**毎日午前 03:00 JST (18:00 UTC)** に GitHub Actions が自動起動し、最新の店舗データを巡回・更新しています：

```mermaid
flowchart LR
    A["各社公式サイト・API<br/>(ハードオフ・駿河屋・ゲオ等)"] -->|毎朝03:00自動取得| B["scripts/update_all_official_data.py"]
    B --> C["国土地理院API<br/>番地ジオコーディング"]
    C --> D["データ整合性検証<br/>(前回比85%ガード等)"]
    D --> E["data/shops.json<br/>(全国約3,300店舗)"]
    E --> F["TypeScript / Vite ビルド"]
    F --> G["GitHub Pages 自動デプロイ 🚀"]
```

- **安全ガード機能**: 相手先サイトの障害やメンテナンス時にデータが破損（0件など）しないよう、最小期待件数チェック・レコード検証・前回比85%未満の異常検知時は自動的に既存データを維持し、原子的な書き込みを行います。
- **識別可能なUser-Agentと負荷配慮**: 自動巡回スクリプトは識別可能なプロジェクトUser-Agent（`SecondhandHobbyShopsMap/1.0 (+https://github.com/Katsu2013/Secondhand-Hobby-Shops-Map)`）とキャッシュを使用し、対象サービスの利用条件および負荷に配慮して運用します。
- **手動実行**: GitHub の [Actions タブ](https://github.com/Katsu2013/Secondhand-Hobby-Shops-Map/actions) から `workflow_dispatch` によりいつでも手動で最新化を実行できます。

---

## 💻 開発環境・コマンド一覧

### 必要要件
- **Node.js**: v20.19 以上 / v22.12 以上 / v24.x（推奨）
- **Python**: 3.10 以上（3.12 推奨、データ更新スクリプト実行時）

### セットアップ
```bash
# リポジトリのクローン
git clone https://github.com/Katsu2013/Secondhand-Hobby-Shops-Map.git
cd Secondhand-Hobby-Shops-Map

# 依存パッケージのインストール
npm install
```

### コマンド一覧
| コマンド | 説明 |
| :--- | :--- |
| `npm run dev` | 開発サーバーを起動（`http://localhost:8080/`、ローカル専用） |
| `npm run build` | TypeScript型チェック（`tsc -b`）およびVite本番バンドル |
| `npm test` | Node.js ユニットテスト実行 |
| `npm run test:data` | Python データパイプラインテスト実行 |
| `npm run docs` | TypeDoc による API 仕様書HTML自動生成（`docs/typedoc/` 配下） |
| `npm run update-data` | 全チェーンの公式サイトから最新店舗データを取得しマスターDBを再構築 |
| `npm run preview` | 本番ビルド成果物（`dist/`）をローカルでプレビュー確認 |

> [!WARNING]
> **開発サーバーの外部公開禁止**: `npm run dev`（Vite 開発サーバー）は `localhost` でのローカル開発専用です。セキュリティ上、`--host` 指定・LAN公開・トンネルサービス等による外部公開は行わないでください。

---

## 📁 ディレクトリ構成

```text
├── .github/
│   ├── dependabot.yml          # npm / GitHub Actions の自動更新設定
│   └── workflows/              # GitHub Actions ワークフロー定義
│       ├── ci.yml              # PR・push時の自動テスト＆ビルド検証
│       ├── update-shops.yml    # 毎日午前3時実行の店舗自動更新＆デプロイ
│       └── deploy.yml          # mainブランチ更新時の自動デプロイ
├── LICENSE                     # MIT ライセンス本文
├── data/                       # 配布用店舗マスターデータベース
│   └── shops.json              # 検証済みの全国店舗JSON（毎日自動更新）
├── docs/                       # ドキュメントディレクトリ
│   └── typedoc/                # TypeDoc により自動生成されたAPI仕様書
├── public/                     # Vite 公開静的ファイル
│   ├── favicon.svg             # アプリ公式ロボットピンアイコン
│   └── data/shops.json         # アプリ実行時に参照される店舗データ
├── scripts/                    # Python データ収集・ビルドスクリプト群
│   ├── update_all_official_data.py # 全チェーン自動更新バッチ本体
│   ├── geocode_and_build.py    # 国土地理院ジオコーディング＆統合ビルド
│   ├── gsi_geocode_cache.json  # ジオコーディングAPIのローカル永続キャッシュ
│   └── official_*.json         # 各チェーンの公式店舗データスナップショット
├── src/                        # React + TypeScript ソースコード
│   ├── components/             # UIコンポーネント群
│   │   ├── HeaderBar.tsx       # 上部ヘッダー（移動手段・主要エリアジャンプ）
│   │   ├── MapCanvas.tsx       # 地図描画キャンバス（Leaflet / Google Maps）
│   │   ├── OptionsPanel.tsx    # オプション設定パネル（チェーン/カテゴリ絞り込み）
│   │   ├── ShopListPanel.tsx   # 画面内店舗一覧リスト＆巡回ハシゴバー
│   │   └── Modals.tsx          # Google Maps APIキー設定モーダル
│   ├── config/                 # マスターデータ定義
│   │   └── shopMaster.ts       # チェーン定義、看板仕様、移動推計、閉店判定
│   ├── services/               # サービス層
│   │   ├── mapService.ts       # ジオコーディング、Mapbox/OSRM、探索サービス
│   │   ├── routeService.ts     # ルート検索・交通予測取得サービス
│   │   ├── shopValidation.ts   # 店舗データの実行時整合性バリデーション
│   │   └── storageService.ts   # localStorage 永続化サービス
│   ├── types/                  # 型定義
│   │   ├── shop.ts             # アプリケーション共通インターフェース・型
│   │   └── googleMapsGlobal.d.ts # Google Maps 動的ロード用アンビエント型宣言
│   ├── App.tsx                 # ルートコンポーネント（状態統合管理）
│   └── main.tsx                # アプリケーションエントリーポイント
└── tests/                      # 自動テストスイート
    ├── *.test.cjs              # Node.js テストファイル
    └── test_*.py               # Python テストファイル
```

---

## 🔒 プライバシーとセキュリティ

### 位置情報・ローカル保存・外部送信先
本アプリは専用のバックエンドサーバーを持たない静的ウェブアプリですが、各種地図・経路機能の提供にあたり、**ブラウザ内保存**および**外部APIへの座標・検索条件の送信**を行います。

- **位置情報（GPS）と `localStorage` 保存**:
  - 初回アクセス時および「現在地(GPS)を取得」ボタン押下時に、ブラウザの Geolocation API で位置情報の許可を求めます（拒否された場合は東京・秋葉原駅周辺などの初期位置を維持します）。
  - 設定した出発地座標・フィルタ条件・移動手段等は、利便性のためブラウザの `localStorage`（`REUSE_MAP_USER_PREFS_V1`）に保存されます。
- **外部APIへの送信先と送信データ**:

| 送信先サービス | 送信される情報 | 利用タイミング・備考 |
| :--- | :--- | :--- |
| **OpenStreetMap タイル** (`tile.openstreetmap.org`) | 表示中の地図タイル座標 | 内蔵マップ表示時 |
| **Mapbox API** (`api.mapbox.com`) | 出発地座標・対象店舗座標・出発時刻 | トークン設定時。表示中エリア内の上位店舗の所要時間自動実測（セッション上限200リクエスト）およびルート検索時 |
| **OSRM 公開エンドポイント** (`router.project-osrm.org`, `routing.openstreetmap.de`) | 出発地座標・対象店舗座標 | Mapbox / Google 未使用時のルート検索時（リクエスト間隔制御あり） |
| **OpenStreetMap Nominatim** (`nominatim.openstreetmap.org`) | 入力した駅名・住所クエリ | 内蔵マップでの出発地検索時 |
| **OpenStreetMap Overpass API** (`overpass-api.de`, `overpass.kumi.systems`) | 表示中の地図矩形座標 | 「このエリアの店舗をさらに探索」押下時 |
| **Google Maps Platform** (`maps.googleapis.com`) | 入力したAPIキー・座標・検索語 | ユーザー自身が Google Maps API キーを設定した場合のみ |
| **外部ナビアプリ**（Googleマップ / Yahoo!カーナビ / Appleマップ） | 出発地座標・目的地情報 | ルート案内カードの外部ナビボタン押下時のみ |

> [!IMPORTANT]
> **Mapbox トークンの運用上の注意**: `VITE_MAPBOX_ACCESS_TOKEN` を設定してビルドした場合、Vite の仕様上パブリックトークンがクライアント側バンドルに埋め込まれ、来訪者のブラウザから直接 Mapbox API が呼び出されます。デプロイ運用時は **Mapbox ダッシュボード側で URL 制限（Allowed URLs）、最小権限スコープ、および利用上限・請求アラートを必ず設定してください**。

### APIキー管理とXSS対策
- **Google Maps API キー**: 画面内の設定モーダルから入力されたキーのみをブラウザの `localStorage` に保存します。URLクエリ（`?apiKey=` / `?key=`）経由の取り込みは廃止しており、誤ってクエリ付きで開いた場合もキーを取り込まず URL バーから該当パラメータを除去します。
- **XSS対策**: 店舗カード上のブランド看板は `dangerouslySetInnerHTML` を使わず React JSX で描画し、地図ピン（Leaflet / Google Maps OverlayView）用のHTML文字列生成でもシングルクォート（`'`）を含む特殊文字を一律にHTMLエスケープしています。また、配布JSONは読み込み時に座標・型・出典URL（`https://` 限定）を実行時検証しています。

---

## 📜 ライセンス

本プロジェクトは [MIT License](LICENSE) のもとで公開されています。
各店舗チェーンの名称・ブランド看板・ロゴ等の商標権および知的財産権は各企業に帰属します。
本アプリは各社公式サイト等で一般公開されている一次情報に基づいており、各店舗の実在庫やリアルタイムの営業を保証するものではありません。
