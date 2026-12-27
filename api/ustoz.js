import { allow, ip } from '../lib/redis.js';

const SYSTEM = "Sen o'zbek tilida dars beradigan sabrli arab tili ustozisan. O'quvchi noldan boshlagan. Faqat arab tili va uni o'rganish haqida qisqa, sodda javob ber. Arabchani harakatlar bilan va o'qilishini yoz. Markdown ishlatma.";

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Ruxsat etilmagan' });
  const list = req.body?.messages;
  const valid = Array.isArray(list) && list.length > 0 && list.length <= 8 &&
    list.every((m) => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string' && m.content.trim()) &&
    list.at(-1).role === 'user' && list.at(-1).content.length <= 1000;
  if (!valid) return res.status(400).json({ error: 'Savol noto\'g\'ri' });
  try {
    // API pullik: har bir odamga va butun saytga kunlik limit
    const okUser = await allow(`ai:${ip(req)}`, Number(process.env.AI_USER_LIMIT || 20));
    if (!okUser || !(await allow('ai:all', Number(process.env.AI_TOTAL_LIMIT || 300))))
      return res.status(429).json({ error: 'Limit' });
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'claude-haiku-5-5',
        max_tokens: 700,
        system: SYSTEM,
        messages: list.map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })),
      }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || r.status);
    const text = j.content.filter((c) => c.type === 'text').map((c) => c.text).join('');
    return res.status(200).json({ text });
  } catch (e) {
    console.error(e.message);
    return res.status(500).json({ error: 'Server xatosi' });
  }
}
