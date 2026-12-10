// Store description in each site language (text only; images come from fetch.mjs).
//   node _src/fetch-text.mjs  → _src/data/<slug>.text.json  { en: {title, description, lang}, vi: {...}, ja: {...} }
// `lang` is the language the store text is really written in (a storefront without its own localization
// returns the app's default text), so the page can mark it with the right lang attribute.
import { APPS } from './apps.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = { en: ['us', 'en_us', 'US'], vi: ['vn', 'vi_vn', 'VN'], ja: ['jp', 'ja_jp', 'JP'] };
const ent = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const detect = s => { // share of letters, so a few quoted words don't flip the result
  const n = s.replace(/\s/g, '').length || 1;
  const ja = (s.match(/[\u3040-\u30ff\u4e00-\u9fff]/g) || []).length / n;
  const vi = (s.match(/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/gi) || []).length / n;
  return ja > 0.15 ? 'ja' : vi > 0.04 ? 'vi' : 'en'; };

async function ios(id, [country, lang]) {
  const r = await fetch(`https://itunes.apple.com/lookup?id=${id}&country=${country}&lang=${lang}`).then(r => r.json());
  const a = r.results?.[0];
  return a && { title: a.trackName, description: a.description };
}
async function play(pkg, l, gl) {
  const res = await fetch(`https://play.google.com/store/apps/details?id=${pkg}&hl=${l}&gl=${gl}`, { headers: { 'accept-language': l } });
  if (res.status !== 200) return null;
  const h = await res.text();
  const desc = (h.match(/data-g-id="description"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
  const title = ent((h.match(/<meta property="og:title" content="([^"]*)"/) || [])[1] || '').replace(/ - .*$/, '');
  return { title, description: ent(desc.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')) };
}

for (const app of APPS) {
  const out = {};
  for (const [l, cfg] of Object.entries(LANGS)) {
    let t = app.ios ? await ios(app.ios, cfg) : null;
    if (!t && app.android) t = await play(app.android, l, cfg[2]);
    if (t?.description) out[l] = { ...t, lang: detect(t.description) };
  }
  writeFileSync(join(ROOT, '_src/data', app.slug + '.text.json'), JSON.stringify(out, null, 1));
  console.log(app.slug, Object.entries(out).map(([l, t]) => `${l}→${t.lang}`).join(' '));
}
