/**
 * @file src/types/shop.ts
 * @description 全国中古＆ホビーショップ巡りマップで使用するすべての型定義・インターフェース群。
 *
 * 【なぜこのファイルが必要か】
 * TypeScriptの厳格な型チェック（`strict: true`）を活用し、店舗データ・看板プレート設定・
 * 取扱カテゴリ・移動手段・ルート計算結果・ユーザー設定の構造をコンパイル時に保証するためです。
 * また、TypeDocによるAPI仕様書自動生成の基盤となります。
 */

/**
 * 店舗チェーン大分類の識別子型。
 * オプション画面の店舗ON/OFFフィルタで使用される26グループを表します。
 */
export type ChainId =
  | 'hardoff'
  | 'hobbyoff'
  | 'offhouse'
  | 'bookoff'
  | 'surugaya'
  | 'geo'
  | 'furuichi'
  | 'otakarasouko'
  | 'mandai'
  | 'mangasouko'
  | 'otakara_market'
  | 'kanteidan'
  | 'animate'
  | 'lashinbang'
  | 'melonbooks'
  | 'mandarake'
  | 'iosys'
  | 'janpara'
  | 'pc_koubou'
  | 'inverse'
  | 'craft_chain'
  | 'yellowsubmarine'
  | 'popondetta'
  | 'volks'
  | 'cardlabo'
  | 'jungle';

/**
 * バルーンマーカー内に表示する個別ブランド看板プレートの識別子型。
 * 1つのチェーン大分類（例: `offhouse` や `anime_shop`、`craft_chain`）の中に複数のブランド看板が存在するため、
 * `ChainId` とは別に詳細なプレート識別子を定義しています。
 */
export type BrandPlateId =
  | 'hardoff'
  | 'bookoff'
  | 'bookoff_plus'
  | 'bookoff_sb'
  | 'offhouse'
  | 'modeoff'
  | 'garageoff'
  | 'liquoroff'
  | 'hobbyoff'
  | 'surugaya'
  | 'lashinbang'
  | 'mandarake'
  | 'melonbooks'
  | 'animate'
  | 'geo'
  | 'geo_mobile'
  | 'furuichi'
  | 'furuiti'
  | 'torekapark'
  | 'otakarasouko'
  | 'preyz'
  | 'ecotool'
  | 'ojamakan'
  | 'medio'
  | 'mandaishoten'
  | 'mandai'
  | 'mangasouko'
  | 'kanteidan'
  | 'iosys'
  | 'janpara'
  | 'pc_koubou'
  | 'goodwill'
  | 'inverse'
  | 'yuzawaya'
  | 'tokai'
  | 'okadaya'
  | 'pandorahouse'
  | 'yellowsubmarine'
  | 'popondetta'
  | 'otakara_market'
  | 'volks'
  | 'cardlabo'
  | 'jungle';

/**
 * 店舗が取り扱っている商品カテゴリ（親カテゴリ大分類）の識別子型。
 * オプション画面のカテゴリ階層ツリーフィルタの親ノードとして使用されます。
 */
export type CategoryId =
  | 'retro_game'
  | 'tcg'
  | 'figure_hobby'
  | 'pc_junk'
  | 'audio_inst'
  | 'book_media'
  | 'apparel_life'
  | 'craft';

/**
 * 店舗が取り扱っている詳細サブジャンル（小分類・30区分）の識別子型。
 *
 * 【なぜ詳細サブジャンル型が必要か】
 * 「ホビー」の中でもガンプラ・プラモデルを探す人と鉄道模型やフィギュアを探す人では目的の店舗が異なり、
 * 「手芸」の中でも生地・布地を探す人（コスプレ・ドール服）と毛糸・レースを探す人（編み物・ニッター）、
 * 工具やスマホなどをピンポイントで絞り込めるようにするためです。
 */
