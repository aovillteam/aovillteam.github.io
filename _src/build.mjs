// Static site generator for aovillteam.github.io — English at /, Vietnamese at /vi/, Japanese at /ja/.
//   node _src/fetch.mjs        store data + images (when an app or its store listing changes)
//   node _src/fetch-text.mjs   store descriptions per language
//   node _src/build.mjs        HTML, sitemap, robots
// Each page links its other-language versions (hreflang + switcher). On a visitor's first page the
// language follows the device (vi / ja, anything else → en) unless they picked one with the switcher.
// Everything under _src is ignored by GitHub Pages (Jekyll).
import { APPS, CATEGORIES } from './apps.mjs';
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://aovillteam.github.io';
const GA = 'G-QXTJ6XS7RD';
const BRAND = 'AOVILL TEAM';
const CONTACT = 'aovillteam@gmail.com';
const TODAY = new Date().toISOString().slice(0, 10);
const LANGS = ['en', 'vi', 'ja'];
const PREFIX = { en: '', vi: '/vi', ja: '/ja' };
const LANG_NAME = { en: 'English', vi: 'Tiếng Việt', ja: '日本語' };
const LOCALE = { en: 'en_US', vi: 'vi_VN', ja: 'ja_JP' };

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const write = (rel, s) => { const f = join(ROOT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
const clip = (s, n) => (s = String(s || '').replace(/\s+/g, ' ').trim()).length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s;
const loc = (lang, p) => PREFIX[lang] + p;              // site path in a language
const abs = (lang, p) => SITE + loc(lang, p);

// ── UI strings
const T = {
  en: { home: 'All apps', shots: 'Screenshots', features: 'Features', faq: 'FAQ', who: 'Who is it for?', store: 'Full store description',
        more: 'More apps in this category', privacy: 'Privacy policy', support: 'Support', free: 'Free', updated: 'Updated',
        version: 'Version', rating: 'Rating', platforms: 'Platforms', age: 'Age rating', category: 'Category', contact: 'Contact',
        allPrivacy: 'Privacy policies', dlOn: 'Download on the', getOn: 'Get it on', lang: 'Language', storeLang: 'Store text in',
        h1: 'Apps for learning and play',
        lead: n => `${BRAND} makes ${n} apps for iPhone, iPad and Android: Japanese study tools, reading and history apps for children in Vietnam and Japan, and travel adventure games.`,
        homeTitle: `${BRAND} – Learning apps & games for iPhone, iPad and Android`,
        homeDesc: n => `${n} free apps by ${BRAND}: JLPT drills, Japanese folktales, Vietnamese reading & history apps for kids, and travel adventure games. iOS & Android.`,
        catTitle: c => `${c} apps – ${BRAND}`, privTitle: `Privacy policies – ${BRAND}`,
        privDesc: `Privacy policies for every app published by ${BRAND}: games, Japanese learning apps and kids apps on iOS and Android.`,
        others: 'Older apps' },
  vi: { home: 'Tất cả ứng dụng', shots: 'Ảnh màn hình', features: 'Tính năng', faq: 'Câu hỏi thường gặp', who: 'Dành cho ai?', store: 'Mô tả đầy đủ trên cửa hàng',
        more: 'Ứng dụng khác cùng nhóm', privacy: 'Chính sách bảo mật', support: 'Hỗ trợ', free: 'Miễn phí', updated: 'Cập nhật',
        version: 'Phiên bản', rating: 'Đánh giá', platforms: 'Nền tảng', age: 'Độ tuổi', category: 'Nhóm', contact: 'Liên hệ',
        allPrivacy: 'Chính sách bảo mật', dlOn: 'Tải về trên', getOn: 'Tải về trên', lang: 'Ngôn ngữ', storeLang: 'Mô tả trên cửa hàng bằng',
        h1: 'Ứng dụng học tập và trò chơi',
        lead: n => `${BRAND} làm ${n} ứng dụng cho iPhone, iPad và Android: luyện thi và học tiếng Nhật, ứng dụng học đọc, lịch sử, địa lý cho bé ở Việt Nam và Nhật Bản, cùng các game phiêu lưu du lịch.`,
        homeTitle: `${BRAND} – Ứng dụng học tập và trò chơi iOS, Android`,
        homeDesc: n => `${n} ứng dụng miễn phí của ${BRAND}: luyện thi JLPT, truyện cổ tích Nhật, app học vần, lịch sử, địa lý cho bé và game phiêu lưu du lịch. iOS và Android.`,
        catTitle: c => `${c} – Ứng dụng của ${BRAND}`, privTitle: `Chính sách bảo mật – ${BRAND}`,
        privDesc: `Chính sách bảo mật của tất cả ứng dụng do ${BRAND} phát hành: trò chơi, ứng dụng học tiếng Nhật và ứng dụng cho bé trên iOS và Android.`,
        others: 'Ứng dụng cũ' },
  ja: { home: 'すべてのアプリ', shots: 'スクリーンショット', features: '主な機能', faq: 'よくある質問', who: 'こんな方におすすめ', store: 'ストアの説明文',
        more: '同じカテゴリーのアプリ', privacy: 'プライバシーポリシー', support: 'サポート', free: '無料', updated: '更新日',
        version: 'バージョン', rating: '評価', platforms: '対応OS', age: '年齢制限', category: 'カテゴリー', contact: 'お問い合わせ',
        allPrivacy: 'プライバシーポリシー', dlOn: '', getOn: '', lang: '言語', storeLang: 'ストアの説明文の言語:',
        h1: '学びと遊びのアプリ',
        lead: n => `${BRAND}は iPhone・iPad・Android 向けに ${n} 本のアプリを公開しています。日本語学習ツール、日本とベトナムのこども向け学習アプリ、旅をテーマにしたアドベンチャーゲームなど。`,
        homeTitle: `${BRAND} – 学習アプリとゲーム（iOS・Android）`,
        homeDesc: n => `${BRAND}の無料アプリ${n}本。JLPT対策ドリル、ふりがな付き昔話、こども向けの歴史・地図・英語アプリ、旅のアドベンチャーゲーム。iOS・Android対応。`,
        catTitle: c => `${c}のアプリ – ${BRAND}`, privTitle: `プライバシーポリシー – ${BRAND}`,
        privDesc: `${BRAND}が公開しているすべてのアプリ（ゲーム、日本語学習、こども向け）のプライバシーポリシー一覧です。`,
        others: '以前のアプリ' },
};
const LANG_LABEL = { en: { en: 'English', vi: 'Vietnamese', ja: 'Japanese' }, vi: { en: 'tiếng Anh', vi: 'tiếng Việt', ja: 'tiếng Nhật' }, ja: { en: '英語', vi: 'ベトナム語', ja: '日本語' } };

// ── Load data
const readJson = f => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
const apps = APPS.map(a => {
  const d = readJson(join(ROOT, '_src/data', a.slug + '.json'));
  if (!d) return null;
  const text = readJson(join(ROOT, '_src/data', a.slug + '.text.json')) || {};
  const img = join(ROOT, 'apps', a.slug, 'img');
  if (!existsSync(join(img, 'icon-128.png')))
    execFileSync('sips', ['-Z', '128', join(img, 'icon.png'), '--out', join(img, 'icon-128.png')], { stdio: 'ignore' });
  const native = readJson(join(ROOT, '_src/copy', a.lang, a.slug + '.json')) || {};
  const per = {};
  for (const l of LANGS) {
    const c = readJson(join(ROOT, '_src/copy', l, a.slug + '.json')) || native;
    const st = text[l] || { ...(d.ios || d.android), lang: a.lang };
    per[l] = {
      c, store: st,
      title: c.title || `${a.name} – ${BRAND}`,
      description: c.description || clip(st.description, 155),
      card: c.card || clip(st.description, 90),
      tagline: c.tagline || clip((st.description || '').split('\n')[0], 100),
      href: a.landing || loc(l, `/apps/${a.slug}/`),
      url: SITE + (a.landing || loc(l, `/apps/${a.slug}/`)),
    };
  }
  return { ...a, d, per };
}).filter(Boolean);
const byCat = id => apps.filter(a => a.cat === id);
const catName = (c, l) => c.name[l];

// ── Shared pieces
const ICON_APPLE = '<svg viewBox="0 0 384 512" aria-hidden="true"><path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="#34a853" d="M48 59.5 270.6 256 48 452.5c-6-3.4-10-9.9-10-17.4V76.9c0-7.5 4-14 10-17.4z"/><path fill="#fbbc04" d="m346.4 330.4-75.8-74.4 75.8-74.4 86.3 49.4c18 10.3 18 26.8 0 37.1z"/><path fill="#4285f4" d="M270.6 256 48 452.5c4.4 2.5 9.9 2.8 15.6-.4l282.8-121.7z"/><path fill="#ea4335" d="M48 59.5c4.4-2.5 9.9-2.8 15.6.4l282.8 121.7L270.6 256z"/></svg>';
const ICON_GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9s-1.2 6.3-3.7 9c-2.5-2.7-3.7-5.7-3.7-9s1.2-6.3 3.7-9z"/></svg>';

// Picks the language on a visitor's first page: saved choice, else device language (vi / ja, else en).
// Crawlers are left alone so every language version stays indexable.
const langScript = page => `<script>(function(){var P=${json(Object.fromEntries(LANGS.map(l => [l, loc(l, page)])))},cur=document.documentElement.lang,s;
if(/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent))return;
try{s=localStorage.getItem('site-lang')}catch(e){}
if(!s){var n=((navigator.languages&&navigator.languages[0])||navigator.language||'en').slice(0,2).toLowerCase();s=P[n]?n:'en';}
if(s!==cur&&P[s])location.replace(P[s]+location.search+location.hash);})();</script>`;

const head = ({ lang, page, title, description, image, imageAlt, jsonld = [], extra = '', alternates = true }) => {
  const url = abs(lang, page);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${alternates ? langScript(page) + '\n' : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alternates ? LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${abs(l, page)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${abs('en', page)}">\n` : ''}<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#fff8f0">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${LOCALE[lang]}">
${LANGS.filter(l => l !== lang).map(l => `<meta property="og:locale:alternate" content="${LOCALE[l]}">`).join('\n')}
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${esc(imageAlt || title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${image}">
${extra}<link rel="stylesheet" href="/assets/site.css">
${jsonld.map(j => `<script type="application/ld+json">${json(j)}</script>`).join('\n')}
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}',{site_lang:'${lang}'});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-store],a[data-lang]');if(!a)return;
if(a.dataset.store)gtag('event','store_click',{store:a.dataset.store,app:a.dataset.app,page:location.pathname,site_lang:'${lang}'});
if(a.dataset.lang){try{localStorage.setItem('site-lang',a.dataset.lang)}catch(x){}gtag('event','lang_switch',{lang:a.dataset.lang,from:'${lang}'});}});</script>
</head>`;
};

const header = (lang, page) => `<header class="top"><div class="wrap"><a class="logo" href="${loc(lang, '/')}">${BRAND}</a>
<nav class="cats" aria-label="${T[lang].category}">${CATEGORIES.map(c => `<a href="${loc(lang, `/category/${c.id}/`)}">${esc(catName(c, lang))}</a>`).join('')}</nav>
<nav class="langs" aria-label="${T[lang].lang}">${ICON_GLOBE}${LANGS.map(l => l === lang
  ? `<span aria-current="true" lang="${l}">${LANG_NAME[l]}</span>`
  : `<a href="${loc(l, page)}" hreflang="${l}" lang="${l}" data-lang="${l}">${LANG_NAME[l]}</a>`).join('')}</nav>
</div></header>`;
const footer = lang => `<footer class="foot"><div class="wrap">
<p><strong>${BRAND}</strong> · ${T[lang].contact}: <a href="mailto:${CONTACT}">${CONTACT}</a></p>
<p>${CATEGORIES.map(c => `<a href="${loc(lang, `/category/${c.id}/`)}">${esc(catName(c, lang))}</a>`).join(' · ')} · <a href="${loc(lang, '/privacy/')}">${T[lang].allPrivacy}</a></p>
<p class="small">App Store is a service mark of Apple Inc. Google Play is a trademark of Google LLC.</p>
</div></footer>`;

const storeButtons = (a, lang) => {
  const t = T[lang], b = [];
  if (a.d.ios) b.push(`<a class="store big" href="${a.d.ios.url}" rel="noopener" data-store="app_store" data-app="${a.slug}">${ICON_APPLE}<span>${t.dlOn ? `<small>${t.dlOn}</small>` : ''}App Store</span></a>`);
  if (a.d.android) b.push(`<a class="store big" href="${a.d.android.url}" rel="noopener" data-store="google_play" data-app="${a.slug}">${ICON_PLAY}<span>${t.getOn ? `<small>${t.getOn}</small>` : ''}Google Play</span></a>`);
  return `<div class="stores">${b.join('')}</div>`;
};

const card = lang => a => { const p = a.per[lang]; return `<li class="card"><a href="${p.href}" class="cardlink">
<img src="/apps/${a.slug}/img/icon-128.png" width="64" height="64" alt="${esc(a.name)} icon" loading="lazy" decoding="async">
<span class="ct"><strong>${esc(a.name)}</strong>${a.alt ? `<span class="alt">${esc(a.alt)}</span>` : ''}<span class="cd">${esc(p.card)}</span>
<span class="plat">${a.d.ios ? '<span class="pill">iOS</span>' : ''}${a.d.android ? '<span class="pill">Android</span>' : ''}</span></span></a></li>`; };

const platformsOf = a => [a.d.ios && 'iOS', a.d.android && 'Android'].filter(Boolean);
const orgLd = { '@type': 'Organization', '@id': `${SITE}/#org`, name: BRAND, url: `${SITE}/`, email: CONTACT, logo: `${SITE}/assets/logo.png` };
const crumbsLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const itemListLd = (list, lang) => ({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: a.per[lang].url, name: a.name })) });

