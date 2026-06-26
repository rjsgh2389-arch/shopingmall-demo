const express = require('express');
const router = express.Router();
const userRoutes = require('./users');
const productRoutes = require('./products');
const cartRoutes = require('./carts');
const orderRoutes = require('./orders');

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
  });
});

router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/carts', cartRoutes);
router.use('/orders', orderRoutes);

module.exports = router;