export type SubCategoryId =
  | 'sub_retro_game'
  | 'sub_modern_game'
  | 'sub_tcg_card'
  | 'sub_board_game'
  | 'sub_figure'
  | 'sub_plamo'
  | 'sub_minicar_rail'
  | 'sub_retro_toy'
  | 'sub_pc_junk'
  | 'sub_smartphone'
  | 'sub_camera'
  | 'sub_tool_diy'
  | 'sub_home_appliance'
  | 'sub_audio'
  | 'sub_instrument'
  | 'sub_vinyl_record'
  | 'sub_comic_book'
  | 'sub_doujin'
  | 'sub_anime_goods'
  | 'sub_otome_goods'
  | 'sub_cd_dvd'
  | 'sub_apparel'
  | 'sub_luxury_brand'
  | 'sub_outdoor_sport'
  | 'sub_car_bike'
  | 'sub_liquor'
  | 'sub_furniture_zakka'
  | 'sub_craft_fabric'
  | 'sub_craft_yarn'
  | 'sub_craft_parts';

/**
 * 出発地から店舗までのアクセス手段（移動モード）の識別子型。
 */
export type TravelModeId =
  | 'DRIVING_TOLL'
  | 'DRIVING_NO_TOLL'
  | 'TRANSIT'
  | 'BICYCLING'
  | 'WALKING';

/**
 * カテゴリフィルタの絞り込み条件モード型。
 * - `'OR'`: 選択したカテゴリ・詳細ジャンルのうち「どれか1つでも扱う」店舗を表示
 * - `'AND'`: 選択したカテゴリ・詳細ジャンルを「すべて扱う」大型店・複合店のみを表示
 */
export type CategoryMatchMode = 'OR' | 'AND';

/**
 * 右側リストパネルにおける店舗並び替え（ソート）順の識別子型。
 */
export type SortByMode = 'time_asc' | 'chain' | 'cat_count' | 'name';

/**
 * 地図描画エンジンの種類を表す型。
 * - `'google'`: 本家 Google Maps JavaScript API モード
 * - `'leaflet'`: APIキー不要で即座に動作する OpenStreetMap + Leaflet 内蔵モード
 */
export type MapEngineType = 'google' | 'leaflet';

/**
 * 店舗チェーン大分類のマスター定義インターフェース。
 * オプション画面の店舗ON/OFFチェックリストや店舗カードのバッジ配色に使用します。
 */
export interface ChainGroup {
  /** チェーン大分類の一意なID */
  id: ChainId;
  /** オプション画面に表示する正式名称 */
  name: string;
  /** 店舗カード等に表示する短縮名称 */
  shortName: string;
  /** ブランドを代表するメインカラー（16進数カラーコード） */
  color: string;
  /** バッジ背景等に使用する淡い背景色（16進数カラーコード） */
  bgLight: string;
  /** 視認性を高める絵文字アイコン */
  icon: string;
  /** バッジ用の1〜2文字テキスト */
  badgeText: string;
  /** このグループに含まれるサブブランド名称の配列 */
  subBrands: string[];
  /** このチェーンが標準で取り扱っている親カテゴリの配列 */
  defaultCategories: CategoryId[];
  /** 店名から自動判定する際のキーワード配列 */
  keywords: string[];
  /** 所属するチェーンジャンル見出し（例: "💻 PC・スマホ・デジタル系"） */
  genre: string;
}

/**
 * React UI上で `dangerouslySetInnerHTML` を使わずに看板プレートを描画するための構造化仕様。
 */
export type BrandPlateRender =
  | { kind: 'img'; src: string; alt: string }
  | { kind: 'geo' }
  | { kind: 'text'; text: string; spanClass?: string };

/**
 * 地図上の吹き出しバルーン内に描画するブランド看板プレートの仕様インターフェース。
 * 公式画像の縦横比と可読性を保持し、看板を特定できないブランドは名称で表示します。
 */
export interface BrandPlateSpec {
  /** この看板プレートが属するチェーン大分類ID（フィルタ連動用） */
  chainId: ChainId;
  /** CSSファイル（`style.css`）で定義されたプレート専用クラス名 */
  cls: string;
  /** 看板内部に描画するHTML文字列（地図のHTMLバルーン描画用） */
  html: string;
  /** Reactコンポーネント上で安全にJSX描画するための構造化データ */
  render?: BrandPlateRender;
}