// ── App page
function appPage(a, lang) {
  const t = T[lang], d = a.d, p = a.per[lang], c = p.c, cat = CATEGORIES.find(x => x.id === a.cat);
  const page = `/apps/${a.slug}/`;
  const image = `${SITE}/apps/${a.slug}/${d.shots[0]?.file || 'img/icon.png'}`;
  const rating = d.ios?.rating;
  const plats = platformsOf(a);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'MobileApplication', name: a.name, alternateName: a.alt || undefined,
      url: p.url, image: `${SITE}/apps/${a.slug}/img/icon.png`, screenshot: d.shots.map(s => `${SITE}/apps/${a.slug}/${s.file}`),
      description: p.description, inLanguage: lang, operatingSystem: plats.join(', '),
      applicationCategory: a.cat === 'games' ? 'GameApplication' : 'EducationalApplication',
      ...(d.ios?.version ? { softwareVersion: d.ios.version } : {}),
      ...(d.ios?.updated ? { dateModified: d.ios.updated.slice(0, 10) } : {}),
      ...(d.ios?.age ? { contentRating: d.ios.age } : {}),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      ...(rating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.value.toFixed(1), ratingCount: rating.count } } : {}),
      installUrl: [d.ios?.url, d.android?.url].filter(Boolean), publisher: orgLd, author: orgLd },
    crumbsLd([[BRAND, abs(lang, '/')], [catName(cat, lang), abs(lang, `/category/${cat.id}/`)], [a.name, p.url]]),
  ];
  if (c.faq?.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

  const related = byCat(a.cat).filter(x => x.slug !== a.slug);
  const facts = [
    [t.platforms, plats.join(' · ')],
    [t.category, catName(cat, lang)],
    d.ios?.version && [t.version, d.ios.version],
    d.ios?.updated && [t.updated, d.ios.updated.slice(0, 10)],
    d.ios?.age && [t.age, d.ios.age],
    rating && [t.rating, `${rating.value.toFixed(1)} ★ (${rating.count})`],
  ].filter(Boolean);
  const st = p.store;
  const paras = (st.description || '').split(/\n{2,}/).map(x => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('');

  return `${head({ lang, page, title: p.title, description: p.description, image, imageAlt: `${a.name} screenshot`, jsonld: ld,
    extra: `<link rel="icon" href="/apps/${a.slug}/img/icon-128.png">\n<link rel="apple-touch-icon" href="/apps/${a.slug}/img/icon.png">\n${d.ios ? `<meta name="apple-itunes-app" content="app-id=${a.ios}">\n` : ''}` })}
<body>
${header(lang, page)}
<main class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${loc(lang, '/')}">${BRAND}</a> › <a href="${loc(lang, `/category/${cat.id}/`)}">${esc(catName(cat, lang))}</a> › <span>${esc(a.name)}</span></nav>
<section class="hero">
<img class="appicon" src="/apps/${a.slug}/img/icon.png" width="128" height="128" alt="${esc(a.name)} app icon" fetchpriority="high">
<div>
<h1>${esc(a.name)}</h1>${a.alt ? `<p class="alt">${esc(a.alt)}</p>` : ''}
<p class="tag">${esc(p.tagline)}</p>
${storeButtons(a, lang)}
<p class="meta">${t.free} · ${plats.join(' · ')}${rating ? ` · ${rating.value.toFixed(1)} ★` : ''}</p>
</div>
</section>
${d.shots.length ? `<section aria-label="${t.shots}"><h2 class="vh">${t.shots}</h2><div class="shots">${d.shots.map((s, i) =>
  `<img src="/apps/${a.slug}/${s.file}" width="${s.w}" height="${s.h}" alt="${esc(a.name)} – ${t.shots} ${i + 1}" ${i < 2 ? '' : 'loading="lazy" '}decoding="async">`).join('')}</div></section>` : ''}
${c.intro ? `<section class="intro"><p>${esc(c.intro)}</p></section>` : ''}
${c.features?.length ? `<section><h2>${t.features}</h2><ul class="feats">${c.features.map(f => `<li><h3>${esc(f.h)}</h3><p>${esc(f.p)}</p></li>`).join('')}</ul></section>` : ''}
${c.audience ? `<section><h2>${t.who}</h2><p>${esc(c.audience)}</p></section>` : ''}
<section><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
${c.faq?.length ? `<section><h2>${t.faq}</h2>${c.faq.map(f => `<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>` : ''}
<section><details class="desc"><summary>${t.store}${st.lang !== lang ? ` <span class="sub">(${LANG_LABEL[lang][st.lang]})</span>` : ''}</summary><div lang="${st.lang}">${paras}</div></details></section>
<section class="cta">${storeButtons(a, lang)}
<p class="links"><a href="${a.privacy}">${t.privacy}</a>${a.support ? ` · <a href="${a.support}">${t.support}</a>` : ''} · <a href="mailto:${CONTACT}?subject=${encodeURIComponent(a.alt || a.name)}">${t.contact}</a></p></section>
${related.length ? `<section><h2>${t.more}</h2><ul class="grid">${related.map(card(lang)).join('')}</ul></section>` : ''}
</main>
${footer(lang)}
</body>
</html>
`;
}

// ── Home, category, privacy
function categoryBlock(c, lang, h = 'h2', link = true) {
  const n = esc(catName(c, lang));
  return `<section class="cat" id="${c.id}"><div class="cathead"><${h}>${link ? `<a href="${loc(lang, `/category/${c.id}/`)}">${n}</a>` : n}</${h}></div>
<p class="blurb">${esc(c.blurb[lang])}</p><ul class="grid">${byCat(c.id).map(card(lang)).join('')}</ul></section>`;
}

function homePage(lang) {
  const t = T[lang];
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#site`, name: BRAND, url: `${SITE}/`, inLanguage: LANGS, publisher: { '@id': `${SITE}/#org` } },
    { '@context': 'https://schema.org', ...orgLd }, itemListLd(apps, lang)];
  return `${head({ lang, page: '/', title: t.homeTitle, description: t.homeDesc(apps.length), image: `${SITE}/assets/og.jpg`, jsonld: ld, extra: '<link rel="icon" href="/assets/logo.png">\n' })}
<body>
${header(lang, '/')}
<main class="wrap">
<section class="homehero"><h1>${t.h1}</h1>
<p>${esc(t.lead(apps.length))}</p>
<nav class="chips" aria-label="${t.category}">${CATEGORIES.map(c => `<a href="#${c.id}">${esc(catName(c, lang))} <span>${byCat(c.id).length}</span></a>`).join('')}</nav></section>
${CATEGORIES.map(c => categoryBlock(c, lang)).join('\n')}
</main>
${footer(lang)}
</body>
</html>
`;
}

