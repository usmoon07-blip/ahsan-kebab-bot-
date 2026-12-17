const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { webhookCallback } = require('grammy');
const config = require('./config/default');
const bot = require('./core/bot');
const { WEBHOOK_PATH, webhookSecret } = require('./core/webhook');
const registerBotRoutes = require('./routes/bot.routes');
const clientRoutes = require('./routes/client.routes');
const adminRoutes = require('./routes/admin.routes');

const root = path.join(__dirname, '..');
const uploadsDir = path.join(root, 'uploads');
const miniappDist = path.join(root, 'miniapp', 'dist');
const adminDist = path.join(root, 'admin', 'dist');

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
if (fs.existsSync(uploadsDir)) app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
if (bot) registerBotRoutes();
if (bot && config.useWebhook) {
  app.post(WEBHOOK_PATH, webhookCallback(bot, 'express', { secretToken: webhookSecret, timeoutMilliseconds: 25000 }));
}
app.use('/api/admin', adminRoutes);
app.use('/api', clientRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

// Tayyor (build qilingan) Admin Panel va Mini App — bitta manzildan ochiladi
if (fs.existsSync(adminDist)) {
  app.use('/admin', express.static(adminDist, { index: 'index.html', maxAge: '1h' }));
  app.get(/^\/admin(\/.*)?$/, (req, res) => res.sendFile(path.join(adminDist, 'index.html')));
}
if (fs.existsSync(miniappDist)) {
  app.use(express.static(miniappDist, { maxAge: '1h' }));
  app.get('*', (req, res) => res.sendFile(path.join(miniappDist, 'index.html')));
}

app.use((req, res) => res.status(404).json({ error: 'not_found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'server_error' : err.message });
});

module.exports = app;
