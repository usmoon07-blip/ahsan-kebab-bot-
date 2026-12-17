const { Router } = require('express');
const cart = require('../controllers/cartController');
const { telegramAuth } = require('../middlewares/auth.middleware');

const router = Router();

router.get('/config', cart.config);
router.get('/products', cart.products);
router.get('/images/:id', cart.image);
router.get('/me', telegramAuth, cart.me);
router.patch('/me', telegramAuth, cart.updateMe);
router.get('/orders', telegramAuth, cart.myOrders);
router.post('/orders', telegramAuth, cart.createOrder);

module.exports = router;
