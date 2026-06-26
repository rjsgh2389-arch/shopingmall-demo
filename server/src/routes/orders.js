const express = require('express');
const {
  prepareOrderFromCart,
  completeOrderPayment,
  getMyOrders,
  getMyOrderById,
  getAllOrdersForAdmin,
  updateOrderStatusForAdmin,
} = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.post('/', authMiddleware, prepareOrderFromCart);
router.post('/:orderId/complete', authMiddleware, completeOrderPayment);
router.get('/admin', authMiddleware, adminMiddleware, getAllOrdersForAdmin);
router.put('/admin/:orderId/status', authMiddleware, adminMiddleware, updateOrderStatusForAdmin);
router.get('/me', authMiddleware, getMyOrders);
router.get('/:orderId', authMiddleware, getMyOrderById);

module.exports = router;
