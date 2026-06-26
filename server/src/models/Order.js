const mongoose = require('mongoose');
const crypto = require('crypto');

const PAYMENT_METHODS = ['card', 'bank_transfer', 'simple_pay'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'cancelled'];
const ORDER_STATUSES = ['pending', 'paid', 'preparing', 'shipping', 'delivered', 'cancelled'];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, '상품 정보는 필수입니다.'],
    },
    sku: {
      type: String,
      required: [true, 'SKU는 필수입니다.'],
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, '상품명은 필수입니다.'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, '상품 이미지는 필수입니다.'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, '상품 가격은 필수입니다.'],
      min: [0, '상품 가격은 0 이상이어야 합니다.'],
    },
    quantity: {
      type: Number,
      required: [true, '수량은 필수입니다.'],
      min: [1, '수량은 1 이상이어야 합니다.'],
    },
  },
  {
    _id: true,
  }
);

const shippingSchema = new mongoose.Schema(
  {
    recipientName: {
      type: String,
      required: [true, '수령인 이름은 필수입니다.'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, '연락처는 필수입니다.'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, '배송 주소는 필수입니다.'],
      trim: true,
    },
    zipCode: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

const paymentSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    method: {
      type: String,
      required: [true, '결제 수단은 필수입니다.'],
      enum: {
        values: PAYMENT_METHODS,
        message: `결제 수단은 ${PAYMENT_METHODS.join(', ')} 중 하나여야 합니다.`,
      },
    },
    status: {
      type: String,
      required: [true, '결제 상태는 필수입니다.'],
      enum: {
        values: PAYMENT_STATUSES,
        message: `결제 상태는 ${PAYMENT_STATUSES.join(', ')} 중 하나여야 합니다.`,
      },
      default: 'pending',
    },
  },
  {
    _id: false,
  }
);

const generateOrderNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();

  return `ORD-${date}-${suffix}`;
};

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, '주문번호는 필수입니다.'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '사용자 정보는 필수입니다.'],
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: '주문 상품은 1개 이상이어야 합니다.',
      },
    },
    shipping: {
      type: shippingSchema,
      required: [true, '배송 정보는 필수입니다.'],
    },
    payment: {
      type: paymentSchema,
      required: [true, '결제 정보는 필수입니다.'],
    },
    orderStatus: {
      type: String,
      required: [true, '주문 상태는 필수입니다.'],
      enum: {
        values: ORDER_STATUSES,
        message: `주문 상태는 ${ORDER_STATUSES.join(', ')} 중 하나여야 합니다.`,
      },
      default: 'pending',
    },
    subtotal: {
      type: Number,
      required: [true, '상품 금액 합계는 필수입니다.'],
      min: [0, '상품 금액 합계는 0 이상이어야 합니다.'],
    },
    shippingFee: {
      type: Number,
      required: [true, '배송비는 필수입니다.'],
      min: [0, '배송비는 0 이상이어야 합니다.'],
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: [true, '최종 결제 금액은 필수입니다.'],
      min: [0, '최종 결제 금액은 0 이상이어야 합니다.'],
    },
    memo: {
      type: String,
      trim: true,
    },
    orderName: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.pre('validate', function setOrderNumber(next) {
  if (!this.orderNumber) {
    this.orderNumber = generateOrderNumber();
  }

  next();
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
module.exports.PAYMENT_STATUSES = PAYMENT_STATUSES;
module.exports.ORDER_STATUSES = ORDER_STATUSES;
