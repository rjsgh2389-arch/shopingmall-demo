const Product = require('../models/Product');
const { PRODUCT_CATEGORIES } = Product;
const { validateProductInput } = require('../utils/validation');

const getCategories = async (req, res) => {
  res.json({ success: true, data: PRODUCT_CATEGORIES });
};

const getProducts = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }

    const hasPagination =
      req.query.page !== undefined || req.query.limit !== undefined;

    if (!hasPagination) {
      const products = await Product.find(filter).sort({ createdAt: -1 });

      return res.json({
        success: true,
        data: products,
        pagination: {
          total: products.length,
        },
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Number.parseInt(req.query.limit, 10) || 2);
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      success: true,
      data: products,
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

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: '상품을 찾을 수 없습니다.' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { sku, name, price, category, image, description } = req.body;

    const errors = validateProductInput({ sku, name, price, category, image, description });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join(' ') });
    }

    const product = await Product.create({
      sku,
      name,
      price: Number(price),
      category,
      image,
      description,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { sku, name, price, category, image, description } = req.body;
    const update = {};

    if (sku !== undefined) update.sku = sku;
    if (name !== undefined) update.name = name;
    if (price !== undefined) update.price = Number(price);
    if (category !== undefined) update.category = category;
    if (image !== undefined) update.image = image;
    if (description !== undefined) update.description = description;

    const errors = validateProductInput(
      { sku, name, price, category, image, description },
      { requireAll: false }
    );

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join(' ') });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: '상품을 찾을 수 없습니다.' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: '상품을 찾을 수 없습니다.' });
    }

    res.json({ success: true, message: '상품이 삭제되었습니다.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
