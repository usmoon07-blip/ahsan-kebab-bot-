const { Bot } = require('grammy');
const config = require('../config/default');

const bot = config.botToken ? new Bot(config.botToken) : null;

module.exports = bot;
