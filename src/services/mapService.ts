/**
 * @file src/services/mapService.ts
 * @description Google Maps SDK の動的ロード、地名ジオコーディング（Google Geocoder / Nominatim）、
 * 実道路ルート検索（Google Directions / OSRM）、および表示エリア内の新規店舗スキャンを行うサービス層。
 *
 * 【なぜこのサービス層が必要か】
 * 外部API（Google Maps API / OpenStreetMap Nominatim / OSRM / Overpass API）との非同期通信処理を
 * UIコンポーネントから分離し、APIキー未設定時やレート制限時にも確実にフォールバック動作させるためです。
 */

import { classifyShopByName, estimateTravelInfo, calcStraightDistanceKm } from '../config/shopMaster';
import type { ChainId, MapBounds, OriginLocation, Shop, TravelModeInfo } from '../types/shop';

/** StrictMode等から同時に要求されてもSDKを二重ロードしないためのPromise。 */
let googleSdkPromise: Promise<void> | null = null;
/** 現在ロードしているキー。キー変更時はページ再読込で切り替えます。 */
let googleSdkKey = '';
/** 認証失敗時に最新のアプリインスタンスへ通知するコールバック。 */
let notifyGoogleAuthFailure: () => void = () => {};

/**
 * Google Maps JavaScript API のスクリプトタグを動的に `<head>` へ挿入してロードします。
 *
 * 【なぜ動的ロードにするか】
 * ユーザーが画面上の「Google Maps API設定」モーダルから後からAPIキーを入力した場合でも、
 * ページを再読み込みすることなく即座に本家Googleマップエンジンへ切り替えられるようにするためです。
 *
 * @param apiKey - ユーザーが設定したGoogle Maps JavaScript APIキー
 * @returns スクリプトの読み込み完了時に解決されるPromise
 */
export function loadGoogleMapsSdk(apiKey: string, onAuthFailure: () => void = () => {}): Promise<void> {
  // 認証はscript.onload後に失敗することもあるため、Promiseとは独立してアプリへ通知する。
  notifyGoogleAuthFailure = onAuthFailure;
  if (googleSdkPromise && googleSdkKey === apiKey) return googleSdkPromise;
  googleSdkKey = apiKey;
  googleSdkPromise = new Promise((resolve, reject) => {
    /** 応答がないSDKのロードを打ち切るタイマー */
    const timer = setTimeout(() => reject(new Error('Google Maps SDK timeout')), 20000);
    window.gm_authFailure = () => {
      clearTimeout(timer);
      notifyGoogleAuthFailure();
      reject(new Error('Google Maps API Authentication Failure'));
    };
    if (window.google?.maps) { clearTimeout(timer); resolve(); return; }
    /** 既存のSDKタグ */
    const existing = document.getElementById('google-maps-sdk');
    existing?.remove();
    /** SDK読み込み用script */
    const script = document.createElement('script');
    script.id = 'google-maps-sdk';
    script.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(apiKey) + '&libraries=places,geometry&language=ja&region=JP';
    script.async = true;
    script.onload = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); reject(new Error('Google Maps SDK load failed')); };
    document.head.appendChild(script);
  });
  return googleSdkPromise;
}

/**
 * 駅名や住所などのテキストクエリから緯度・経度座標を検索（ジオコーディング）します。
 *
 * 【なぜ2段階の検索を行うか】
 * Google Maps モード稼働中は精度の高い `google.maps.Geocoder` を優先利用し、
 * APIキー未設定時やエラー時にはキー不要の OpenStreetMap Nominatim API へ自動フォールバックすることで、
 * どのモードでも出発地の駅名・地名検索が確実に機能するようにするためです。
 *
 * @param query - 検索する駅名・地名・住所（例: `"千葉駅"`, `"秋葉原"`）
 * @param useGoogleGeocoder - Google Geocoder を優先使用するかどうか
 * @returns 検索された座標と名称（見つからない場合は `null`）
 */