/**
 * 詳細サブジャンル（小分類）のマスター定義インターフェース。
 */
export interface SubCategoryInfo {
  /** 詳細サブジャンルの一意なID */
  id: SubCategoryId;
  /** 所属する親カテゴリ（大分類）のID */
  parentId: CategoryId;
  /** オプション画面のツリー内に表示する詳細ジャンル正式名称 */
  name: string;
  /** 店舗カード内のタグやモーダルに表示する短縮名称 */
  shortName: string;
  /** 詳細ジャンルの絵文字アイコン */
  icon: string;
  /** 詳細ジャンルのテーマカラー（16進数カラーコード） */
  color: string;
}

/**
 * 取扱商品カテゴリ（親カテゴリ大分類）のマスター定義インターフェース。
 */
export interface CategoryInfo {
  /** 親カテゴリの一意なID */
  id: CategoryId;
  /** オプション画面に表示するカテゴリ正式名称 */
  name: string;
  /** 店舗カード内のタグに表示する短縮名称 */
  shortName: string;
  /** カテゴリの絵文字アイコン */
  icon: string;
  /** カテゴリのテーマカラー（16進数カラーコード） */
  color: string;
  /** この親カテゴリ配下に属する詳細サブジャンルIDの配列 */
  subCategories: SubCategoryId[];
}

/**
 * Google Maps Directions API に渡す移動手段文字列型。
 */
export type GoogleTravelModeString = 'DRIVING' | 'TRANSIT' | 'BICYCLING' | 'WALKING';

/**
 * アクセス手段（移動モード）のマスター定義および所要時間推計パラメータのインターフェース。
 *
 * 【なぜ推計パラメータが必要か】
 * 地図画面内に表示される数百件の店舗すべてに対して毎回ルート検索APIを呼び出すと、
 * API課金枠の枯渇やレート制限エラーが発生します。そのため、画面内の全店舗に対しては
 * 直線距離×迂回係数と平均速度モデルによるリアルタイム概算時間を常時表示し、
 * 店舗をクリックした際に実ルート検索APIで確定値に更新するハイブリッド設計としています。
 */
export interface TravelModeInfo {
  /** アクセス手段の一意なID */
  id: TravelModeId;
  /** オプション画面やルートカードに表示する名称 */
  name: string;
  /** ヘッダーのクイック切替ボタンに表示する短縮名称 */
  shortName: string;
  /** 移動手段の絵文字アイコン */
  icon: string;
  /** Google Maps Directions API に対応する移動モード名 */
  googleMode: GoogleTravelModeString;
  /** 高速道路を回避するかどうか（一般道優先モード時に `true`） */
  avoidHighways: boolean;
  /** 有料道路を回避するかどうか（一般道優先モード時に `true`） */
  avoidTolls: boolean;
  /** 直線距離から実道路距離を推計するための迂回係数（例: 1.28） */
  detourFactor: number;
  /** 近距離・一般道区間における平均移動速度（km/h） */
  baseSpeedKmh: number;
  /** 中長距離・高速道路または快速区間における平均移動速度（km/h） */
  highwaySpeedKmh: number;
  /** 乗車準備・駐車場入出庫・駅待ち等にかかる初期固定時間（分） */
  startupMinutes: number;
}

/**
 * 主要エリアへワンクリックでジャンプするためのプリセット座標定義インターフェース。
 */
export interface AreaPreset {
  /** エリアの表示名（例: 「千葉・蘇我/おゆみ野/稲毛/四街道」） */
  name: string;
  /** 中心の緯度（北緯） */
  lat: number;
  /** 中心の経度（東経） */
  lng: number;
  /** ジャンプ時の推奨ズームレベル */
  zoom: number;
}

