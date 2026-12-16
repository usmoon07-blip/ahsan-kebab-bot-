const { InlineKeyboard, Keyboard } = require('grammy');
const bot = require('../core/bot');
const config = require('../config/default');
const locales = require('../locales/bot');
const User = require('../models/User');
const Setting = require('../models/Setting');
const { formatAll, format } = require('../utils/money');

const t = (lang) => locales[lang] || locales.uz;

const escapeHtml = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const hasWebApp = () => /^https:\/\//.test(config.webAppUrl);

function languageKeyboard() {
  return new InlineKeyboard()
    .text("🇺🇿 O'zbekcha", 'lang:uz')
    .text('🇷🇺 Русский', 'lang:ru')
    .row()
    .text('🇬🇧 English', 'lang:en')
    .text('🇸🇦 العربية', 'lang:ar');
}

async function sendWelcome(ctx, user) {
  const tr = t(user.language);
  const keyboard = hasWebApp() ? new InlineKeyboard().webApp(tr.openMenu, config.webAppUrl) : undefined;
  await ctx.reply(tr.welcome(escapeHtml(user.firstName || '')), {
    parse_mode: 'HTML',
    reply_markup: keyboard,
  });
  if (hasWebApp()) {
    await ctx.api
      .setChatMenuButton({
        chat_id: ctx.chat.id,
        menu_button: { type: 'web_app', text: tr.menuButton, web_app: { url: config.webAppUrl } },
      })
      .catch(() => {});
  }
}

async function askPhone(ctx, user) {
  const tr = t(user.language);
  await ctx.reply(tr.askPhone, {
    reply_markup: new Keyboard().requestContact(tr.sharePhone).resized().oneTime(),
  });
}

const botController = {
  async start(ctx) {
    const existing = await User.findByTelegramId(ctx.from.id);
    const user = await User.upsertFromTelegram(ctx.from);
    if (!existing) {
      await ctx.reply(t(user.language).chooseLang, { reply_markup: languageKeyboard() });
      return;
    }
    if (!user.phone) return askPhone(ctx, user);
    return sendWelcome(ctx, user);
  },

  async menu(ctx) {
    const user = await User.upsertFromTelegram(ctx.from);
    if (!user.phone) return askPhone(ctx, user);
    return sendWelcome(ctx, user);
  },

  async language(ctx) {
    const user = await User.upsertFromTelegram(ctx.from);
    await ctx.reply(t(user.language).chooseLang, { reply_markup: languageKeyboard() });
  },

  async setLanguage(ctx) {
    const lang = ctx.match[1];
    let user = await User.upsertFromTelegram(ctx.from);
    user = await User.update(user.id, { language: lang });
    await ctx.answerCallbackQuery({ text: t(lang).langChanged });
    await ctx.deleteMessage().catch(() => {});
    if (!user.phone) return askPhone(ctx, user);
    return sendWelcome(ctx, user);
  },

  async contact(ctx) {
    const { contact } = ctx.message;
    let user = await User.upsertFromTelegram(ctx.from);
    const tr = t(user.language);
    if (contact.user_id !== ctx.from.id) {
      await ctx.reply(tr.wrongContact);
      return askPhone(ctx, user);
    }
    const phone = contact.phone_number.startsWith('+') ? contact.phone_number : `+${contact.phone_number}`;
    user = await User.update(user.id, { phone });
    await ctx.reply(tr.phoneSaved, { reply_markup: { remove_keyboard: true } });
    return sendWelcome(ctx, user);
  },

  async fallback(ctx) {
    return botController.menu(ctx);
  },
};

function itemName(item, lang) {
  return (item.name && (item.name[lang] || item.name.uz)) || '';
}

async function notifyOrderCreated(order) {
  if (!bot) return;
  const { user } = order;
  const lang = user.language;
  const tr = t(lang);
  const rates = { usdRate: order.usdRate, sarRate: order.sarRate };
  const lines = order.items
    .map((i) => `• ${escapeHtml(itemName(i, lang))} × ${i.qty} — ${format(i.price * i.qty, order.currency, rates, lang)}`)
    .join('\n');
  let text =
    `${tr.orderAccepted}\n\n` +
    `🧾 <b>${tr.order} #${order.id}</b>\n` +
    `${tr.items}:\n${lines}\n\n` +
    `🛵 ${tr.delivery}: ${format(order.deliveryFee, order.currency, rates, lang)}\n` +
    `💰 <b>${tr.total}: ${format(order.total, order.currency, rates, lang)}</b>\n` +
    `<i>${formatAll(order.total, rates, lang)}</i>\n` +
    `${tr.payment}: ${order.paymentMethod === 'card' ? tr.card : tr.cash}`;
  if (order.paymentMethod === 'card') {
    const s = await Setting.getPublic();
    if (s.cardNumber) text += `\n\n${tr.cardHint(escapeHtml(s.cardNumber), escapeHtml(s.cardHolder))}`;
  }
  await bot.api
    .sendMessage(user.telegramId.toString(), text, { parse_mode: 'HTML' })
    .catch((e) => console.error('Bot xabar yubora olmadi:', e.message));
}

async function notifyStatusChanged(order) {
  if (!bot) return;
  const tr = t(order.user.language);
  const text = `🧾 <b>${tr.order} #${order.id}</b>\n${tr.statusChanged}: <b>${tr.statuses[order.status]}</b>`;
  await bot.api
    .sendMessage(order.user.telegramId.toString(), text, { parse_mode: 'HTML' })
    .catch((e) => console.error('Bot xabar yubora olmadi:', e.message));
}

async function notifyPaid(order) {
  if (!bot) return;
  const tr = t(order.user.language);
  await bot.api
    .sendMessage(order.user.telegramId.toString(), `🧾 <b>${tr.order} #${order.id}</b>\n${tr.paid}`, {
      parse_mode: 'HTML',
    })
    .catch((e) => console.error('Bot xabar yubora olmadi:', e.message));
}

async function setupBotMeta() {
  if (!bot) return;
  for (const lang of config.languages) {
    const c = t(lang).commands;
    await bot.api
      .setMyCommands(
        [
          { command: 'start', description: c.start },
          { command: 'menu', description: c.menu },
          { command: 'language', description: c.language },
        ],
        lang === 'uz' ? {} : { language_code: lang },
      )
      .catch(() => {});
  }
  if (hasWebApp()) {
    await bot.api
      .setChatMenuButton({
        menu_button: { type: 'web_app', text: t('uz').menuButton, web_app: { url: config.webAppUrl } },
      })
      .catch(() => {});
  }
}

module.exports = { botController, notifyOrderCreated, notifyStatusChanged, notifyPaid, setupBotMeta };