export async function geocodeLocationQuery(
  query: string,
  useGoogleGeocoder: boolean
): Promise<OriginLocation | null> {
  /** 前後の空白を除去した検索クエリ */
  const trimmedQuery = (query || '').trim();
  if (!trimmedQuery) return null;

  // 1. Google Geocoder が利用可能な場合は優先して問い合わせる
  if (useGoogleGeocoder && window.google && window.google.maps) {
    const googleResult = await new Promise<OriginLocation | null>((resolve) => {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: trimmedQuery, region: 'JP' }, (results, status) => {
        if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
          const loc = results[0].geometry.location;
          resolve({
            lat: loc.lat(),
            lng: loc.lng(),
            name: trimmedQuery,
          });
        } else {
          resolve(null);
        }
      });
    });
    if (googleResult) {
      return googleResult;
    }
  }

  // 2. OpenStreetMap Nominatim API によるフォールバック検索
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=jp&limit=1&q=${encodeURIComponent(
      trimmedQuery
    )}`;
    const response = await fetch(url, { headers: { 'Accept-Language': 'ja' } });
    const data = (await response.json()) as Array<{ lat: string; lon: string }>;
    if (Array.isArray(data) && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        name: trimmedQuery,
      };
    }
  } catch (err) {
    console.warn('Nominatim ジオコーディングエラー:', err);
  }

  return null;
}

/**
 * OSRM（Open Source Routing Machine）による道路ルート計算結果のインターフェース。
 */
export interface OsrmRouteResult {
  /** 算出された所要時間（分） */
  minutes: number;
  /** 算出された総走行距離（km） */
  distanceKm: number;
  /** 地図上にポリラインを描画するための `[lat, lng]` 座標配列 */
  latLngPath: Array<[number, number]>;
  /** 実道路ルート計算に成功したか（失敗時は直線フォールバック） */
  isRoadRoute: boolean;
  /** 交通予測・道路回避への対応状況を示す説明 */
  description: string;
}

/**
 * OSRM API を使用して出発地から1つ以上の目的地（巡回対応）への実道路ルートと所要時間を計算します。
 *
 * 【なぜこの処理が必要か】
 * Google Maps APIキー未設定時や、日本の公共交通機関モード（Google Directions APIがルートを返さないケース）でも、
 * 道路網に沿ったリアルなルート形状（ポリライン）と距離・所要時間を算出してユーザーに提示するためです。
 *
 * @param origin - 出発地点の座標情報
 * @param shopsList - 目的地となる店舗の配列（単一店舗または巡回順の複数店舗）
 * @param mode - 選択されているアクセス手段の定義オブジェクト
 * @returns 所要時間・距離・ポリライン座標配列を含む `OsrmRouteResult`
 */
/** 公開OSRMサービスへの検索開始時刻。過剰な連続リクエストを避けます。 */
let nextOsrmRequestAt = 0;
/** 中止済みの検索が待ち行列の時間枠を占有しないための開始待ち列 */
let osrmQueue: Promise<void> = Promise.resolve();

/**
 * 公開経路サービスの開始間隔を守り、中止時は待機を解除します。
 * @param signal - 通信と共通の中止シグナル
 * @returns 開始可能になったとき解決するPromise
 */
function waitForOsrmSlot(signal: AbortSignal): Promise<void> {
  /** 直前の開始待ちが完了してから次の枠を確認します。 */
  const slot = osrmQueue.then(async () => {
    if (signal.aborted) throw new DOMException('中止', 'AbortError');
    /** 次の開始までに必要な待機時間 */
    const delay = Math.max(0, nextOsrmRequestAt - Date.now());
    if (delay > 0) await new Promise<void>((resolve, reject) => {
      /** 待機中の中止処理 */
      const abort = (): void => { clearTimeout(timer); reject(new DOMException('中止', 'AbortError')); };
      /** 待機完了時はイベントを除去します。 */
      const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, delay);
      signal.addEventListener('abort', abort, { once: true });
    });
    if (signal.aborted) throw new DOMException('中止', 'AbortError');
    nextOsrmRequestAt = Date.now() + 1100;
  });
  osrmQueue = slot.catch(() => {});
  return slot;
}

/**
 * 移動手段に対応する Mapbox プロファイル名を返します。
 * 公共交通（TRANSIT）は非対応のため `null` を返します。
 */
function getMapboxProfile(mode: TravelModeInfo): string | null {
  if (mode.googleMode === 'WALKING') return 'mapbox/walking';
  if (mode.googleMode === 'BICYCLING') return 'mapbox/cycling';
  if (mode.googleMode === 'TRANSIT') return null;
  return 'mapbox/driving-traffic';
}

/**
 * 自動車モードの道路回避条件（高速道路・有料道路）から Mapbox の `exclude` パラメータ値を生成します。
 */
function getMapboxExcludeParam(mode: TravelModeInfo): string | null {
  if (mode.googleMode !== 'DRIVING') return null;
  const excludes: string[] = [];
  if (mode.avoidHighways) excludes.push('motorway');
  if (mode.avoidTolls) excludes.push('toll');
  return excludes.length > 0 ? excludes.join(',') : null;
}

/**
 * Mapbox Directions / Matrix API 用の `depart_at` タイムスタンプ（`YYYY-MM-DDThh:mm:ssZ`）を生成します。
 * 現在時刻から60秒以内の場合は省略（`null`）し、Mapbox 最新のリアルタイム渋滞を利用します。
 */
function formatMapboxDepartAt(departure?: Date, nowMs = Date.now()): string | null {
  if (!departure || !Number.isFinite(departure.getTime())) return null;
  if (departure.getTime() - nowMs <= 60000) return null;
  return departure.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/**
 * Mapbox Directions API（Traffic対応プロファイル）を呼び出して、
 * 渋滞・一般道優先（高速/有料回避）・出発時刻を考慮した実道路ルート・所要時間・距離を取得します。
 *
 * @param origin - 出発地点
 * @param shopsList - 訪問順の店舗リスト
 * @param mode - 選択されている移動モード
 * @param token - Mapbox パブリックアクセストークン
 * @param signal - 中止シグナル
 * @param departure - 出発予定日時（未来時刻指定時に `depart_at` として送信）
 * @returns 取得成功時は経路結果オブジェクト、非対応モードや失敗時は null
 */
export async function fetchMapboxRouteData(
  origin: OriginLocation,
  shopsList: readonly Shop[],
  mode: TravelModeInfo,
  token: string,
  signal?: AbortSignal,
  departure?: Date
): Promise<{
  minutes: number;
  distanceKm: number;
  latLngPath: Array<[number, number]>;
  isRoadRoute: boolean;
  trafficConsidered: boolean;
  description: string;
} | null> {
  if (!token || !shopsList.length) return null;

  const profile = getMapboxProfile(mode);
  if (!profile) {
    // Mapbox Directions は公共交通（TRANSIT）非対応のためフォールバックへ委譲
    return null;
  }

  // Mapbox API は [経度, 緯度] の順序
  const coords = [origin, ...shopsList].map(p => `${p.lng},${p.lat}`).join(';');
  const params = new URLSearchParams({
    access_token: token,
    geometries: 'geojson',
    overview: 'full',
  });
  const exclude = getMapboxExcludeParam(mode);
  if (exclude) params.set('exclude', exclude);
  const isTraffic = profile === 'mapbox/driving-traffic';
  const departAt = isTraffic ? formatMapboxDepartAt(departure) : null;
  if (departAt) params.set('depart_at', departAt);

  const url = `https://api.mapbox.com/directions/v5/${profile}/${coords}?${params.toString()}`;

  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`Mapbox HTTP ${response.status}`);
    const data = await response.json() as {
      code?: string;
      routes?: Array<{
        duration: number;
        distance: number;
        geometry: { coordinates: Array<[number, number]> };
      }>;
    };

    const route = data.routes?.[0];
    if (data.code === 'Ok' && route && Number.isFinite(route.duration) && Number.isFinite(route.distance) && route.geometry?.coordinates?.length) {
      const minutes = Math.max(1, Math.ceil(route.duration / 60));
      const distanceKm = route.distance / 1000;
      // coordinates は [lng, lat] なので [lat, lng] に変換
      const latLngPath: Array<[number, number]> = route.geometry.coordinates.map(p => [p[1], p[0]]);
      const description = isTraffic
        ? exclude
          ? 'Mapbox交通予測・渋滞考慮（一般道優先）'
          : 'Mapbox交通予測・渋滞考慮'
        : 'Mapbox経路に基づく概算';

      return {
        minutes,
        distanceKm,
        latLngPath,
        isRoadRoute: true,
        trafficConsidered: isTraffic,
        description,
      };
    }
  } catch (error) {
    if (signal?.aborted) throw error;
    console.warn('Mapboxルート取得に失敗したためOSRMへフォールバックします:', error);
  }

  return null;
}

