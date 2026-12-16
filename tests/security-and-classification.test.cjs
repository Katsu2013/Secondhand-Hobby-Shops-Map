const test = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./load-ts.cjs');

test('escapeHtmlはシングルクォートを含むHTML特殊文字をすべてエスケープする', () => {
  const master = createLoader()('src/config/shopMaster.ts');
  assert.equal(
    master.escapeHtml(`<img src="x" onerror='alert(1)&'>`),
    '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&amp;&#39;&gt;'
  );
});

test('buildShopBalloonHtmlは特殊文字を含む店名や時刻情報を安全にエスケープする', () => {
  const master = createLoader()('src/config/shopMaster.ts');
  const shop = {
    id: 'xss_test',
    name: `テスト店'"><script>alert(1)</script>`,
    chain: 'hardoff',
    chains: ['hardoff'],
    brands: ['hardoff'],
    categories: [],
    lat: 35.6984,
    lng: 139.7731,
    _travel: {
      estRoadKm: 1.0,
      estMinutes: 5,
      formattedTime: `5分'<b>`,
      formattedDist: '1.0km',
      trafficConsidered: false,
      closingInfo: {
        status: 'open_ok',
        canMakeIt: true,
        arrivalTimeText: '12:00着',
        closingTimeText: '20:00閉店',
        remainingMinutes: 480,
        badgeLabel: `🟢 間に合う'`,
        shortPinLabel: `🟢'`,
      },
    },
  };
  const html = master.buildShopBalloonHtml(shop, false, new Set(['hardoff']), 'DRIVING_TOLL', true);
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /<b>/);
  assert.match(html, /&#39;/);
  assert.match(html, /&lt;script&gt;/);
});

test('classifyShopByNameは既知チェーンに一致しない店名をハードオフ扱いにせずnullを返す', () => {
  const master = createLoader()('src/config/shopMaster.ts');
  assert.equal(master.classifyShopByName('無関係なカフェ 秋葉原店'), null);
  assert.equal(master.classifyShopByName('駅前ラーメン本店'), null);
  assert.equal(master.classifyShopByName(''), null);
});

test('isDuplicateShopCandidateは120m以内の別チェーン近接店を誤って重複扱いしない', () => {
  const mapService = createLoader()('src/services/mapService.ts');
  const existing = [
    {
      id: 'surugaya_1',
      name: '駿河屋 秋葉原駅前店',
      chain: 'surugaya',
      chains: ['surugaya'],
      categories: [],
      lat: 35.6984,
      lng: 139.7731,
    },
  ];

  // 約50m離れた別チェーン（まんだらけ）は重複とみなさない
  assert.equal(
    mapService.isDuplicateShopCandidate(existing, {
      name: 'まんだらけ コンプレックス',
      lat: 35.6988,
      lng: 139.7731,
      chains: ['mandarake'],
    }),
    false
  );

  // 約50m離れた同一チェーン（駿河屋）は重複とみなす
  assert.equal(
    mapService.isDuplicateShopCandidate(existing, {
      name: '駿河屋 秋葉原駅前店',
      lat: 35.6988,
      lng: 139.7731,
      chains: ['surugaya'],
    }),
    true
  );

  // 200m以上離れた同一チェーンは別店舗として重複とみなさない
  assert.equal(
    mapService.isDuplicateShopCandidate(existing, {
      name: '駿河屋 秋葉原本館',
      lat: 35.7010,
      lng: 139.7731,
      chains: ['surugaya'],
    }),
    false
  );
});

test('scanAreaForNewShopsは公式Overpassを優先利用し未知店舗を除外しつつ近接別チェーンを追加する', async () => {
  const calledUrls = [];
  const load = createLoader({
    fetch: async (url) => {
      calledUrls.push(String(url));
      return {
        ok: true,
        json: async () => ({
          elements: [
            {
              id: 101,
              lat: 35.6988,
              lon: 139.7731,
              tags: { shop: 'books', name: 'まんだらけ コンプレックス' },
            },
            {
              id: 102,
              lat: 35.6989,
              lon: 139.7732,
              tags: { shop: 'gift', name: '謎の無関係ショップ' },
            },
          ],
        }),
      };
    },
  });

  const mapService = load('src/services/mapService.ts');
  const existing = [
    {
      id: 'surugaya_1',
      name: '駿河屋 秋葉原駅前店',
      chain: 'surugaya',
      chains: ['surugaya'],
      categories: [],
      lat: 35.6984,
      lng: 139.7731,
    },
  ];
  const found = await mapService.scanAreaForNewShops(
    { south: 35.69, west: 139.76, north: 35.71, east: 139.78 },
    existing,
    null
  );

  assert.equal(calledUrls[0], 'https://overpass-api.de/api/interpreter');
  assert.equal(found.length, 1);
  assert.equal(found[0].chain, 'mandarake');
  assert.equal(found[0].name, 'まんだらけ コンプレックス');
});