function categoryPage(c, lang) {
  const list = byCat(c.id), page = `/category/${c.id}/`, t = T[lang];
  const description = clip(`${c.blurb[lang]} ${list.map(a => a.alt || a.name).join(', ')}.`, lang === 'ja' ? 110 : 155);
  const ld = [itemListLd(list, lang), crumbsLd([[BRAND, abs(lang, '/')], [catName(c, lang), abs(lang, page)]])];
  return `${head({ lang, page, title: t.catTitle(catName(c, lang)), description, image: `${SITE}/apps/${list[0].slug}/${list[0].d.shots[0]?.file || 'img/icon.png'}`, jsonld: ld, extra: '<link rel="icon" href="/assets/logo.png">\n' })}
<body>
${header(lang, page)}
<main class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${loc(lang, '/')}">${BRAND}</a> › <span>${esc(catName(c, lang))}</span></nav>
${categoryBlock(c, lang, 'h1', false)}
<p class="back"><a href="${loc(lang, '/')}">← ${t.home}</a></p>
</main>
${footer(lang)}
</body>
</html>
`;
}

// Every policy on the site (incl. apps not featured), so the old home page's links stay reachable.
function privacyPage(lang) {
  const t = T[lang];
  const extra = [['Easy Japanese Reader', '/easy_japanese_reader/privacy.html'], ['Japanese News Reader: Furigana', '/japanese_news_reader/privacy.html'], ['NHK news reader apps', '/privacy-policy/']];
  return `${head({ lang, page: '/privacy/', title: t.privTitle, description: t.privDesc, image: `${SITE}/assets/og.jpg`, extra: '<link rel="icon" href="/assets/logo.png">\n' })}
<body>
${header(lang, '/privacy/')}
<main class="wrap narrow"><h1>${t.allPrivacy}</h1><ul class="plain">${apps.map(a => `<li><a href="${a.privacy}">${esc(a.name)}</a></li>`).join('')}</ul>
<h2>${t.others}</h2><ul class="plain">${extra.map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul>
<p>${t.contact}: <a href="mailto:${CONTACT}">${CONTACT}</a></p></main>
${footer(lang)}
</body>
</html>
`;
}

