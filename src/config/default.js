require('dotenv').config({ quiet: true });

const config = {
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL,
  botToken: process.env.BOT_TOKEN || '',
  // Render serverda RENDER_EXTERNAL_URL avtomatik beriladi
  // Render va Vercel serverlarida manzil avtomatik aniqlanadi
  webAppUrl: (
    process.env.WEBAPP_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  ).replace(/\/+$/, ''),
  // Serverda bot webhook orqali ishlaydi, kompyuterda — polling
  useWebhook: process.env.USE_WEBHOOK === 'true' || Boolean(process.env.RENDER) || Boolean(process.env.VERCEL),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  jwtSecret: process.env.JWT_SECRET || 'change-this-secret',
  timezone: process.env.TIMEZONE || 'Asia/Tashkent',
  languages: ['uz', 'ru', 'en', 'ar'],
  currencies: ['UZS', 'USD', 'SAR'],
  categories: ['shashlik', 'kabob', 'set', 'garnir', 'ichimlik'],
  orderStatuses: ['pending', 'accepted', 'delivering', 'delivered', 'cancelled'],
  paymentMethods: ['cash', 'card'],
  defaultSettings: {
    usdRate: '12800',
    sarRate: '3400',
    deliveryFeeAmount: '10',
    deliveryFeeCurrency: 'SAR',
    cardNumber: '',
    cardHolder: '',
    restaurantPhone: '',
  },
};

if (!config.databaseUrl) {
  console.error('❌ .env faylida DATABASE_URL topilmadi');
  process.exit(1);
}

module.exports = config;
