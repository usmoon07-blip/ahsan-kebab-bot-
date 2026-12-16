const prisma = require('../database/connection');
const config = require('../config/default');
const { toUzs } = require('../utils/money');

const Setting = {
  async getAll() {
    const rows = await prisma.setting.findMany();
    const map = { ...config.defaultSettings };
    rows.forEach((r) => {
      map[r.key] = r.value;
    });
    return map;
  },

  async setMany(values) {
    const keys = Object.keys(config.defaultSettings);
    const ops = Object.entries(values)
      .filter(([k]) => keys.includes(k))
      .map(([key, value]) =>
        prisma.setting.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        }),
      );
    await prisma.$transaction(ops);
    return Setting.getAll();
  },

  // Narx hisoblash uchun qulay ko'rinish
  async getPublic() {
    const s = await Setting.getAll();
    const rates = { usdRate: Number(s.usdRate) || 1, sarRate: Number(s.sarRate) || 1 };
    const deliveryFee = toUzs(Number(s.deliveryFeeAmount) || 0, s.deliveryFeeCurrency, rates);
    return {
      ...rates,
      deliveryFee,
      deliveryFeeAmount: Number(s.deliveryFeeAmount) || 0,
      deliveryFeeCurrency: s.deliveryFeeCurrency,
      cardNumber: s.cardNumber,
      cardHolder: s.cardHolder,
      restaurantPhone: s.restaurantPhone,
    };
  },
};

module.exports = Setting;
