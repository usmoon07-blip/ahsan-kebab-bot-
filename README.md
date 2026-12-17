# 🍢 Ahsan Kebab — Telegram Mini App, Bot va Admin Panel

Haqiqiy o'zbek mangali uchun yetkazib berish tizimi:

| Qism | Papka | Manzil (localhost) |
|---|---|---|
| Backend (bot + API) | `src/` | http://localhost:3000 |
| Mijozlar uchun Mini App | `miniapp/` | http://localhost:5173 |
| Admin Panel | `admin/` | http://localhost:5174/admin/ |

Tillar: o'zbek, rus, ingliz, arab. Valyutalar: so'm, AQSH dollari, Saudiya riyali.

## Ishga tushirish

1. `.env` faylini yarating (namuna: `.env.example`).
2. Hammasini o'rnatish va bazani tayyorlash:
   ```bash
   npm run setup
   ```
3. Uchala qismni birga ishga tushirish:
   ```bash
   npm run dev
   ```
4. Boshqa terminalda ngrok:
   ```bash
   ngrok http 5173
   ```
   ngrok bergan `https://…` manzilni `.env` dagi `WEBAPP_URL` ga yozing va `npm run dev` ni qayta ishga tushiring.

## Foydali buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Backend, Mini App va Admin Panel'ni birga ishga tushiradi |
| `npm run db:deploy` | Baza jadvallarini yaratadi / yangilaydi |
| `npm run db:seed` | Boshlang'ich menyu va sozlamalarni yozadi |
| `npm run db:studio` | Bazani brauzerda ko'rish (Prisma Studio) |

Mahsulot rasmlari: admin paneldan yuklangan rasmlar `uploads/` papkasida saqlanadi.
`uploads/seed/` dagi rasmlar boshlang'ich menyu uchun chizilgan illyustratsiyalar — ularni admin panel orqali haqiqiy suratlar bilan almashtiring.

## Bepul serverda (Vercel) — tavsiya etiladi

1. https://vercel.com ga GitHub akkaunti bilan kiring.
2. **Add New → Project** → `ahsan-kebab-bot-` repozitoriysini **Import** qiling.
3. **Environment Variables** ga qo'shing: `DATABASE_URL`, `BOT_TOKEN`, `ADMIN_PASSWORD`, `JWT_SECRET`, `TIMEZONE`.
4. **Deploy** ni bosing. Qolgan sozlamalar `vercel.json` da.

Manzillar: Mini App — `https://<loyiha>.vercel.app/`, Admin Panel — `https://<loyiha>.vercel.app/admin/`.
Bot birinchi so'rovda o'zi webhook orqali ulanadi.

## Bepul serverda (Render.com)

Loyiha `render.yaml` orqali Render'ga joylanadi. Serverda bitta manzil ishlaydi:

- Mini App: `https://<nom>.onrender.com/`
- Admin Panel: `https://<nom>.onrender.com/admin/`
- Bot webhook orqali ishlaydi (Render'da avtomatik yoqiladi).

Serverda kerakli o'zgaruvchilar: `DATABASE_URL`, `BOT_TOKEN`, `ADMIN_PASSWORD`, `JWT_SECRET`, `TIMEZONE`.

⚠️ Bepul tarifda server 15 daqiqa ishlatilmasa "uxlaydi" va birinchi ochilishda 30–60 soniya kutiladi.
⚠️ Server ishlab turganda botni kompyuterda (`npm run dev`) ishga tushirmang: kompyuterdagi bot serverning webhook'ini o'chirib qo'yadi. Agar shunday bo'lsa — Render'da xizmatni qayta ishga tushiring (Manual Deploy → Restart).
