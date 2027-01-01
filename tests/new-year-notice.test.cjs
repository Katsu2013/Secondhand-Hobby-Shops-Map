const test = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./load-ts.cjs');

test('年末年始の注意表示は毎年12月28日〜1月3日（JST）のみ表示し、期間外と不正な日時は非表示にする', () => {
  const master = createLoader()('src/config/shopMaster.ts');

  assert.equal(
    master.NEW_YEAR_HOURS_NOTICE_TEXT,
    '年末年始は店舗ごとに営業時間・休業日が異なる場合があります。到着判定は通常営業時間を基にしている場合があるため、訪問前に店舗公式情報をご確認ください。'
  );

  // 2026→2027 の境界と期間内（JST）
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2026-12-27T23:59:59.999+09:00')), false);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2026-12-28T00:00:00.000+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2026-12-31T12:00:00+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-01T00:00:00+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T23:59:59.999+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-04T00:00:00.000+09:00')), false);

  // 期間外の月（JST）
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-06-15T12:00:00+09:00')), false);

  // 翌年（2027→2028）も自動表示・自動終了されること（JST）
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-12-28T00:00:00+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2028-01-03T23:59:59.999+09:00')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2028-01-04T00:00:00+09:00')), false);

  // UTC 表記でも JST 境界で正確に切り替わる
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2026-12-27T14:59:59.999Z')), false);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2026-12-27T15:00:00.000Z')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T14:59:59.999Z')), true);
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('2027-01-03T15:00:00.000Z')), false);

  // 不正な Date は安全に非表示
  assert.equal(master.isNewYearHoursNoticeVisible(new Date('invalid')), false);
});
