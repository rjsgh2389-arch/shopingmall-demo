const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((error) => error.message)
      .join(', ');

    return res.status(400).json({ success: false, message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];

    if (field === 'sku') {
      return res.status(409).json({ success: false, message: '이미 사용 중인 SKU입니다.' });
    }

    if (field === 'email') {
      return res.status(409).json({ success: false, message: '이미 사용 중인 이메일입니다.' });
    }

    if (field === 'orderNumber') {
      return res.status(409).json({ success: false, message: '주문번호 생성에 실패했습니다. 다시 시도해 주세요.' });
    }

    if (field === 'payment.paymentId' || field === 'paymentId') {
      return res.status(409).json({ success: false, message: '결제 ID 생성에 실패했습니다. 다시 시도해 주세요.' });
    }

    return res.status(409).json({ success: false, message: '이미 존재하는 값입니다.' });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
