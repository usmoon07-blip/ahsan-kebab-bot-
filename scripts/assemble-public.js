// Vercel uchun: Mini App, Admin Panel va boshlang'ich rasmlarni public/ papkasiga yig'adi
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'public');

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'miniapp', 'dist'), out, { recursive: true });
fs.cpSync(path.join(root, 'admin', 'dist'), path.join(out, 'admin'), { recursive: true });
fs.cpSync(path.join(root, 'uploads', 'seed'), path.join(out, 'uploads', 'seed'), { recursive: true });
console.log('✅ public/ tayyor');
