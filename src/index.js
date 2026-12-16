const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config/default');
const prisma = require('./database/connection');
const bot = require('./core/bot');
const registerBotRoutes = require('./routes/bot.routes');
const { setupBotMeta } = require('./controllers/botController');
const clientRoutes = require('./routes/client.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();
const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/admin', adminRoutes);
app.use('/api', clientRoutes);

app.use((req, res) => res.status(404).json({ error: 'not_found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'server_error' : err.message });
});

async function main() {
  await prisma.$connect();
  console.log('✅ Bazaga ulandi');

  app.listen(config.port, () => {
    console.log(`✅ API ishga tushdi: http://localhost:${config.port}`);
  });

  if (!bot) {
    console.warn('⚠️  BOT_TOKEN yo\'q — bot ishga tushmadi');
    return;
  }
  registerBotRoutes();
  setupBotMeta().catch(() => {});
  bot
    .start({
      drop_pending_updates: true,
      onStart: (me) => console.log(`✅ Bot ishga tushdi: @${me.username}`),
    })
    .catch((e) => console.error('❌ Bot ishga tushmadi:', e.message));
  if (!/^https:\/\//.test(config.webAppUrl)) {
    console.warn('⚠️  WEBAPP_URL https bilan boshlanmaydi — Mini App tugmasi ishlamaydi');
  }
}

main().catch((e) => {
  console.error('❌ Ishga tushirishda xato:', e.message);
  process.exit(1);
});

const shutdown = async () => {
  if (bot) await bot.stop().catch(() => {});
  await prisma.$disconnect();
  process.exit(0);
};
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
