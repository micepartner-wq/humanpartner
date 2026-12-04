// 빌드 결과(dist)의 SEO 상태를 검사한다. 실패 항목이 있으면 종료 코드 1로 빌드·배포를 막는다.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SITE = 'https://humanpartner.kr';
const DIST = 'dist';
const errors = [];
const warnings = [];

const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : null);
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim();
const all = (s, re) => [...s.matchAll(re)];

for (const name of ['index.html', 'app.html', '404.html', 'sitemap.xml', 'robots.txt']) {
  if (!existsSync(path.join(DIST, name))) errors.push(`dist/${name} 파일이 없습니다.`);
}

const robots = read(path.join(DIST, 'robots.txt')) || '';
if (/^\s*Disallow:\s*\/\s*$/m.test(robots)) errors.push('robots.txt가 사이트 전체를 차단합니다 (Disallow: /).');
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) errors.push('robots.txt에 sitemap 주소가 없습니다.');

const firebase = JSON.parse(read('firebase.json'));
for (const hosting of [firebase.hosting].flat()) {
  const label = hosting.site || hosting.target;
  if (hosting.trailingSlash !== false) errors.push(`firebase.json(${label}): trailingSlash가 false가 아닙니다.`);
  const fallback = hosting.rewrites?.find((rule) => rule.source === '**')?.destination;
  if (fallback !== '/app.html') errors.push(`firebase.json(${label}): 기본 rewrite가 /app.html이 아닙니다.`);
}

const sitemap = read(path.join(DIST, 'sitemap.xml')) || '';
const urls = all(sitemap, /<loc>([^<]+)<\/loc>/g).map((m) => decode(m[1]));
if (new Set(urls).size !== urls.length) errors.push('sitemap에 중복 주소가 있습니다.');
if (!urls.some((url) => url.startsWith(`${SITE}/products/`))) errors.push('sitemap에 상품 상세 주소가 하나도 없습니다.');
if (!urls.some((url) => url.startsWith(`${SITE}/cases/`))) errors.push('sitemap에 설치사례 상세 주소가 하나도 없습니다.');

const descriptions = new Map();
for (const url of urls) {
  if (!url.startsWith(`${SITE}/`)) {
    errors.push(`sitemap 주소가 ${SITE}가 아닙니다: ${url}`);
    continue;
  }
  const route = decodeURIComponent(url.slice(SITE.length));
  if (route !== '/' && route.endsWith('/')) errors.push(`sitemap 주소 끝에 /가 붙었습니다: ${url}`);
  const html = read(path.join(DIST, route, 'index.html'));
  if (!html) {
    errors.push(`sitemap에는 있는데 페이지가 없습니다: ${route}`);
    continue;
  }

  const markup = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
  const head = markup.slice(0, markup.indexOf('<body'));
  const titles = all(head, /<title[^>]*>([^<]*)<\/title>/g).map((m) => decode(m[1]));
  const descs = all(head, /name="description" content="([^"]*)"/g).map((m) => decode(m[1]));
  const canonicals = all(head, /rel="canonical" href="([^"]*)"/g).map((m) => decode(m[1]));
  const h1Count = all(markup, /<h1[\s>]/g).length;
  const isDetail = /^\/(products|cases|notice)\/./.test(route);

  if (titles.length !== 1 || !titles[0]) errors.push(`${route}: title이 ${titles.length}개이거나 비어 있습니다.`);
  if (descs.length !== 1 || !descs[0]) errors.push(`${route}: description이 ${descs.length}개이거나 비어 있습니다.`);
  if (canonicals.length !== 1) errors.push(`${route}: canonical이 ${canonicals.length}개입니다.`);
  else if (decodeURIComponent(canonicals[0]).replace(/\/$/, '') !== `${SITE}${route}`.replace(/\/$/, '')) {
    errors.push(`${route}: canonical이 다른 주소를 가리킵니다 (${canonicals[0]}).`);
  }
  if (/name="robots" content="[^"]*noindex/.test(head)) errors.push(`${route}: sitemap에 있는 페이지가 noindex입니다.`);
  if (h1Count === 0) errors.push(`${route}: h1이 없습니다.`);
  // 상세 페이지의 본문은 관리자가 입력하므로, h1이 늘어난 것은 경고만 한다.
  else if (h1Count > 1) (isDetail ? warnings : errors).push(`${route}: h1이 ${h1Count}개입니다.`);
  if (/\bundefined\b|\[object Object\]|\bNaN\b/.test([...titles, ...descs].join(' '))) {
    errors.push(`${route}: 제목·설명에 깨진 값이 있습니다.`);
  }
  if (/(?:src|href)="http:\/\/[^"]*(humanpartner\.kr|rentalpartner\.kr|miceday\.co\.kr|pf\.kakao\.com)/.test(markup)) {
    errors.push(`${route}: 자사 링크에 http://가 남아 있습니다.`);
  } else if (/src="http:\/\//.test(markup)) {
    warnings.push(`${route}: http:// 이미지·리소스가 있습니다.`);
  }
  if (descs[0]) descriptions.set(descs[0], [...(descriptions.get(descs[0]) || []), route]);
}

for (const routes of descriptions.values()) {
  if (routes.length > 1) warnings.push(`description이 같은 페이지 ${routes.length}개: ${routes.slice(0, 3).join(', ')}`);
}

// 실서버 sitemap보다 주소가 크게 줄면 데이터 누락일 수 있으므로 막는다.
try {
  const response = await fetch(`${SITE}/sitemap.xml`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const liveCount = all(await response.text(), /<loc>/g).length;
  if (urls.length < liveCount * 0.8) {
    const message = `sitemap 주소가 실서버 ${liveCount}개에서 ${urls.length}개로 줄었습니다.`;
    if (process.env.SEO_ALLOW_URL_DROP === '1') warnings.push(message);
    else errors.push(`${message} 의도한 삭제라면 SEO_ALLOW_URL_DROP=1로 다시 실행하세요.`);
  }
} catch (error) {
  warnings.push(`실서버 sitemap과 비교하지 못했습니다 (${error.message}).`);
}

for (const warning of warnings.slice(0, 20)) console.warn(`[seo-check] 경고: ${warning}`);
if (warnings.length > 20) console.warn(`[seo-check] 경고 ${warnings.length - 20}건 생략`);
for (const error of errors.slice(0, 30)) console.error(`[seo-check] 실패: ${error}`);
console.log(`[seo-check] 주소 ${urls.length}개 검사, 실패 ${errors.length}건, 경고 ${warnings.length}건`);
process.exitCode = errors.length ? 1 : 0;