/**
 * 地図ピン・一覧表示の所要時間を実測値へ更新するため、複数店舗の移動時間・距離を Mapbox から一括取得します。
 *
 * - 高速優先・自転車・徒歩（`exclude` 不要）：Mapbox Matrix API（1リクエストで最大9〜24店舗を一括取得）を使用します。
 * - 一般道優先（`exclude=motorway,toll` 必須）：Matrix API が `exclude` 非対応のため、
 *   ポリライン省略の軽量 Mapbox Directions API（`overview=false&steps=false`）を並列数を抑えて取得します。
 *
 * @param origin - 出発地点
 * @param shopsList - 未キャッシュの対象店舗配列
 * @param mode - 選択されている移動モード
 * @param token - Mapbox パブリックアクセストークン
 * @param departure - 出発予定日時
 * @param signal - 中止シグナル
 * @returns 店舗IDをキーとした実測所要時間・距離の Map
 */
export async function fetchMapboxTravelTimesBatch(
  origin: OriginLocation,
  shopsList: readonly Shop[],
  mode: TravelModeInfo,
  token: string,
  departure?: Date,
  signal?: AbortSignal
): Promise<Map<string, { minutes: number; distanceKm: number; trafficConsidered: boolean }>> {
  const results = new Map<string, { minutes: number; distanceKm: number; trafficConsidered: boolean }>();
  if (!token || !shopsList.length) return results;

  const profile = getMapboxProfile(mode);
  if (!profile) return results;

  const isTraffic = profile === 'mapbox/driving-traffic';
  const exclude = getMapboxExcludeParam(mode);
  const departAt = isTraffic ? formatMapboxDepartAt(departure) : null;

  // 1. 一般道優先など exclude が必要な場合は軽量 Directions API を使用（同時4並列）
  if (exclude) {
    const concurrency = 4;
    let cursor = 0;
    const worker = async (): Promise<void> => {
      while (cursor < shopsList.length) {
        if (signal?.aborted) return;
        const shop = shopsList[cursor++];
        const coords = `${origin.lng},${origin.lat};${shop.lng},${shop.lat}`;
        const params = new URLSearchParams({
          access_token: token,
          overview: 'false',
          steps: 'false',
          exclude,
        });
        if (departAt) params.set('depart_at', departAt);
        const url = `https://api.mapbox.com/directions/v5/${profile}/${coords}?${params.toString()}`;
        try {
          const response = await fetch(url, { signal });
          if (!response.ok) continue;
          const data = await response.json() as {
            code?: string;
            routes?: Array<{ duration: number; distance: number }>;
          };
          const route = data.routes?.[0];
          if (data.code === 'Ok' && route && Number.isFinite(route.duration) && Number.isFinite(route.distance)) {
            results.set(shop.id, {
              minutes: Math.max(1, Math.ceil(route.duration / 60)),
              distanceKm: route.distance / 1000,
              trafficConsidered: isTraffic,
            });
          }
        } catch (error) {
          if (signal?.aborted) return;
          console.warn('Mapboxピン時間取得エラー:', error);
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, shopsList.length) }, () => worker()));
    return results;
  }

  // 2. exclude 不要モードは Matrix API で一括取得（driving-traffic は上限10座標=目的地9件、その他は24件）
  const chunkSize = isTraffic ? 9 : 24;
  for (let i = 0; i < shopsList.length; i += chunkSize) {
    if (signal?.aborted) break;
    const chunk = shopsList.slice(i, i + chunkSize);
    const coords = [origin, ...chunk].map(p => `${p.lng},${p.lat}`).join(';');
    const destinations = chunk.map((_, idx) => String(idx + 1)).join(';');
    const params = new URLSearchParams({
      access_token: token,
      sources: '0',
      destinations,
      annotations: 'duration,distance',
    });
    if (departAt) params.set('depart_at', departAt);
    const url = `https://api.mapbox.com/directions-matrix/v1/${profile}/${coords}?${params.toString()}`;
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) continue;
      const data = await response.json() as {
        code?: string;
        durations?: Array<Array<number | null>>;
        distances?: Array<Array<number | null>>;
      };
      const rowDurations = data.durations?.[0];
      const rowDistances = data.distances?.[0];
      if (data.code === 'Ok' && Array.isArray(rowDurations)) {
        chunk.forEach((shop, idx) => {
          const dur = rowDurations[idx];
          const dist = rowDistances?.[idx];
          if (typeof dur === 'number' && Number.isFinite(dur)) {
            results.set(shop.id, {
              minutes: Math.max(1, Math.ceil(dur / 60)),
              distanceKm: typeof dist === 'number' && Number.isFinite(dist) ? dist / 1000 : 0,
              trafficConsidered: isTraffic,
            });
          }
        });
      }
    } catch (error) {
      if (signal?.aborted) break;
      console.warn('Mapbox Matrix取得エラー:', error);
    }
  }

  return results;
}

