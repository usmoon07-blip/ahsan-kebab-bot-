const config = require('../config/default');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Setting = require('../models/Setting');
const Image = require('../models/Image');
const { notifyOrderCreated } = require('./botController');

const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

const cartController = {
  async config(req, res, next) {
    try {
      const s = await Setting.getPublic();
      res.json({ ...s, categories: config.categories });
    } catch (e) {
      next(e);
    }
  },

  async image(req, res, next) {
    try {
      const img = await Image.findById(String(req.params.id));
      if (!img) return res.status(404).end();
      res.set('Content-Type', img.mime);
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(Buffer.from(img.data));
    } catch (e) {
      return next(e);
    }
  },

  async products(req, res, next) {
    try {
      res.json(await Product.listActive());
    } catch (e) {
      next(e);
    }
  },

  async me(req, res) {
    res.json(req.user);
  },

  async updateMe(req, res, next) {
    try {
      const data = {};
      const { language, currency, phone } = req.body || {};
      if (config.languages.includes(language)) data.language = language;
      if (config.currencies.includes(currency)) data.currency = currency;
      if (typeof phone === 'string' && PHONE_RE.test(phone.trim())) data.phone = phone.trim();
      res.json(await User.update(req.user.id, data));
    } catch (e) {
      next(e);
    }
  },

  async myOrders(req, res, next) {
    try {
      res.json(await Order.listByUser(req.user.id));
    } catch (e) {
      next(e);
    }
  },

  async createOrder(req, res, next) {
    try {
      const body = req.body || {};
      const rawItems = Array.isArray(body.items) ? body.items : [];
      const upsellIds = Array.isArray(body.upsellIds) ? body.upsellIds.map(Number) : [];
      const phone = String(body.phone || req.user.phone || '').trim();
      const address = String(body.address || '').trim().slice(0, 500);
      const comment = String(body.comment || '').trim().slice(0, 500) || null;
      const paymentMethod = config.paymentMethods.includes(body.paymentMethod) ? body.paymentMethod : 'cash';
      const currency = config.currencies.includes(body.currency) ? body.currency : req.user.currency;
      const lat = Number(body.location?.lat);
      const lng = Number(body.location?.lng);

      const qtyById = new Map();
      rawItems.forEach((i) => {
        const id = Number(i.productId);
        const qty = Math.min(Math.max(Math.floor(Number(i.qty) || 0), 0), 50);
        if (id > 0 && qty > 0) qtyById.set(id, (qtyById.get(id) || 0) + qty);
      });
      if (!qtyById.size) return res.status(400).json({ error: 'empty_cart' });
      if (!PHONE_RE.test(phone)) return res.status(400).json({ error: 'invalid_phone' });
      if (!address && !(Number.isFinite(lat) && Number.isFinite(lng))) {
        return res.status(400).json({ error: 'address_required' });
      }

      const settings = await Setting.getPublic();
      if (paymentMethod === 'card' && !settings.cardNumber) {
        return res.status(400).json({ error: 'card_unavailable' });
      }

      const ids = [...new Set([...qtyById.keys(), ...upsellIds])];
      const products = await Product.findManyByIds(ids);
      const byId = new Map(products.map((p) => [p.id, p]));

      const items = [];
      for (const [id, qty] of qtyById) {
        const p = byId.get(id);
        if (!p) return res.status(400).json({ error: 'product_unavailable', productId: id });
        items.push({ productId: p.id, name: p.name, category: p.category, imageUrl: p.imageUrl, price: p.price, qty, upsell: false });
      }
      upsellIds.forEach((id) => {
        const p = byId.get(id);
        if (p && p.upsellPrice) {
          items.push({ productId: p.id, name: p.name, category: p.category, imageUrl: p.imageUrl, price: p.upsellPrice, qty: 1, upsell: true });
        }
      });

      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const deliveryFee = settings.deliveryFee;

      if (!req.user.phone) await User.update(req.user.id, { phone });

      const order = await Order.create({
        userId: req.user.id,
        items,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        currency,
        usdRate: settings.usdRate,
        sarRate: settings.sarRate,
        paymentMethod,
        location: {
          address,
          lat: Number.isFinite(lat) ? lat : null,
          lng: Number.isFinite(lng) ? lng : null,
        },
        phone,
        comment,
      });

      // Serverless serverda javobdan oldin yuboriladi
      await notifyOrderCreated(order).catch(() => {});
      const { user, ...plain } = order;
      res.status(201).json(plain);
    } catch (e) {
      next(e);
    }
  },
};

module.exports = cartController;
