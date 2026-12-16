# 🍢 Ahsan Kebab — Telegram Mini App, Bot va Admin Panel

Haqiqiy o'zbek mangali uchun yetkazib berish tizimi:

| Qism | Papka | Manzil (localhost) |
|---|---|---|
| Backend (bot + API) | `src/` | http://localhost:3000 |
| Mijozlar uchun Mini App | `miniapp/` | http://localhost:5173 |
| Admin Panel | `admin/` | http://localhost:5174 |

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
