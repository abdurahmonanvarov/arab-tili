import { redis, hash, allow, ip } from '../lib/redis.js';

// GET: natijani o'qish, POST: saqlash. Foydalanuvchi shaxsiy kod bilan tanib olinadi.
export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  const code = String(req.headers['x-sync-code'] || '');
  if (!/^[a-f0-9]{32}$/.test(code)) return res.status(400).json({ error: 'Kod noto\'g\'ri' });
  const key = `progress:${hash(code)}`;
  try {
    if (req.method === 'GET') return res.status(200).json({ s: await redis('GET', key) });
    if (req.method !== 'POST') return res.status(405).json({ error: 'Ruxsat etilmagan' });
    const s = req.body?.s;
    if (typeof s !== 'string' || s.length > 100000) return res.status(400).json({ error: 'Ma\'lumot noto\'g\'ri' });
    JSON.parse(s);
    if (!(await allow(`save:${ip(req)}`, 2000))) return res.status(429).json({ error: 'Limit' });
    await redis('SET', key, s, 'EX', 60 * 60 * 24 * 400);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    return res.status(500).json({ error: 'Server xatosi' });
  }
}
