# Alifdan boshlab — 90 kunlik arab tili
Muallif: ABDUJABBOR

## Tuzilishi
- public/index.html — ilova (darslar, testlar)
- api/progress.js — natijani saqlash
- api/ustoz.js — AI ustoz
- lib/redis.js — ma'lumotlar bazasi

## Vercel'ga joylash
1. Zipni oching va papkani GitHub'ga yangi repozitoriy qilib yuklang.
2. vercel.com → Add New → Project → shu repozitoriy. Framework: Other. Build buyrug'i kerak emas. Deploy.
   (GitHub'siz: papka ichida `npx vercel --prod`)
3. Loyihada Storage (Marketplace) → Upstash Redis qo'shing va loyihaga ulang.
4. Settings → Environment Variables: ANTHROPIC_API_KEY = console.anthropic.com dan olingan kalit.
5. Deployments → Redeploy (o'zgaruvchilar shundan keyin ishlaydi).

API kalit pullik va Claude obunasidan alohida. Uni hech qachon kodga yozmang.

## Ixtiyoriy o'zgaruvchilar
- AI_USER_LIMIT (20) — bir IP uchun kunlik savollar
- AI_TOTAL_LIMIT (300) — butun sayt uchun kunlik savollar
- AI_MODEL (claude-haiku-5-5)
