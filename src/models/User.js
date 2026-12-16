const prisma = require('../database/connection');
const config = require('../config/default');

function pickLanguage(code) {
  const short = String(code || '').slice(0, 2).toLowerCase();
  return config.languages.includes(short) ? short : 'uz';
}

const User = {
  findByTelegramId(telegramId) {
    return prisma.user.findUnique({ where: { telegramId: BigInt(telegramId) } });
  },

  async upsertFromTelegram(tg) {
    const telegramId = BigInt(tg.id);
    const data = {
      firstName: tg.first_name || '',
      lastName: tg.last_name || null,
      username: tg.username || null,
    };
    return prisma.user.upsert({
      where: { telegramId },
      update: data,
      create: { telegramId, ...data, language: pickLanguage(tg.language_code) },
    });
  },

  update(id, data) {
    return prisma.user.update({ where: { id }, data });
  },

  async listWithStats() {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        orders: {
          where: { status: { not: 'cancelled' } },
          select: { total: true, createdAt: true },
        },
      },
    });
    return users.map(({ orders, ...u }) => ({
      ...u,
      ordersCount: orders.length,
      totalSpent: orders.reduce((s, o) => s + o.total, 0),
      lastOrderAt: orders.reduce((m, o) => (!m || o.createdAt > m ? o.createdAt : m), null),
    }));
  },

  count() {
    return prisma.user.count();
  },

  languageBreakdown() {
    return prisma.user.groupBy({ by: ['language'], _count: { _all: true } });
  },
};

module.exports = User;
