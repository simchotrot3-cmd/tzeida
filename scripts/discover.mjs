// גילוי שבועי: OpenStreetMap -> טבלת places בסטטוס pending. לא מפרסם כלום.
const { SUPABASE_URL: U, SUPABASE_SERVICE_KEY: K } = process.env;
if (!U || !K) { console.error('חסרים SUPABASE_URL / SUPABASE_SERVICE_KEY'); process.exit(1); }
const UA = 'zeida-ladereh/1.0 (family project)';
const H = { apikey: K, ...(K.startsWith('eyJ') ? { Authorization: `Bearer ${K}` } : {}), 'Content-Type': 'application/json' };
const HOME = [31.9338, 35.0434]; // מודיעין עילית
const rad = x => x * Math.PI / 180;
const km = (a, b, c, d) => { const x = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const region = (la, lo) => la >= 32.75 ? 'צפון' : la >= 32.35 ? 'שרון וכרמל' : la >= 31.95 ? 'מרכז' : la >= 31.6 ? (lo >= 35.05 ? 'ירושלים והסביבה' : 'שפלה') : la >= 31.0 ? 'דרום' : 'נגב ואילת';
const hebrew = s => /[\u05D0-\u05EA]/.test(s || '');

const Q = `[out:json][timeout:180];area["ISO3166-1"="IL"][admin_level=2]->.a;(
node["natural"="spring"]["name"](area.a);
node["waterway"="waterfall"]["name"](area.a);
node["tourism"="viewpoint"]["name"](area.a);
node["leisure"="picnic_site"]["name"](area.a);
way["leisure"="nature_reserve"]["name"](area.a););out center tags;`;

async function overpass() {
  for (let i = 0; i < 3; i++) {
    const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'User-Agent': UA }, body: new URLSearchParams({ data: Q }) });
    if (r.ok) return (await r.json()).elements;
    console.warn('Overpass', r.status, 'מנסה שוב'); await new Promise(s => setTimeout(s, 30000 * (i + 1)));
  }
  throw new Error('Overpass לא זמין');
}
async function commonsImage(q) {
  try {
    const r = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${q}&property=P18&format=json`, { headers: { 'User-Agent': UA } });
    const f = (await r.json()).claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    return f ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=900` : null;
  } catch { return null; }
}
const classify = t => t.natural === 'spring' || t.waterway === 'waterfall' ? ['water', ['water']]
  : t.tourism === 'viewpoint' ? ['view', ['view']] : t.leisure === 'picnic_site' ? ['green', ['picnic']] : ['green', ['walk']];

const ex = await (await fetch(`${U}/rest/v1/places?select=name,lat,lon&limit=20000`, { headers: H })).json();
const known = Array.isArray(ex) ? ex : [];
const isDup = (n, la, lo) => known.some(p => km(la, lo, p.lat, p.lon) < 0.15 || (p.name === n && km(la, lo, p.lat, p.lon) < 1));

const rows = []; let imgs = 0;
for (const e of await overpass()) {
  const t = e.tags || {}, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
  const name = t['name:he'] || (hebrew(t.name) ? t.name : null);
  if (!name || la == null || isDup(name, la, lo)) continue;
  const [type, tags] = classify(t);
  const famous = !!(t.wikipedia || t.wikidata);
  if (!famous) tags.push('gem'); // פחות מתועד ברשת = מועמד לפינת חמד
  const score = (t.wikidata ? 2 : 0) + (t.wikipedia ? 2 : 0) + (t.website ? 1 : 0) + (t['name:he'] ? 1 : 0) + (t.description ? 1 : 0);
  let image_url = null;
  if (t.wikidata && imgs < 100) { image_url = await commonsImage(t.wikidata); if (image_url) imgs++; }
  const row = { source: 'osm', source_id: `${e.type}/${e.id}`, name, lat: la, lon: lo, type, tags, score,
    region: region(la, lo), drive_min: Math.round(km(HOME[0], HOME[1], la, lo) * 1.2), // הערכה גסה
    description: t.description || null, image_url, image_credit: image_url ? 'Wikimedia Commons' : null,
    source_url: `https://www.openstreetmap.org/${e.type}/${e.id}`, status: 'pending' };
  rows.push(row); known.push({ name, lat: la, lon: lo });
}
for (let i = 0; i < rows.length; i += 200) {
  const r = await fetch(`${U}/rest/v1/places?on_conflict=source,source_id`, { method: 'POST', headers: { ...H, Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify(rows.slice(i, i + 200)) });
  if (!r.ok) throw new Error('insert ' + r.status + ' ' + await r.text());
}
console.log(`נוספו ${rows.length} מקומות חדשים לתור האישור`);
