const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/default');
const User = require('../models/User');

const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

// Telegram Mini App'dan kelgan initData'ni tekshiradi
function verifyInitData(initData) {
  if (!initData || !config.botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/.test(hash)) return null;
  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(config.botToken).digest();
  const calculated = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');
  const a = Buffer.from(calculated, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > MAX_AGE_SECONDS) return null;
  try {
    return JSON.parse(params.get('user'));
  } catch {
    return null;
  }
}

async function telegramAuth(req, res, next) {
  try {
    const tgUser = verifyInitData(req.get('X-Telegram-Init-Data'));
    if (!tgUser) return res.status(401).json({ error: 'unauthorized' });
    req.user = await User.upsertFromTelegram(tgUser);
    return next();
  } catch (e) {
    return next(e);
  }
}

function adminAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (payload.role !== 'admin') throw new Error('role');
    return next();
  } catch {
    return res.status(401).json({ error: 'unauthorized' });
  }
}

function signAdminToken() {
  return jwt.sign({ role: 'admin' }, config.jwtSecret, { expiresIn: '30d' });
}

module.exports = { telegramAuth, adminAuth, signAdminToken, verifyInitData };