/**
 * 店舗の閉店時間に対する「間に合う・間に合わない」判定ステータス型。
 * - `'open_ok'`: 閉店まで30分以上の余裕をもって到着でき「間に合う」状態
 * - `'closing_soon'`: 閉店前には到着できるが、閉店まで残り30分未満で「ギリギリ（閉店間際）」の状態
 * - `'closed_on_arrival'`: 到着予定時刻にはすでに営業終了しており「間に合わない（到着時閉店）」状態
 * - `'open_24h'`: 24時間営業のため常時「間に合う」状態
 * - `'before_open'`: 到着予定時刻が開店時刻より前（開店前到着）の状態
 * - `'unknown'`: 営業時間情報から時刻を抽出できず判定対象外の状態
 */
export type ClosingStatusType =
  | 'open_ok'
  | 'closing_soon'
  | 'closed_on_arrival'
  | 'open_24h'
  | 'before_open'
  | 'unknown';

/**
 * 出発時刻と移動所要時間から算出した、対象店舗の閉店時間に間に合うかどうかの判定結果インターフェース。
 *
 * 【なぜこの判定情報が必要か】
 * 中古＆ホビーショップは20:00閉店（ハードオフ等）から24:00閉店（お宝創庫・鑑定団等）まで店舗ごとに閉店時間が大きく異なります。
 * 移動所要時間だけでなく「今から（または指定時刻に）出発して閉店までに到着・買い物できるか」を
 * 地図ピンや店舗リスト上で即座に判別できるようにするためです。
 */
export interface ClosingStatusInfo {
  /** 閉店時間に対する到着判定ステータス */
  status: ClosingStatusType;
  /** 閉店までに到着可能かどうか（`closed_on_arrival` のみ `false`） */
  canMakeIt: boolean;
  /** 到着予定時刻の表示文字列（例: `"18:42着"`） */
  arrivalTimeText: string;
  /** 閉店時刻の表示文字列（例: `"20:00閉店"`, `"24:00閉店"`, `"24時間営業"`） */
  closingTimeText: string;
  /** 到着予定時刻から閉店時刻までの残り分数（24時間営業や不明時は `null`、閉店後到着時は負数） */
  remainingMinutes: number | null;
  /** 店舗リストやルートカードに表示する詳細判定ラベル（例: `"🟢 間に合う (18:42着 / 20:00閉店・残1時間18分)"`） */
  badgeLabel: string;
  /** 地図バルーン上のピルに表示する短縮判定ラベル（例: `"🟢間に合う"`, `"🟠残18分"`, `"🔴閉店後"`） */
  shortPinLabel: string;
}

/**
 * 出発地から各店舗への移動所要時間・距離・閉店判定の計算結果インターフェース。
 */
export interface TravelEstimate {
  /** 出発地からの直線距離（km） */
  straightKm?: number;
  /** 推定または実測の道路移動距離（km） */
  estRoadKm: number;
  /** 推定または実測の移動所要時間（分） */
  estMinutes: number;
  /** 画面表示用にフォーマットされた所要時間文字列（例: `"25分"`, `"1時間15分"`） */
  formattedTime: string;
  /** 画面表示用にフォーマットされた距離文字列（例: `"4.2km"`, `"18km"`） */
  formattedDist: string;
  /** 全区間の所要時間にGoogleの交通状況予測を使用したかどうか */
  trafficConsidered: boolean;
  /** 出発時刻と所要時間から算出した閉店時間に対する間に合う・間に合わない判定情報 */
  closingInfo?: ClosingStatusInfo;
}

/**
 * 店舗データのインターフェース。
 * `public/data/shops.json` から読み込まれる全国店舗データおよびユーザー追加店舗の構造を表します。
 */
