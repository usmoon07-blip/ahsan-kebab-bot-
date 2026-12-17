// Vercel uchun kirish nuqtasi: barcha /api/* so'rovlar shu yerga keladi
const app = require('../src/app');
const { ensureWebhook } = require('../src/core/webhook');

let webhookReady = null;

module.exports = async (req, res) => {
  if (!webhookReady) {
    webhookReady = ensureWebhook().catch((e) => {
      console.error('Webhook xatosi:', e.message);
      webhookReady = null;
    });
  }
  await webhookReady;
  return app(req, res);
};