export async function fetchOsrmOrFallbackRouteData(
  origin: OriginLocation, shopsList: readonly Shop[], mode: TravelModeInfo, signal?: AbortSignal
): Promise<OsrmRouteResult> {
  // 公共交通や道路回避を非対応のサービスへ送って、別の移動手段の経路と誤表示しない。
  if (mode.id !== 'TRANSIT' && mode.id !== 'DRIVING_NO_TOLL' && shopsList.length > 0) {
    /** 選択手段に対応する経路サーバー */
    const endpoint = mode.id === 'WALKING' ? 'https://routing.openstreetmap.de/routed-foot/route/v1/foot'
      : mode.id === 'BICYCLING' ? 'https://routing.openstreetmap.de/routed-bike/route/v1/bike'
      : 'https://router.project-osrm.org/route/v1/driving';
    /** APIに指定する経度・緯度列 */
    const coords = [origin, ...shopsList].map(p => p.lng + ',' + p.lat).join(';');
    /** 実通信の中止とタイムアウトをまとめる制御 */
    const controller = new AbortController();
    /** 呼出し側の中止を通信にも伝える処理 */
    const abort = (): void => controller.abort();
    signal?.addEventListener('abort', abort, { once: true });
    /** 開始待ちも含めた応答待ちの上限 */
    const timer = setTimeout(abort, 15000);
    try {
      if (signal?.aborted) throw new DOMException('中止', 'AbortError');
      await waitForOsrmSlot(controller.signal);
      /** APIの道路距離・推計所要時間・形状 */
      const response = await fetch(endpoint + '/' + coords + '?overview=full&geometries=geojson', { signal: controller.signal });
      if (!response.ok) throw new Error('OSRM HTTP ' + response.status);
      /** 経路レスポンス。交通情報は含みません。 */
      const data = await response.json() as { code?: string; routes?: Array<{ duration: number; distance: number; geometry: { coordinates: Array<[number, number]> } }> };
      /** 最初の推奨経路 */
      const route = data.routes?.[0];
      if (data.code === 'Ok' && route && Number.isFinite(route.duration) && Number.isFinite(route.distance) && route.geometry.coordinates.length > 0) {
        return { minutes: Math.max(1, Math.ceil(route.duration / 60)), distanceKm: route.distance / 1000,
          latLngPath: route.geometry.coordinates.map(p => [p[1], p[0]]), isRoadRoute: true,
          description: mode.googleMode === 'DRIVING' ? 'OSRM道路ルートの概算・渋滞未考慮' : 'OSRM経路に基づく概算' };
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      console.warn('OSRMを取得できないため距離から概算します:', error);
    } finally { clearTimeout(timer); signal?.removeEventListener('abort', abort); }
  }
  /** 区間ごとに積算する概算時間 */
  let minutes = 0;
  /** 区間ごとに積算する概算距離 */
  let distanceKm = 0;
  /** 次の区間の始点 */
  let previous = origin;
  for (const shop of shopsList) {
    /** 出発地と各区間の移動手段から求め直した推計 */
    const estimate = estimateTravelInfo(previous.lat, previous.lng, shop.lat, shop.lng, mode.id);
    minutes += estimate.estMinutes;
    distanceKm += estimate.estRoadKm;
    previous = { lat: shop.lat, lng: shop.lng, name: shop.name };
  }
  return { minutes: Math.max(1, minutes), distanceKm,
    latLngPath: [[origin.lat, origin.lng], ...shopsList.map((s): [number, number] => [s.lat, s.lng])], isRoadRoute: false,
    description: mode.id === 'TRANSIT' ? '距離からの概算・乗換や時刻表は未取得' : mode.id === 'DRIVING_NO_TOLL' ? '一般道の速度モデルによる概算・経路と渋滞は未確認' : '距離からの概算・経路未取得・渋滞未考慮' };
}

/**
 * 出発地から近い順（最近傍法：Nearest Neighbor）で複数店舗の巡回（ハシゴ）順序を自動最適化します。
 *
 * 【なぜこの処理が必要か】
 * ユーザーが複数の店舗を「+巡回ハシゴ」に追加した際、追加した順番のままだとジグザグの非効率な移動になるため、
 * 出発地から最も近い店舗へ順番に立ち寄る効率的な巡回ルートへ自動整列させるためです。
 *
 * @param origin - 出発地点の座標
 * @param shops - 巡回対象の店舗リスト
 * @returns 巡回順序が最適化された店舗配列
 */
export function optimizeTourOrder(origin: OriginLocation, shops: readonly Shop[]): Shop[] {
  /** 整列後の店舗リスト */
  const ordered: Shop[] = [];
  /** 未訪問の残り店舗リスト */
  const remaining: Shop[] = [...shops];
  /** 現在位置の緯度（初期値は出発地） */
  let curLat = origin.lat;
  /** 現在位置の経度（初期値は出発地） */
  let curLng = origin.lng;

  while (remaining.length > 0) {
    // 現在地からユークリッド距離が最も近い店舗を先頭にする
    remaining.sort((a, b) => {
      /** 店舗Aと現在探索位置の直線距離成分 */
      const distA = Math.hypot(a.lat - curLat, a.lng - curLng);
      /** 店舗Bと現在探索位置の直線距離成分 */
      const distB = Math.hypot(b.lat - curLat, b.lng - curLng);
      return distA - distB;
    });
    /** 直近の最近傍店舗 */
    const nextShop = remaining.shift()!;
    ordered.push(nextShop);
    curLat = nextShop.lat;
    curLng = nextShop.lng;
  }

  return ordered;
}

/**
 * 重複判定用に店舗名を正規化します（NFKC正規化・小文字化・空白および記号の除去）。
 */
function normalizeShopNameForDedup(name: string): string {
  return (name || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s・\-‐―ー_/()（）「」『』【】★☆!！?？.,，。]+/g, '');
}

