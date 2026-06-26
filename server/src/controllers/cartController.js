const Cart = require('../models/Cart');
const Product = require('../models/Product');

const populateCart = (cartId) =>
  Cart.findById(cartId).populate({
    path: 'items.product',
    select: 'sku name price category image description',
  });

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
};

const getMyCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const populatedCart = await populateCart(cart._id);

    res.json({ success: true, data: populatedCart });
  } catch (error) {
    next(error);
  }
};

const addCartItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: '상품 ID는 필수입니다.' });
    }

    if (Number.isNaN(Number(quantity)) || Number(quantity) < 1) {
      return res.status(400).json({ success: false, message: '수량은 1 이상이어야 합니다.' });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ success: false, message: '상품을 찾을 수 없습니다.' });
    }

    const cart = await getOrCreateCart(req.user._id);
    const existingItem = cart.items.find((item) => item.product.toString() === productId);

    if (existingItem) {
      existingItem.quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, quantity: Number(quantity) });
    }

    await cart.save();

    const populatedCart = await populateCart(cart._id);
    res.status(201).json({ success: true, data: populatedCart });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    if (quantity === undefined || Number.isNaN(Number(quantity)) || Number(quantity) < 1) {
      return res.status(400).json({ success: false, message: '수량은 1 이상이어야 합니다.' });
    }

    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({ success: false, message: '장바구니 항목을 찾을 수 없습니다.' });
    }

    item.quantity = Number(quantity);
    await cart.save();

    const populatedCart = await populateCart(cart._id);
    res.json({ success: true, data: populatedCart });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({ success: false, message: '장바구니 항목을 찾을 수 없습니다.' });
    }

    item.deleteOne();
    await cart.save();

    const populatedCart = await populateCart(cart._id);
    res.json({ success: true, data: populatedCart });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();

    const populatedCart = await populateCart(cart._id);
    res.json({ success: true, data: populatedCart });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
};
