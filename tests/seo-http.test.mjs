import assert from 'node:assert/strict';
import test from 'node:test';

const local = process.env.SEO_TEST_URL;
const canonicalOrigin = 'https://www.toppickstock.com';
const paths = { en: '/en/supply-chain/nvda', th: '/th/supply-chain/nvda' };
const publicPaths = ['/', '/pricing', '/privacy', '/terms', '/data-methodology', paths.en, paths.th];

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'gi'))].map((match) =>
    Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) =>
      [key.toLowerCase(), value],
    )),
  );
}

test('public SEO contract against the running local app', { skip: !local }, async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const path of publicPaths) {
    const response = await fetch(new URL(path, local));
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const head = html.split('</head>', 1)[0];
    titles.add(head.match(/<title>([^<]+)<\/title>/)?.[1] ?? '');
    descriptions.add(tags(head, 'meta').find(({ name }) => name === 'description')?.content ?? '');
    assert.deepEqual(tags(head, 'link').filter(({ rel }) => rel === 'canonical').map(({ href }) => new URL(href).href),
      [new URL(path, canonicalOrigin).href], path);

    assert.ok(tags(head, 'meta').some(tag => tag.property === 'og:url' &&
      new URL(tag.content).href === new URL(path, canonicalOrigin).href));
    if (path === '/') {
      assert.match(html, /application\/ld\+json/);
      assert.ok(tags(html, 'a').some(tag => tag.href === '/pricing'));
      for (const href of Object.values(paths)) assert.ok(tags(html, 'a').some((tag) => tag.href === href), href);
    }
  }
  for (const values of [titles, descriptions]) {
    assert.equal(values.size, publicPaths.length);
    assert.ok(!values.has(''));
  }

  for (const [lang, path] of Object.entries(paths)) {
    const other = lang === 'en' ? 'th' : 'en';
    const url = new URL(path, local);
    const html = await (await fetch(url, {
      headers: { 'Accept-Language': other, 'x-toppick-language': other },
    })).text();
    const bot = await (await fetch(url, { headers: { 'User-Agent': 'Googlebot' } })).text();
    const head = html.split('</head>', 1)[0];
    assert.equal(tags(html, 'html')[0].lang, lang);
    assert.deepEqual(Object.fromEntries(tags(head, 'link').filter(({ rel }) => rel === 'alternate')
      .map(({ hreflang, href }) => [hreflang, href])),
    Object.fromEntries(Object.entries(paths).map(([key, value]) => [key, new URL(value, canonicalOrigin).href])));
    assert.ok(tags(html, 'a').some(({ href, hreflang }) => href === paths[other] && hreflang === other));
    assert.ok(tags(html, 'a').some(({ href }) => href === '/data-methodology'));
    assert.ok(tags(html, 'a').some(tag => tag.href === '/pricing'));
    const article = (document) => document.match(/<article\b[^>]*>(.*?)<\/article>/s)?.[1];
    assert.ok(article(html));
    assert.equal(article(html), article(bot));
    assert.match(article(html), /NVIDIA.*TSMC/s);
    assert.match(article(html), /datetime="2024-03-18"/i);
    const scriptPaths = tags(html, 'script').map(({ src }) => src)
      .filter((src) => src?.startsWith('/_next/'));
    const clientScripts = await Promise.all(scriptPaths.map(async (src) => {
      const response = await fetch(new URL(src, local));
      assert.equal(response.status, 200, src);
      return response.text();
    }));
    for (const payload of [html, bot, ...clientScripts]) {
      assert.doesNotMatch(payload, /Shin-Etsu Chemical|Hewlett Packard Enterprise|appliedmaterials\.com/i);
    }
  }

  const robots = await (await fetch(new URL('/robots.txt', local))).text();
  assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));
  const sitemap = await (await fetch(new URL('/sitemap.xml', local))).text();
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url).sort(),
    publicPaths.map((path) => new URL(path, canonicalOrigin).href).sort());
  for (const lang of Object.keys(paths)) {
    assert.equal((await fetch(new URL(`/${lang}/supply-chain/unknown`, local))).status, 404);
  }
  for (const path of ['/account', '/settings', '/auth/callback']) {
    assert.equal((await fetch(new URL(path, local), { redirect: 'manual' })).headers.get('x-robots-tag'), 'noindex');
  }
  for (const path of ['/login', '/signup']) {
    const html = await (await fetch(new URL(path, local))).text();
    assert.match(tags(html, 'meta').find(({ name }) => name === 'robots')?.content ?? '', /noindex/);
  }
});