function notFound() {
  return `${head({ lang: 'en', page: '/404.html', title: `Page not found – ${BRAND}`, description: 'This page does not exist. Browse all AOVILL TEAM apps for iPhone, iPad and Android.', image: `${SITE}/assets/og.jpg`, alternates: false, extra: '<link rel="icon" href="/assets/logo.png">\n' })
    .replace('<meta name="robots" content="index,follow,max-image-preview:large">', '<meta name="robots" content="noindex">')}
<body>
${header('en', '/')}
<main class="wrap narrow"><h1>Page not found</h1><p><a href="/">${T.en.home} →</a> · <a href="/vi/">${T.vi.home} →</a> · <a href="/ja/">${T.ja.home} →</a></p></main>
${footer('en')}
</body>
</html>
`;
}

// Tiny page that only forwards (kept so old or shortened URLs keep working). GA still counts the hit.
const forward = (lang, to, title) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="canonical" href="${SITE + to}"><meta name="robots" content="noindex,follow">
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}');setTimeout(function(){location.replace('${to}')},150);</script>
<noscript><meta http-equiv="refresh" content="0; url=${to}"></noscript></head><body><a href="${to}">${esc(title)}</a></body></html>\n`;

// ── Write everything
for (const lang of LANGS) {
  const P = PREFIX[lang];
  write(`${P.slice(1)}${P ? '/' : ''}index.html`, homePage(lang));
  for (const a of apps) write(`${P.slice(1)}${P ? '/' : ''}apps/${a.slug}/index.html`, a.landing ? forward(lang, a.landing, a.name) : appPage(a, lang));
  for (const c of CATEGORIES) write(`${P.slice(1)}${P ? '/' : ''}category/${c.id}/index.html`, categoryPage(c, lang));
  write(`${P.slice(1)}${P ? '/' : ''}privacy/index.html`, privacyPage(lang));
  for (const d of ['apps', 'category']) write(`${P.slice(1)}${P ? '/' : ''}${d}/index.html`, forward(lang, loc(lang, '/'), BRAND));
}
write('404.html', notFound());
copyFileSync(join(ROOT, '_src/site.css'), join(ROOT, 'assets/site.css'));

// Sitemap with hreflang alternates for every page that exists in all three languages.
const pages = [['/', '1.0'], ...CATEGORIES.map(c => [`/category/${c.id}/`, '0.6']), ...apps.filter(a => !a.landing).map(a => [`/apps/${a.slug}/`, '0.8', a]), ['/privacy/', '0.2']];
const alt = page => LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(l, page)}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${abs('en', page)}"/>`;
const entries = [];
for (const [page, pr, a] of pages) for (const l of LANGS)
  entries.push(`<url><loc>${abs(l, page)}</loc><lastmod>${TODAY}</lastmod><priority>${pr}</priority>${alt(page)}${a && l === 'en' ? a.d.shots.map(s => `<image:image><image:loc>${SITE}/apps/${a.slug}/${s.file}</image:loc></image:image>`).join('') : ''}</url>`);
for (const a of apps.filter(a => a.landing)) entries.push(`<url><loc>${SITE + a.landing}</loc><lastmod>${TODAY}</lastmod><priority>0.8</priority></url>`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built: ${LANGS.length} languages × (home + ${apps.length} apps + ${CATEGORIES.length} categories)`);