/**
 * 新規探索候補の店舗が既存店舗リストと重複しているか判定します。
 * 120m以内の近接店であっても、別チェーンかつ別名称の店舗（都市部や駅ビル内の隣接店など）は
 * 誤って重複扱いしないよう、距離に加えてチェーンの一致または店名の類似性を確認します。
 *
 * @param existingShops - 既存および発見済みの店舗リスト
 * @param candidate - 判定対象の候補店舗情報
 * @returns 重複とみなす場合は `true`
 */
export function isDuplicateShopCandidate(
  existingShops: readonly Shop[],
  candidate: { name: string; lat: number; lng: number; chains: readonly ChainId[] }
): boolean {
  const candidateChains = new Set(candidate.chains);
  const normalizedCandidateName = normalizeShopNameForDedup(candidate.name);

  return existingShops.some((s) => {
    if (calcStraightDistanceKm(s.lat, s.lng, candidate.lat, candidate.lng) >= 0.12) {
      return false;
    }

    const existingChains = s.chains && s.chains.length > 0 ? s.chains : [s.chain];
    if (existingChains.some((cid) => candidateChains.has(cid))) {
      return true;
    }

    const normalizedExistingName = normalizeShopNameForDedup(s.name);
    if (
      normalizedCandidateName.length >= 2 &&
      normalizedExistingName.length >= 2 &&
      (normalizedCandidateName === normalizedExistingName ||
        normalizedCandidateName.includes(normalizedExistingName) ||
        normalizedExistingName.includes(normalizedCandidateName))
    ) {
      return true;
    }

    return false;
  });
}

