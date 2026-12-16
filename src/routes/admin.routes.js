const { Router } = require('express');
const crypto = require('crypto');
const path = require('path');
const multer = require('multer');
const admin = require('../controllers/adminController');
const { adminAuth } = require('../middlewares/auth.middleware');

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', '..', 'uploads'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ALLOWED[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, Boolean(ALLOWED[file.mimetype])),
});

const router = Router();

router.post('/login', admin.login);

router.use(adminAuth);
router.get('/stats', admin.stats);
router.get('/orders', admin.orders);
router.patch('/orders/:id', admin.updateOrder);
router.get('/products', admin.products);
router.post('/products', admin.createProduct);
router.put('/products/:id', admin.updateProduct);
router.patch('/products/:id/toggle', admin.toggleProduct);
router.delete('/products/:id', admin.deleteProduct);
router.post('/upload', upload.single('image'), admin.upload);
router.get('/customers', admin.customers);
router.get('/settings', admin.settings);
router.put('/settings', admin.updateSettings);

module.exports = router;
