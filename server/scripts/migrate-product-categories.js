require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const { PRODUCT_CATEGORIES } = Product;

const OLD_CATEGORIES = ['상의', '하의', '아우터', '신발', '가방', '액세서리'];

const guessCategory = (product) => {
  const text = `${product.name} ${product.description || ''}`.toLowerCase();

  if (/덤벨|아령|케틀벨|dumbbell|kettlebell/.test(text)) {
    return '덤벨·케틀벨';
  }

  if (/랙|rack|벤치|bench|스토리지|거치/.test(text)) {
    return '랙·벤치';
  }

  if (/바벨|역기|플레이트|barbell|plate/.test(text)) {
    return '바벨·플레이트';
  }

  if (/러닝|런닝|자전거|트레드밀|유산소|사이클|cardio/.test(text)) {
    return '유산소';
  }

  if (/요가|필라테스|매트|스트레칭|yoga|pilates/.test(text)) {
    return '요가·필라테스';
  }

  if (/머신|멀티짐|홈짐|machine|smith/.test(text)) {
    return '홈짐·머신';
  }

  if (/벨트|글러브|보호대|스트랩|액세서리|glove|belt/.test(text)) {
    return '보호대·액세서리';
  }

  return '랙·벤치';
};

const migrate = async () => {
  const uri = process.env.MONGO_DB_URL || 'mongodb://localhost:27017/shopping-mall-demo';

  await mongoose.connect(uri);

  const products = await Product.find();
  let updated = 0;

  for (const product of products) {
    const needsUpdate =
      OLD_CATEGORIES.includes(product.category) || !PRODUCT_CATEGORIES.includes(product.category);

    if (!needsUpdate) {
      continue;
    }

    product.category = guessCategory(product);
    await product.save();
    updated += 1;
    console.log(`Updated: ${product.name} -> ${product.category}`);
  }

  console.log(`Done. ${updated} product(s) updated.`);
  await mongoose.disconnect();
};

migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
