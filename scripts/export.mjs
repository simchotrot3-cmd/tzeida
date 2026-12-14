// מייצא רק מקומות שאושרו לקובץ סטטי. האתר קורא את הקובץ, לא את מסד הנתונים.
import { mkdir, writeFile } from 'node:fs/promises';
const { SUPABASE_URL: U, SUPABASE_SERVICE_KEY: K } = process.env;
if (!U || !K) { console.error('חסרים SUPABASE_URL / SUPABASE_SERVICE_KEY'); process.exit(1); }
const cols = 'id,name,region,lat,lon,type,tags,description,tip,drive_min,difficulty,duration,image_url,image_credit,source_url';
const r = await fetch(`${U}/rest/v1/places?status=eq.published&select=${cols}&order=id`, { headers: { apikey: K, ...(K.startsWith('eyJ') ? { Authorization: `Bearer ${K}` } : {}) } });
if (!r.ok) throw new Error('export ' + r.status);
const data = await r.json();
await mkdir('public/data', { recursive: true });
await writeFile('public/data/places.json', JSON.stringify(data));
console.log(`יוצאו ${data.length} מקומות`);
