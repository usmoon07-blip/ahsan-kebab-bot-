const crypto = require('crypto');
const bot = require('./bot');
const config = require('../config/default');
const { setupBotMeta } = require('../controllers/botController');

const WEBHOOK_PATH = '/api/telegram/webhook';
const webhookSecret = crypto.createHash('sha256').update(`webhook:${config.botToken}`).digest('hex').slice(0, 48);

// Botni server manziliga ulaydi (agar hali ulanmagan bo'lsa)
async function ensureWebhook() {
  if (!bot) return false;
  if (!/^https:\/\//.test(config.webAppUrl)) {
    console.error("❌ Webhook uchun WEBAPP_URL https manzil bo'lishi kerak");
    return false;
  }
  const url = `${config.webAppUrl}${WEBHOOK_PATH}`;
  const info = await bot.api.getWebhookInfo();
  if (info.url !== url) {
    await bot.api.setWebhook(url, { secret_token: webhookSecret, allowed_updates: ['message', 'callback_query'] });
    await setupBotMeta().catch(() => {});
    console.log(`✅ Bot webhook ulandi: ${url}`);
  }
  return true;
}

module.exports = { WEBHOOK_PATH, webhookSecret, ensureWebhook };