/**
 * 現在表示中の地図矩形（バウンディングボックス）内にある中古ショップを
 * Google Places API および OpenStreetMap Overpass API でリアルタイムスキャンして新規店舗を抽出します。
 *
 * @param bounds - 現在の地図表示領域の北南東西座標
 * @param existingShops - すでに登録されている全店舗配列（重複排除用）
 * @param googleMap - Google Maps インスタンス（Googleモード時のみ）
 * @returns 新たに発見された店舗オブジェクトの配列
 */
export async function scanAreaForNewShops(
  bounds: MapBounds,
  existingShops: readonly Shop[],
  googleMap: google.maps.Map | null
): Promise<Shop[]> {
  /** 新規に発見された店舗を格納する配列 */
  const discoveredShops: Shop[] = [];
  /** 重複チェック用に既存店舗と発見済み店舗を合わせたリスト */
  const allKnown: Shop[] = [...existingShops];

  /**
   * 候補店舗が収録対象チェーンに該当し、かつ既存店舗と重複していないか判定して追加する内部関数。
   *
   * @param name - 発見された店舗名
   * @param lat - 緯度
   * @param lng - 経度
   * @param address - 住所文字列
   * @param idPrefix - 一意なIDプレフィックス
   */
  const tryAddCandidate = (
    name: string,
    lat: number,
    lng: number,
    address: string,
    idPrefix: string
  ): void => {
    /** 店名から自動推論したチェーン・看板・取扱カテゴリ分類結果（対象外チェーンなら null） */
    const info = classifyShopByName(name);
    if (!info) return;

    /** 既存店舗（または追加済み新規店舗）と120m以内で同一チェーン・同名重複しているかどうかの判定フラグ */
    if (isDuplicateShopCandidate(allKnown, { name, lat, lng, chains: info.chains })) {
      return;
    }

    /** 生成した新規店舗オブジェクト */
    const newShop: Shop = {
      id: idPrefix || `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      chain: info.chain,
      chains: info.chains,
      brands: info.brands,
      subBrand: info.subBrand,
      categories: info.categories,
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      address: address || '',
      hours: '',
      isCustom: true,
      assortmentStatus: 'unverified',
      assortmentSources: [],
    };

    allKnown.push(newShop);
    discoveredShops.push(newShop);
  };

  // 1. Google Maps Places API が有効な場合は Places textSearch でスキャン
  if (googleMap && window.google && window.google.maps && window.google.maps.places) {
    /** Google Places 検索サービスクライアント */
    const placesService = new google.maps.places.PlacesService(googleMap);
    /** 検索対象とする主要リユース・ホビーチェーンの検索キーワード配列 */
    const keywords = [
      'ハードオフ',
      'ホビーオフ',
      'オフハウス',
      '駿河屋',
      'ブックオフ',
      'らしんばん',
      'まんだらけ',
      '古本市場',
      'お宝創庫',
      '鑑定団',
    ];
    /** 地図の現在可視領域境界（Google Maps LatLngBounds） */
    const gBounds = googleMap.getBounds();

    for (const kw of keywords) {
      /** キーワード検索で得られた候補スポット結果配列 */
      const results = await new Promise<google.maps.places.PlaceResult[]>((resolve) => {
        placesService.textSearch({ query: kw, bounds: gBounds || undefined }, (res, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && res) {
            resolve(res);
          } else {
            resolve([]);
          }
        });
      });

      for (const r of results) {
        if (!r.geometry || !r.geometry.location || !r.name) continue;
        tryAddCandidate(
          r.name,
          r.geometry.location.lat(),
          r.geometry.location.lng(),
          r.formatted_address || '',
          `gplace_${r.place_id || Date.now()}`
        );
      }
    }
  }

  // 2. OpenStreetMap Overpass API でも現在の表示矩形をスキャンして補完（公式系エンドポイントを優先）
  const overpassEndpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];
  /** 検索矩形バウンディングボックス文字列（南,西,北,東） */
  const bbox = `${bounds.south.toFixed(4)},${bounds.west.toFixed(4)},${bounds.north.toFixed(4)},${bounds.east.toFixed(4)}`;
  /** Overpass QL クエリ構文文字列 */
  const query = `[out:json][timeout:15];(nwr["name"~"ハードオフ|オフハウス|ホビーオフ|モードオフ|ガレージオフ|ブックオフ|BOOKOFF|駿河屋|らしんばん|まんだらけ|メロンブックス|アニメイト|ゲオ|GEO|古本市場|ふるいち|お宝創庫|万代|マンガ倉庫|鑑定団"](${bbox}););out center tags;`;

  for (const endpoint of overpassEndpoints) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      /** Overpass API レスポンス */
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams({ data: query }),
        signal: controller.signal,
      });

      if (!response.ok) continue;

      /** Overpass API JSON解析オブジェクト */
      const data = (await response.json()) as {
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }>;
      };

      for (const el of data.elements || []) {
        /** 要素のOSMタグマップ */
        const tags = el.tags || {};
        /** 日本語名または標準名 */
        const name = tags['name:ja'] || tags.name || '';
        // 店名キーワードだけでバス停・橋・閉店施設を新規店舗にしない。
        if (
          !tags.shop ||
          ['no', 'vacant', 'supermarket', 'convenience'].includes(tags.shop) ||
          tags['disused:shop'] ||
          tags['abandoned:shop'] ||
          tags.closed ||
          tags.highway ||
          /閉店|万代橋|万代シティ|万代島|万代町|アニメイトカフェ/.test(name)
        ) {
          continue;
        }
        /** 緯度（ノード座標またはエリア中心） */
        const lat = el.lat ?? el.center?.lat;
        /** 経度（ノード座標またはエリア中心） */
        const lng = el.lon ?? el.center?.lon;
        if (name && typeof lat === 'number' && typeof lng === 'number') {
          /** 住所文字列 */
          const addr =
            tags['addr:full'] || `${tags['addr:city'] || ''}${tags['addr:suburb'] || ''}`;
          tryAddCandidate(name, lat, lng, addr, `osm_scan_${el.id}`);
        }
      }
      break;
    } catch (err) {
      console.warn(`Overpass エリアスキャン補完エラー (${endpoint}):`, err);
    } finally {
      clearTimeout(timer);
    }
  }


  return discoveredShops;
}
