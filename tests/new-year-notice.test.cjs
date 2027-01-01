const test = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./load-ts.cjs');

test('年末年始の注意表示は2027/1/3 23:59:59 JSTまで表示し、2027/1/4 0:00:00 JST以降は非表示にする', () => {
  const master = createLoader()('src/config/shopMaster.ts');

  assert.equal(
    master.NEW_YEAR_HOURS_NOTICE_TEXT,
    '年末年始は店舗ごとに営業時間・休業日が異なる場合があります。到着判定は通常営業時間を基にしている場合があるため、訪問前に店舗公式情報をご確認ください。'
  );

  // 日本時間 2027/1/3 までは表示
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2026-12-28T00:00:00+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T00:00:00+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T23:59:59+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T23:59:59.999+09:00')), true);

  // 日本時間 2027/1/4 0:00:00 以降は自動非表示
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-04T00:00:00+09:00')), false);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-04T00:00:01+09:00')), false);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-10T12:00:00+09:00')), false);

  // UTC 表記でも JST 境界（2027-01-03T15:00:00Z = 2027-01-04T00:00:00+09:00）で正確に切り替わる
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T14:59:59.999Z')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T15:00:00.000Z')), false);

  // 不正な Date は安全に非表示
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('invalid')), false);
});
