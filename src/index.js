const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { webhookCallback } = require('grammy');
const config = require('./config/default');
const prisma = require('./database/connection');
const bot = require('./core/bot');
const registerBotRoutes = require('./routes/bot.routes');
const { setupBotMeta } = require('./controllers/botController');
const clientRoutes = require('./routes/client.routes');
const adminRoutes = require('./routes/admin.routes');

const root = path.join(__dirname, '..');
const uploadsDir = path.join(root, 'uploads');
const miniappDist = path.join(root, 'miniapp', 'dist');
const adminDist = path.join(root, 'admin', 'dist');
fs.mkdirSync(uploadsDir, { recursive: true });

const WEBHOOK_PATH = '/api/telegram/webhook';
const webhookSecret = crypto.createHash('sha256').update(`webhook:${config.botToken}`).digest('hex').slice(0, 48);

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
if (bot) registerBotRoutes();
if (bot && config.useWebhook) {
  app.post(WEBHOOK_PATH, webhookCallback(bot, 'express', { secretToken: webhookSecret }));
}
app.use('/api/admin', adminRoutes);
app.use('/api', clientRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

// Tayyor (build qilingan) Admin Panel va Mini App — serverda bitta manzildan ochiladi
if (fs.existsSync(adminDist)) {
  app.use('/admin', express.static(adminDist, { index: 'index.html', maxAge: '1h' }));
  app.get(/^\/admin(\/.*)?$/, (req, res) => res.sendFile(path.join(adminDist, 'index.html')));
}
if (fs.existsSync(miniappDist)) {
  app.use(express.static(miniappDist, { maxAge: '1h' }));
  app.get('*', (req, res) => res.sendFile(path.join(miniappDist, 'index.html')));
}

app.use((req, res) => res.status(404).json({ error: 'not_found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'server_error' : err.message });
});

async function startBot() {
  if (!bot) {
    console.warn("⚠️  BOT_TOKEN yo'q — bot ishga tushmadi");
    return;
  }
  setupBotMeta().catch(() => {});
  if (config.useWebhook) {
    if (!/^https:\/\//.test(config.webAppUrl)) {
      console.error('❌ Webhook uchun WEBAPP_URL https manzil bo\'lishi kerak');
      return;
    }
    await bot.api.setWebhook(`${config.webAppUrl}${WEBHOOK_PATH}`, {
      secret_token: webhookSecret,
      allowed_updates: ['message', 'callback_query'],
    });
    console.log(`✅ Bot webhook rejimida: ${config.webAppUrl}${WEBHOOK_PATH}`);
    return;
  }
  bot
    .start({
      drop_pending_updates: true,
      allowed_updates: ['message', 'callback_query'],
      onStart: (me) => console.log(`✅ Bot ishga tushdi: @${me.username}`),
    })
    .catch((e) => console.error('❌ Bot ishga tushmadi:', e.message));
  if (!/^https:\/\//.test(config.webAppUrl)) {
    console.warn('⚠️  WEBAPP_URL https bilan boshlanmaydi — Mini App tugmasi ishlamaydi');
  }
}

async function main() {
  await prisma.$connect();
  console.log('✅ Bazaga ulandi');
  app.listen(config.port, () => {
    console.log(`✅ Server ishga tushdi: http://localhost:${config.port}`);
  });
  await startBot().catch((e) => console.error('❌ Bot xatosi:', e.message));
}

main().catch((e) => {
  console.error('❌ Ishga tushirishda xato:', e.message);
  process.exit(1);
});

const shutdown = async () => {
  if (bot && !config.useWebhook) await bot.stop().catch(() => {});
  await prisma.$disconnect();
  process.exit(0);
};
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