export interface Shop {
  /** 店舗の一意なID（例: `"official_surugaya_15"`, `"hardoff_10201"`） */
  id: string;
  /** 店舗名（複合店の場合は「ハードオフ・ホビーオフ・ブックオフ…」のように連結された名称） */
  name: string;
  /** 代表チェーンID */
  chain: ChainId;
  /** 併設されている全チェーンIDの配列（複合店フィルタリング用） */
  chains?: ChainId[];
  /** バルーン内に縦積み表示するブランド看板プレートIDの配列 */
  brands?: BrandPlateId[];
  /** サブブランド表示名（例: `"BOOKOFF SUPER BAZAAR"`, `"駿河屋"`） */
  subBrand?: string;
  /** 取り扱っている親カテゴリ（大分類）IDの配列 */
  categories: CategoryId[];
  /** 取り扱っている詳細サブジャンル（小分類・30区分）IDの配列 */
  subCategories?: SubCategoryId[];
  /** 店舗の緯度（国土地理院API等でジオコーディング済みの正確な北緯） */
  lat: number;
  /** 店舗の経度（国土地理院API等でジオコーディング済みの正確な東経） */
  lng: number;
  /** 店舗の所在地住所 */
  address?: string;
  /** 営業時間文字列 */
  hours?: string;
  /** 複合店舗を構成する更新元ID。統合後も店舗の識別と更新履歴を維持します。 */
  sourceIds?: string[];
  /** 販売品目の確認状態。partialは構成店や商品分野の一部だけを確認できた状態です。 */
  assortmentStatus?: 'confirmed' | 'partial' | 'unverified' | 'user_edited';
  /** 店舗別公式販売品目の出典。掲載内容は実在庫の保証ではありません。 */
  assortmentSources?: AssortmentSource[];
  /** エリア探索で発見した一時表示の店舗かどうか（端末への永続保存はしない） */
  isCustom?: boolean;
  /** 現在の出発地・移動手段に対する所要時間計算結果（実行時に動的に付与） */
  _travel?: TravelEstimate;
}

/** 店舗別販売品目を再確認できる、公式出典の記録。 */
export interface AssortmentSource {
  /** 品目を確認できた構成店舗名 */
  name: string;
  /** この構成店のチェーン。系列フィルタで他店の品目を混入させないために使用します。 */
  chain: ChainId;
  /** この出典で確認できた親分類 */
  categories: CategoryId[];
  /** この出典で確認できた詳細分類 */
  subCategories: SubCategoryId[];
  /** 店舗ページ、または店舗別データAPIの公式URL */
  url: string;
  /** この掲載内容を確認した日（UTC、YYYY-MM-DD） */
  checkedAt: string;
  /** 分類根拠になった公式の品目表記 */
  labels: string[];
}

/**
 * 店名からの自動分類結果を表すインターフェース。
 */
export interface ShopClassification {
  /** 最優先されるメインチェーンID */
  chain: ChainId;
  /** 検出されたすべてのチェーンID配列 */
  chains: ChainId[];
  /** 検出されたすべての看板プレートID配列 */
  brands: BrandPlateId[];
  /** 検出されたサブブランド名 */
  subBrand: string;
  /** 店名だけでは取扱いを判断せず、空配列で返す親分類 */
  categories: CategoryId[];
  /** 店名だけでは取扱いを判断せず、空配列で返す詳細分類 */
  subCategories: SubCategoryId[];
}

/**
 * 出発地点（現在地・駅・指定座標）の情報を保持するインターフェース。
 */
export interface OriginLocation {
  /** 出発地の緯度 */
  lat: number;
  /** 出発地の経度 */
  lng: number;
  /** 出発地の表示ラベル（例: `"東京・秋葉原駅周辺"`, `"現在地 (GPS)"`） */
  name: string;
}

/**
 * 地図の現在表示領域（バウンディングボックス）を表すインターフェース。
 */
export interface MapBounds {
  /** 北端の緯度 */
  north: number;
  /** 南端の緯度 */
  south: number;
  /** 東端の経度 */
  east: number;
  /** 西端の経度 */
  west: number;
}

/**
 * ルート案内カードに表示するアクティブな経路情報のインターフェース。
 */
