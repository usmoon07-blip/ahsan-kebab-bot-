const bot = require('../core/bot');
const { botController } = require('../controllers/botController');

function registerBotRoutes() {
  if (!bot) return;
  bot.command('start', botController.start);
  bot.command('menu', botController.menu);
  bot.command('language', botController.language);
  bot.callbackQuery(/^lang:(uz|ru|en|ar)$/, botController.setLanguage);
  bot.on('message:contact', botController.contact);
  bot.on('message:text', botController.fallback);

  bot.catch((err) => {
    console.error('Bot xatosi:', err.error?.message || err.message);
  });
}

module.exports = registerBotRoutes;
