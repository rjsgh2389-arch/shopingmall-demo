const express = require('express');
const {
  getMyCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/me', authMiddleware, getMyCart);
router.post('/items', authMiddleware, addCartItem);
router.put('/items/:itemId', authMiddleware, updateCartItem);
router.delete('/items/:itemId', authMiddleware, removeCartItem);
router.delete('/', authMiddleware, clearCart);

module.exports = router;