export interface ActiveRouteInfo {
  /** ルートカード上部のバッジ文字列（例: `"🚗💨 車（有料道路優先）"`） */
  modeBadge: string;
  /** ルートタイトル（例: `"秋葉原駅 ➔ 駿河屋 千葉駅前店"`） */
  title: string;
  /** 所要時間表示テキスト */
  durationText: string;
  /** 距離表示テキスト */
  distanceText: string;
  /** ルート計算エンジンの状態表示（例: `"Google Directions 実測"`, `"実道路ルート計算済"`） */
  engineText: string;
  /** 本家Googleマップのナビ画面を別タブで開くためのURL */
  googleMapsNavUrl: string;
  /** Yahoo!カーナビアプリでナビを開始するための起動URL（スキーム） */
  yahooNavUrl?: string;
  /** Appleマップで経路案内を開くためのURL */
  appleMapsNavUrl?: string;
  /** 巡回（ハシゴ）ルート時の経由店舗リスト */
  waypoints: Shop[];
  /** 計算した移動所要時間。現在の出発時刻から到着予測を再表示するために保持します。 */
  minutes?: number;
  /** 最終到着店舗。営業時間の判定に使用します。 */
  destination?: Shop;
  /** 到着予測と閉店判定の表示文字列 */
  arrivalText?: string;
}

/**
 * ブラウザの `localStorage` に永続化するユーザー設定のインターフェース。
 */
export interface UserPreferences {
  /** 保存された出発地情報 */
  origin: OriginLocation;
  /** 選択中のアクセス手段ID */
  travelMode: TravelModeId;
  /** 所要時間上限フィルタ（分、150は無制限） */
  maxMinutes: number;
  /** 地図ピン上に所要時間バッジを常時表示するかどうか */
  showPinTime: boolean;
  /** 地図上に出発地からの15分/30分/60分到達目安サークルを表示するかどうか */
  showTimeCircles: boolean;
  /** ONになっているチェーンIDの配列 */
  enabledChains: ChainId[];
  /** 保存時に存在したチェーン。新規追加チェーンを初回だけONにするために保持します。 */
  knownChains?: ChainId[];
  /** ONになっている取扱親カテゴリIDの配列 */
  enabledCategories: CategoryId[];
  /** ONになっている詳細サブジャンルIDの配列 */
  enabledSubCategories?: SubCategoryId[];
  /** カテゴリ絞り込みのOR/ANDモード */
  categoryMatchMode: CategoryMatchMode;
  /** 到着時に閉店している（間に合わない）店舗を地図・リストから除外するかどうか */
  hideClosedOnArrival?: boolean;
  /** 出発時刻の指定方式 */
  departureTimeMode?: 'now' | 'custom';
  /** 任意指定の出発時刻（HH:mm） */
  customDepartureTime?: string;
}

/**
 * 地図カメラ（中心座標・ズーム倍率）の移動指示パラメータを保持するインターフェース。
 *
 * 【なぜこのインターフェースが必要か】
 * 店舗リストのカードクリック、ヘッダーのプリセット地域ジャンプ、現在地ボタン押下など、
 * 外部のUIコンポーネントから地図コンポーネント（Google Maps / Leaflet）に対して
 * 視点移動（パン・ズーム）を安全かつ宣言的に要求するためです。
 * 同一店舗・同一座標への連続クリック時でもReactの `useEffect` が状態変化を確実に検知できるよう、
 * リクエストごとにインクリメントされる更新シーケンス番号（`seq`）を内包しています。
 */
export interface CameraTarget {
  /**
   * 移動先中心の緯度（10進法表記の北緯度数、例: 35.698383）。
   * 日本国内はおよそ北緯24度〜46度の範囲となります。
   */
  lat: number;

  /**
   * 移動先中心の経度（10進法表記の東経度数、例: 139.773128）。
   * 日本国内はおよそ東経122度〜153度の範囲となります。
   */
  lng: number;

  /**
   * 変更後の推奨ズームレベル（1〜20）。
   * 省略された場合は現在の地図のズーム倍率を維持したまま中心座標のみをパン移動します。
   * 店舗フォーカス時は一般に `15` または `16`、広域エリアジャンプ時は `11`〜`13` が指定されます。
   */
  zoom?: number;

  /**
   * 同一座標への連続再ジャンプ要求を検知するための更新シーケンス番号。
   * 座標やズーム値が直前と同一であっても、ユーザーが店舗カードを再度クリックした場合に
   * `useEffect` によるカメラ移動・バルーン再展開処理を発火させるために呼び出し毎に加算されます。
   */
  seq: number;
}

