// Pull live store data (text, icon, screenshots, rating) for every app in apps.mjs.
//   node _src/fetch.mjs        → writes _src/data/<slug>.json and apps/<slug>/img/*
// A store counts as live only if its public page answers (iTunes lookup result / Play page 200).
import { APPS } from './apps.mjs';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COUNTRY = { vi: 'vn', ja: 'jp', en: 'us' };
const GL = { vi: 'VN', ja: 'JP', en: 'US' };
const MAX_SHOTS = 6;

const ent = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));

async function ios(app) {
  const r = await fetch(`https://itunes.apple.com/lookup?id=${app.ios}&country=${COUNTRY[app.lang]}`).then(r => r.json());
  const a = r.results?.[0];
  if (!a) return null;
  return {
    url: `https://apps.apple.com/${COUNTRY[app.lang]}/app/id${app.ios}`,
    title: a.trackName, description: a.description, genre: a.primaryGenreName,
    icon: a.artworkUrl512, shots: (a.screenshotUrls?.length ? a.screenshotUrls : a.ipadScreenshotUrls) || [],
    rating: a.userRatingCount ? { value: a.averageUserRating, count: a.userRatingCount } : null,
    version: a.version, updated: a.currentVersionReleaseDate, released: a.releaseDate,
    age: a.contentAdvisoryRating, langs: a.languageCodesISO2A, size: +a.fileSizeBytes || null,
  };
}

async function play(app) {
  const url = `https://play.google.com/store/apps/details?id=${app.android}&hl=${app.lang}&gl=${GL[app.lang]}`;
  const res = await fetch(url, { headers: { 'accept-language': app.lang } });
  if (res.status !== 200) return null;
  const h = await res.text();
  const desc = (h.match(/data-g-id="description"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
  const icon = (h.match(/<img src="([^"]+)"[^>]*alt="Icon image"/) || [])[1];
  const shots = [...h.matchAll(/<img src="([^"]+)"[^>]*alt="Screenshot \d+/g)].map(m => m[1]);
  const title = ent((h.match(/<meta property="og:title" content="([^"]*)"/) || [])[1] || '').replace(/ - .*$/, '');
  return {
    url: `https://play.google.com/store/apps/details?id=${app.android}`,
    title, description: ent(desc.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')),
    icon: icon && icon.replace(/=w\d+-h\d+.*$/, '=s512'),
    shots: shots.map(s => s.replace(/=w\d+-h\d+.*$/, '=h1200')),
  };
}

function save(url, file) {
  mkdirSync(dirname(file), { recursive: true });
  execFileSync('curl', ['-sfL', '-o', file + '.src', url]);
  return file + '.src';
}
// Resize with macOS sips: keeps the site light (≈30–80 KB per image).
function toJpeg(src, out, max) {
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', '-Z', String(max), src, '--out', out], { stdio: 'ignore' });
  execFileSync('rm', ['-f', src]);
}
function toPng(src, out, max) {
  execFileSync('sips', ['-s', 'format', 'png', '-Z', String(max), src, '--out', out], { stdio: 'ignore' });
  execFileSync('rm', ['-f', src]);
}
function dims(file) {
  const o = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file]).toString();
  return { w: +o.match(/pixelWidth: (\d+)/)[1], h: +o.match(/pixelHeight: (\d+)/)[1] };
}

mkdirSync(join(ROOT, '_src/data'), { recursive: true });
for (const app of APPS) {
  const [i, p] = await Promise.all([app.ios ? ios(app) : null, app.android ? play(app) : null]);
  if (!i && !p) { console.log(`SKIP ${app.slug}: not live anywhere`); continue; }
  const imgDir = join(ROOT, 'apps', app.slug, 'img');
  const main = i || p;
  const icon = main.icon || p?.icon;
  toPng(save(icon, join(imgDir, 'icon.png')), join(imgDir, 'icon.png'), 512);
  const shotsSrc = (i?.shots?.length ? i.shots : p?.shots || []).slice(0, MAX_SHOTS);
  const shots = shotsSrc.map((u, n) => {
    const f = join(imgDir, `shot-${n + 1}.jpg`);
    toJpeg(save(u, f), f, 900);
    return { file: `img/shot-${n + 1}.jpg`, ...dims(f) };
  });
  const data = { ...app, ios: i, android: p, shots, fetched: new Date().toISOString().slice(0, 10) };
  writeFileSync(join(ROOT, '_src/data', app.slug + '.json'), JSON.stringify(data, null, 1));
  console.log(`${app.slug}: ios=${!!i} android=${!!p} shots=${shots.length}`);
}
