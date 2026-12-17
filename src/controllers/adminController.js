const crypto = require('crypto');
const config = require('../config/default');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Setting = require('../models/Setting');
const Image = require('../models/Image');
const { signAdminToken } = require('../middlewares/auth.middleware');
const { notifyStatusChanged, notifyPaid } = require('./botController');
const { localParts, dateKeyDaysAgo } = require('../utils/time');

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function i18nField(value, fallback = '') {
  const src = value && typeof value === 'object' ? value : {};
  const out = {};
  config.languages.forEach((l) => {
    out[l] = typeof src[l] === 'string' ? src[l].trim() : '';
  });
  if (!out.uz) out.uz = fallback;
  return out;
}

function i18nList(value) {
  const src = value && typeof value === 'object' ? value : {};
  const out = {};
  config.languages.forEach((l) => {
    const v = src[l];
    const arr = Array.isArray(v) ? v : String(v || '').split(/\r?\n/);
    out[l] = arr.map((s) => String(s).trim()).filter(Boolean);
  });
  return out;
}

function optionalInt(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function productData(body) {
  const name = i18nField(body.name);
  if (!name.uz) throw Object.assign(new Error('name_required'), { status: 400 });
  const price = optionalInt(body.price);
  if (!price) throw Object.assign(new Error('price_required'), { status: 400 });
  if (!config.categories.includes(body.category)) throw Object.assign(new Error('invalid_category'), { status: 400 });
  return {
    name,
    description: i18nField(body.description),
    ingredients: i18nList(body.ingredients),
    imageUrl: String(body.imageUrl || '').trim(),
    price,
    oldPrice: optionalInt(body.oldPrice),
    upsellPrice: optionalInt(body.upsellPrice),
    category: body.category,
    isActive: body.isActive !== false,
    sortOrder: Math.round(Number(body.sortOrder) || 0),
  };
}

function bucket() {
  return { count: 0, amount: 0 };
}

const adminController = {
  login(req, res) {
    const { password } = req.body || {};
    if (!config.adminPassword || !password || !safeEqual(password, config.adminPassword)) {
      return res.status(401).json({ error: 'wrong_password' });
    }
    return res.json({ token: signAdminToken() });
  },

  // ---------- Statistika ----------
  async stats(req, res, next) {
    try {
      const period = ['today', '7d', '30d', 'all'].includes(req.query.period) ? req.query.period : '7d';
      const periodDays = { today: 1, '7d': 7, '30d': 30, all: null }[period];
      const chartDays = { today: 7, '7d': 7, '30d': 30, all: 90 }[period];
      const fetchDays = Math.max(chartDays, 31, periodDays || 0) * 2 + 2;

      const [orders, firstDates, totalCustomers, langs, settings] = await Promise.all([
        Order.since(period === 'all' ? null : new Date(Date.now() - fetchDays * 86400000)),
        Order.firstOrderDates(),
        User.count(),
        User.languageBreakdown(),
        Setting.getPublic(),
      ]);

      const enriched = orders.map((o) => ({ ...o, local: localParts(o.createdAt) }));
      const valid = enriched.filter((o) => o.status !== 'cancelled');

      const periodStart = periodDays ? dateKeyDaysAgo(periodDays - 1) : '0000-00-00';
      const prevStart = periodDays ? dateKeyDaysAgo(periodDays * 2 - 1) : null;
      const inPeriod = enriched.filter((o) => o.local.dateKey >= periodStart);
      const validInPeriod = inPeriod.filter((o) => o.status !== 'cancelled');
      const validPrev = prevStart
        ? valid.filter((o) => o.local.dateKey >= prevStart && o.local.dateKey < periodStart)
        : [];

      const sum = (list) => list.reduce((s, o) => s + o.total, 0);
      const summarize = (from) => {
        const list = valid.filter((o) => o.local.dateKey >= from);
        return { revenue: sum(list), orders: list.length };
      };

      const revenue = sum(validInPeriod);
      const prevRevenue = sum(validPrev);

      // To'lov turi
      const payment = { cash: bucket(), card: { ...bucket(), paid: 0, unpaid: 0 } };
      validInPeriod.forEach((o) => {
        const p = payment[o.paymentMethod] || payment.cash;
        p.count += 1;
        p.amount += o.total;
        if (o.paymentMethod === 'card') {
          if (o.isPaid) payment.card.paid += o.total;
          else payment.card.unpaid += o.total;
        }
      });

      // Kunlik tushum
      const daily = [];
      const dailyIndex = new Map();
      for (let d = chartDays - 1; d >= 0; d -= 1) {
        const key = dateKeyDaysAgo(d);
        const row = { date: key, revenue: 0, orders: 0, cash: 0, card: 0 };
        daily.push(row);
        dailyIndex.set(key, row);
      }
      valid.forEach((o) => {
        const row = dailyIndex.get(o.local.dateKey);
        if (!row) return;
        row.revenue += o.total;
        row.orders += 1;
        row[o.paymentMethod === 'card' ? 'card' : 'cash'] += o.total;
      });

      // Soat va hafta kunlari
      const hourly = Array.from({ length: 24 }, (_, hour) => ({ hour, orders: 0, revenue: 0 }));
      const weekday = Array.from({ length: 7 }, (_, day) => ({ day, orders: 0, revenue: 0 }));
      validInPeriod.forEach((o) => {
        hourly[o.local.hour].orders += 1;
        hourly[o.local.hour].revenue += o.total;
        weekday[o.local.weekday].orders += 1;
        weekday[o.local.weekday].revenue += o.total;
      });

      // Mahsulotlar va kategoriyalar
      const productMap = new Map();
      const categoryMap = new Map();
      let itemsSold = 0;
      validInPeriod.forEach((o) => {
        (o.items || []).forEach((i) => {
          const amount = i.price * i.qty;
          itemsSold += i.qty;
          const p = productMap.get(i.productId) || { productId: i.productId, name: i.name, imageUrl: i.imageUrl, qty: 0, revenue: 0 };
          p.qty += i.qty;
          p.revenue += amount;
          productMap.set(i.productId, p);
          const c = categoryMap.get(i.category) || { category: i.category, qty: 0, revenue: 0 };
          c.qty += i.qty;
          c.revenue += amount;
          categoryMap.set(i.category, c);
        });
      });
      const topProducts = [...productMap.values()].sort((a, b) => b.qty - a.qty).slice(0, 10);
      const categories = [...categoryMap.values()].sort((a, b) => b.revenue - a.revenue);

      // Mijozlar
      const firstByUser = new Map(firstDates.map((f) => [f.userId, localParts(f._min.createdAt).dateKey]));
      const customersInPeriod = new Map();
      validInPeriod.forEach((o) => {
        const c = customersInPeriod.get(o.userId) || { userId: o.userId, name: o.user.firstName, phone: o.user.phone, orders: 0, spent: 0 };
        c.orders += 1;
        c.spent += o.total;
        customersInPeriod.set(o.userId, c);
      });
      let newCustomers = 0;
      customersInPeriod.forEach((c) => {
        if ((firstByUser.get(c.userId) || '') >= periodStart) newCustomers += 1;
      });
      const activeCustomers = customersInPeriod.size;
      const returningCustomers = activeCustomers - newCustomers;
      const topCustomers = [...customersInPeriod.values()].sort((a, b) => b.spent - a.spent).slice(0, 5);

      // Holatlar
      const statuses = Object.fromEntries(config.orderStatuses.map((s) => [s, 0]));
      inPeriod.forEach((o) => {
        statuses[o.status] = (statuses[o.status] || 0) + 1;
      });

      res.json({
        period,
        rates: { usdRate: settings.usdRate, sarRate: settings.sarRate },
        summary: {
          today: summarize(dateKeyDaysAgo(0)),
          week: summarize(dateKeyDaysAgo(6)),
          month: summarize(dateKeyDaysAgo(29)),
        },
        kpi: {
          revenue,
          prevRevenue: periodDays ? prevRevenue : null,
          orders: validInPeriod.length,
          prevOrders: periodDays ? validPrev.length : null,
          avgCheck: validInPeriod.length ? Math.round(revenue / validInPeriod.length) : 0,
          itemsSold,
          deliveryRevenue: validInPeriod.reduce((s, o) => s + o.deliveryFee, 0),
          cancelled: statuses.cancelled || 0,
          cancelRate: inPeriod.length ? (statuses.cancelled || 0) / inPeriod.length : 0,
        },
        payment,
        daily,
        hourly,
        weekday,
        topProducts,
        categories,
        customers: {
          total: totalCustomers,
          active: activeCustomers,
          new: newCustomers,
          returning: returningCustomers,
          repeatRate: activeCustomers ? returningCustomers / activeCustomers : 0,
          top: topCustomers,
        },
        statuses,
        languages: langs.map((l) => ({ language: l.language, count: l._count._all })),
      });
    } catch (e) {
      next(e);
    }
  },

  // ---------- Buyurtmalar ----------
  async orders(req, res, next) {
    try {
      const page = Math.max(1, Number(req.query.page) || 1);
      const result = await Order.listForAdmin({
        status: req.query.status,
        search: String(req.query.search || '').trim(),
        page,
      });
      const latest = await Order.latestId();
      res.json({ ...result, latestId: latest._max.id || 0 });
    } catch (e) {
      next(e);
    }
  },

  async updateOrder(req, res, next) {
    try {
      const id = Number(req.params.id);
      const existing = await Order.findById(id);
      if (!existing) return res.status(404).json({ error: 'not_found' });
      const data = {};
      if (config.orderStatuses.includes(req.body.status)) data.status = req.body.status;
      if (typeof req.body.isPaid === 'boolean') data.isPaid = req.body.isPaid;
      const order = await Order.update(id, data);
      if (data.status && data.status !== existing.status) await notifyStatusChanged(order).catch(() => {});
      if (data.isPaid === true && !existing.isPaid) await notifyPaid(order).catch(() => {});
      res.json(order);
    } catch (e) {
      next(e);
    }
  },

  // ---------- Mahsulotlar ----------
  async products(req, res, next) {
    try {
      res.json(await Product.listAll());
    } catch (e) {
      next(e);
    }
  },

  async createProduct(req, res, next) {
    try {
      res.status(201).json(await Product.create(productData(req.body || {})));
    } catch (e) {
      next(e);
    }
  },

  async updateProduct(req, res, next) {
    try {
      const id = Number(req.params.id);
      if (!(await Product.findById(id))) return res.status(404).json({ error: 'not_found' });
      res.json(await Product.update(id, productData(req.body || {})));
    } catch (e) {
      next(e);
    }
  },

  async toggleProduct(req, res, next) {
    try {
      const id = Number(req.params.id);
      const p = await Product.findById(id);
      if (!p) return res.status(404).json({ error: 'not_found' });
      res.json(await Product.update(id, { isActive: !p.isActive }));
    } catch (e) {
      next(e);
    }
  },

  async deleteProduct(req, res, next) {
    try {
      const id = Number(req.params.id);
      const p = await Product.findById(id);
      if (!p) return res.status(404).json({ error: 'not_found' });
      await Product.remove(id);
      if (p.imageUrl.startsWith('/api/images/')) await Image.remove(p.imageUrl.split('/').pop());
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  },

  async upload(req, res, next) {
    try {
      if (!req.file) return res.status(400).json({ error: 'no_file' });
      const img = await Image.create(req.file.mimetype, req.file.buffer);
      return res.status(201).json({ url: `/api/images/${img.id}` });
    } catch (e) {
      return next(e);
    }
  },

  // ---------- Mijozlar ----------
  async customers(req, res, next) {
    try {
      res.json(await User.listWithStats());
    } catch (e) {
      next(e);
    }
  },

  // ---------- Sozlamalar ----------
  async settings(req, res, next) {
    try {
      res.json(await Setting.getAll());
    } catch (e) {
      next(e);
    }
  },

  async updateSettings(req, res, next) {
    try {
      const b = req.body || {};
      const values = {};
      ['usdRate', 'sarRate'].forEach((k) => {
        const n = Number(b[k]);
        if (Number.isFinite(n) && n > 0) values[k] = n;
      });
      const fee = Number(b.deliveryFeeAmount);
      if (Number.isFinite(fee) && fee >= 0) values.deliveryFeeAmount = fee;
      if (config.currencies.includes(b.deliveryFeeCurrency)) values.deliveryFeeCurrency = b.deliveryFeeCurrency;
      ['cardNumber', 'cardHolder', 'restaurantPhone'].forEach((k) => {
        if (typeof b[k] === 'string') values[k] = b[k].trim().slice(0, 100);
      });
      res.json(await Setting.setMany(values));
    } catch (e) {
      next(e);
    }
  },
};

module.exports = adminController;
