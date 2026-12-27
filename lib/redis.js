import { createHash } from 'node:crypto';

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export async function redis(...command) {
  if (!url || !token) throw new Error('Redis sozlanmagan');
  const r = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify(command),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'Redis xatosi');
  return j.result;
}

export const hash = (v) => createHash('sha256').update(v).digest('hex');

// Kunlik limit: ruxsat bo'lsa true
export async function allow(name, max) {
  const key = `limit:${name}:${new Date().toISOString().slice(0, 10)}`;
  const n = await redis('INCR', key);
  if (n === 1) await redis('EXPIRE', key, 172800);
  return n <= max;
}

export const ip = (req) => hash(String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim());
