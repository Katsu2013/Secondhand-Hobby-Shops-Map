const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SITE_URL = 'https://katsu2013.github.io/Secondhand-Hobby-Shops-Map/';
const OG_IMAGE_URL = 'https://katsu2013.github.io/Secondhand-Hobby-Shops-Map/og-image.png';
const DESCRIPTION =
  '全国約3,300店舗の中古・ホビーショップを地図で探せる巡回マップ。出発地からの所要時間、営業時間、閉店に間に合うかを確認しながら、ハードオフ・駿河屋・ブックオフなどを巡れます。';
const SHORT_TITLE = 'ホビめぐ - 全国中古＆ホビーショップ巡りマップ';
const IMAGE_ALT = 'ホビめぐ 全国中古＆ホビーショップ巡りマップ';

function getMetaContent(html, attrName, attrValue) {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<meta\\s+[^>]*${attrName}="${escaped}"[^>]*content="([^"]*)"[^>]*>`,
    'i'
  );
  const match = html.match(pattern);
  return match ? match[1] : null;
}

test('index.html のSEOメタ情報・OGP・Twitter Card・JSON-LD・noscriptが指定どおりであること', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  // 既存 title を変更していないこと
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  assert.ok(titleMatch, 'titleタグが存在すること');
  assert.equal(
    titleMatch[1],
    'ホビめぐ - 全国中古＆ホビーショップ巡りマップ | ハードオフ・ホビーオフ・駿河屋・ブックオフ所要時間ナビ'
  );

  // description / canonical / theme-color
  assert.equal(getMetaContent(html, 'name', 'description'), DESCRIPTION);
  const canonicalMatch = html.match(/<link\s+[^>]*rel="canonical"[^>]*href="([^"]*)"[^>]*>/i);
  assert.ok(canonicalMatch, 'canonicalリンクが存在すること');
  assert.equal(canonicalMatch[1], SITE_URL);
  assert.equal(getMetaContent(html, 'name', 'theme-color'), '#2563eb');

  // OGP
  assert.equal(getMetaContent(html, 'property', 'og:type'), 'website');
  assert.equal(getMetaContent(html, 'property', 'og:locale'), 'ja_JP');
  assert.equal(getMetaContent(html, 'property', 'og:site_name'), 'ホビめぐ');
  assert.equal(getMetaContent(html, 'property', 'og:title'), SHORT_TITLE);
  assert.equal(getMetaContent(html, 'property', 'og:description'), DESCRIPTION);
  assert.equal(getMetaContent(html, 'property', 'og:url'), SITE_URL);
  assert.equal(getMetaContent(html, 'property', 'og:image'), OG_IMAGE_URL);
  assert.equal(getMetaContent(html, 'property', 'og:image:width'), '1200');
  assert.equal(getMetaContent(html, 'property', 'og:image:height'), '630');
  assert.equal(getMetaContent(html, 'property', 'og:image:alt'), IMAGE_ALT);

  // Twitter Card（twitter:site / twitter:creator は未設定）
  assert.equal(getMetaContent(html, 'name', 'twitter:card'), 'summary_large_image');
  assert.equal(getMetaContent(html, 'name', 'twitter:title'), SHORT_TITLE);
  assert.equal(getMetaContent(html, 'name', 'twitter:description'), DESCRIPTION);
  assert.equal(getMetaContent(html, 'name', 'twitter:image'), OG_IMAGE_URL);
  assert.equal(getMetaContent(html, 'name', 'twitter:image:alt'), IMAGE_ALT);
  assert.equal(getMetaContent(html, 'name', 'twitter:site'), null);
  assert.equal(getMetaContent(html, 'name', 'twitter:creator'), null);

  // JSON-LD
  const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  assert.ok(ldMatch, 'JSON-LDスクリプトが存在すること');
  const ld = JSON.parse(ldMatch[1]);
  assert.equal(ld['@context'], 'https://schema.org');
  assert.equal(ld['@type'], 'WebApplication');
  assert.equal(ld.name, 'ホビめぐ');
  assert.equal(ld.alternateName, 'Hobimegu');
  assert.equal(ld.url, SITE_URL);
  assert.equal(ld.description, DESCRIPTION);
  assert.equal(ld.applicationCategory, 'TravelApplication');
  assert.equal(ld.operatingSystem, 'Web');
  assert.equal(ld.browserRequirements, 'Requires JavaScript');
  assert.equal(ld.inLanguage, 'ja');
  assert.equal(ld.isAccessibleForFree, true);
  assert.equal(ld.image, OG_IMAGE_URL);

  // noscript 案内
  const noscriptMatch = html.match(/<noscript>([\s\S]*?)<\/noscript>/i);
  assert.ok(noscriptMatch, 'noscriptタグが存在すること');
  assert.match(noscriptMatch[1], /ホビめぐ - 全国中古＆ホビーショップ巡りマップ/);
  assert.match(noscriptMatch[1], /JavaScriptを有効にしてください/);
});

test('public/sitemap.xml がXMLとして読め、公開URL1件だけであること', () => {
  const xml = fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<\/urlset>\s*$/);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  assert.deepEqual(locs, [SITE_URL]);
  assert.doesNotMatch(xml, /<lastmod>/i);
});

test('public/og-image.png がPNG形式で実寸1200x630であること', () => {
  const pngPath = path.join(ROOT, 'public/og-image.png');
  assert.ok(fs.existsSync(pngPath), 'public/og-image.png が存在すること');
  const buf = fs.readFileSync(pngPath);
  // PNG シグネチャ
  assert.ok(
    buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    'PNGシグネチャが一致すること'
  );
  // IHDR チャンクから幅・高さを読み取る
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  assert.equal(width, 1200);
  assert.equal(height, 630);
});

test('README.md に公開URLが含まれ、public/robots.txt が存在しないこと', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(readme.includes(SITE_URL), 'README.md に公開URLが含まれること');
  assert.equal(
    fs.existsSync(path.join(ROOT, 'public/robots.txt')),
    false,
    'public/robots.txt を追加しないこと'
  );
});
