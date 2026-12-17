const config = require('./config/default');
const prisma = require('./database/connection');
const bot = require('./core/bot');
const { ensureWebhook } = require('./core/webhook');
const { setupBotMeta } = require('./controllers/botController');
const app = require('./app');

async function startBot() {
  if (!bot) {
    console.warn("⚠️  BOT_TOKEN yo'q — bot ishga tushmadi");
    return;
  }
  if (config.useWebhook) {
    await ensureWebhook();
    return;
  }
  setupBotMeta().catch(() => {});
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
