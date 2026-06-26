const crypto = require('crypto');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { PAYMENT_METHODS } = require('../models/Order');
const { getPortonePayment, isPaidPortoneStatus } = require('../utils/portone');

const populateOrder = (query) =>
  query.populate({
    path: 'items.product',
    select: 'sku name price category image',
  });

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
};

const buildOrderItems = async (cartItems) => {
  const orderItems = [];

  for (const item of cartItems) {
    const product = await Product.findById(item.product);

    if (!product) {
      const error = new Error('장바구니에 존재하지 않는 상품이 포함되어 있습니다.');
      error.statusCode = 400;
      throw error;
    }

    orderItems.push({
      product: product._id,
      sku: product.sku,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: item.quantity,
    });
  }

  return orderItems;
};

const buildOrderName = (orderItems) => {
  if (orderItems.length === 1) {
    return orderItems[0].name;
  }

  return `${orderItems[0].name} 외 ${orderItems.length - 1}건`;
};

// KG이니시스 등 PG oid 제한: 1~40자
const generatePaymentId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();

  return `PAY-${date}-${suffix}`;
};

const validateShipping = (shipping) => {
  if (!shipping?.recipientName?.trim()) {
    return '수령인 이름은 필수입니다.';
  }

  if (!shipping?.phone?.trim()) {
    return '연락처는 필수입니다.';
  }

  if (!shipping?.address?.trim()) {
    return '배송 주소는 필수입니다.';
  }

  return null;
};

const prepareOrderFromCart = async (req, res, next) => {
  try {
    const { shipping, paymentMethod, memo } = req.body;
    const shippingError = validateShipping(shipping);

    if (shippingError) {
      return res.status(400).json({ success: false, message: shippingError });
    }

    if (!paymentMethod || !PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: `결제 수단은 ${PAYMENT_METHODS.join(', ')} 중 하나여야 합니다.`,
      });
    }

    const cart = await getOrCreateCart(req.user._id);

    if (!cart.items.length) {
      return res.status(400).json({ success: false, message: '장바구니가 비어 있습니다.' });
    }

    const orderItems = await buildOrderItems(cart.items);
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = 0;
    const totalAmount = subtotal + shippingFee;
    const orderName = buildOrderName(orderItems);
    const paymentId = generatePaymentId();

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shipping: {
        recipientName: shipping.recipientName.trim(),
        phone: shipping.phone.trim(),
        address: shipping.address.trim(),
        zipCode: shipping.zipCode?.trim() || undefined,
      },
      payment: {
        paymentId,
        method: paymentMethod,
        status: 'pending',
      },
      orderStatus: 'pending',
      subtotal,
      shippingFee,
      totalAmount,
      memo: memo?.trim() || undefined,
      orderName,
    });

    const populatedOrder = await populateOrder(Order.findById(order._id));

    res.status(201).json({ success: true, data: populatedOrder });
  } catch (error) {
    next(error);
  }
};

const completeOrderPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.body;
    const { orderId } = req.params;

    if (!paymentId?.trim()) {
      return res.status(400).json({ success: false, message: '결제 ID는 필수입니다.' });
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id });

    if (!order) {
      return res.status(404).json({ success: false, message: '주문을 찾을 수 없습니다.' });
    }

    if (order.payment.status === 'paid') {
      const populatedOrder = await populateOrder(Order.findById(order._id));
      return res.json({ success: true, data: populatedOrder });
    }

    if (order.payment.paymentId !== paymentId) {
      return res.status(400).json({ success: false, message: '결제 정보가 일치하지 않습니다.' });
    }

    const portonePayment = await getPortonePayment(paymentId);

    if (!isPaidPortoneStatus(portonePayment.status)) {
      return res.status(400).json({
        success: false,
        message: '결제가 완료되지 않았습니다.',
      });
    }

    const paidAmount = portonePayment.amount?.total;

    if (paidAmount !== order.totalAmount) {
      order.payment.status = 'failed';
      order.orderStatus = 'cancelled';
      await order.save();

      return res.status(400).json({
        success: false,
        message: '결제 금액이 주문 금액과 일치하지 않습니다.',
      });
    }

    order.payment.status = 'paid';
    order.orderStatus = 'paid';
    await order.save();

    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();

    const populatedOrder = await populateOrder(Order.findById(order._id));

    res.json({ success: true, data: populatedOrder });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await populateOrder(
      Order.find({ user: req.user._id }).sort({ createdAt: -1 })
    );

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

const getMyOrderById = async (req, res, next) => {
  try {
    const order = await populateOrder(
      Order.findOne({ _id: req.params.orderId, user: req.user._id })
    );

    if (!order) {
      return res.status(404).json({ success: false, message: '주문을 찾을 수 없습니다.' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const getAllOrdersForAdmin = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.orderStatus = req.query.status;
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Number.parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      populateOrder(
        Order.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate({ path: 'user', select: 'email name user_type' })
      ),
      Order.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatusForAdmin = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: '변경할 주문 상태는 필수입니다.' });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: '주문을 찾을 수 없습니다.' });
    }

    order.orderStatus = status;
    await order.save();

    const populatedOrder = await populateOrder(
      Order.findById(order._id).populate({ path: 'user', select: 'email name user_type' })
    );

    res.json({ success: true, data: populatedOrder });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  prepareOrderFromCart,
  completeOrderPayment,
  getMyOrders,
  getMyOrderById,
  getAllOrdersForAdmin,
  updateOrderStatusForAdmin,
};
