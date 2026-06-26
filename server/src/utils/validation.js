const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 20;

const validateEmail = (email) => {
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    return '올바른 이메일 형식이 아닙니다.';
  }

  return null;
};

const validatePassword = (password) => {
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 합니다.`;
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return `비밀번호는 ${MAX_PASSWORD_LENGTH}자 이하여야 합니다.`;
  }

  return null;
};

const validateUserInput = ({ email, password, requirePassword = true }) => {
  const errors = [];

  const emailError = validateEmail(email);
  if (emailError) errors.push(emailError);

  if (requirePassword) {
    const passwordError = validatePassword(password);
    if (passwordError) errors.push(passwordError);
  } else if (password) {
    const passwordError = validatePassword(password);
    if (passwordError) errors.push(passwordError);
  }

  return errors;
};

const PRODUCT_CATEGORIES = [
  '덤벨·케틀벨',
  '바벨·플레이트',
  '랙·벤치',
  '유산소',
  '요가·필라테스',
  '홈짐·머신',
  '보호대·액세서리',
];

const validateProductInput = (data, { requireAll = true } = {}) => {
  const errors = [];
  const { sku, name, price, category, image, description } = data;

  if (requireAll || sku !== undefined) {
    if (!sku || !String(sku).trim()) {
      errors.push('SKU는 필수입니다.');
    }
  }

  if (requireAll || name !== undefined) {
    if (!name || !String(name).trim()) {
      errors.push('상품 이름은 필수입니다.');
    }
  }

  if (requireAll || price !== undefined) {
    if (price === undefined || price === null || price === '') {
      errors.push('상품 가격은 필수입니다.');
    } else if (Number.isNaN(Number(price)) || Number(price) < 0) {
      errors.push('상품 가격은 0 이상의 숫자여야 합니다.');
    }
  }

  if (requireAll || category !== undefined) {
    if (!category || !String(category).trim()) {
      errors.push('카테고리는 필수입니다.');
    } else if (!PRODUCT_CATEGORIES.includes(String(category).trim())) {
      errors.push(`카테고리는 ${PRODUCT_CATEGORIES.join(', ')} 중 하나여야 합니다.`);
    }
  }

  if (requireAll || image !== undefined) {
    if (!image || !String(image).trim()) {
      errors.push('상품 이미지는 필수입니다.');
    }
  }

  if (description !== undefined && description !== null && typeof description !== 'string') {
    errors.push('상품 설명 형식이 올바르지 않습니다.');
  }

  return errors;
};

module.exports = {
  EMAIL_REGEX,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  PRODUCT_CATEGORIES,
  validateEmail,
  validatePassword,
  validateUserInput,
  validateProductInput,
};
