const mongoose = require('mongoose');
const { EMAIL_REGEX } = require('../utils/validation');

const USER_TYPES = ['customer', 'admin'];

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, '올바른 이메일 형식이 아닙니다.'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    user_type: {
      type: String,
      required: [true, 'User type is required'],
      enum: {
        values: USER_TYPES,
        message: 'User type must be customer or admin',
      },
    },
    address: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    return ret;
  },
});

const User = mongoose.model('User', userSchema);

module.exports = User;
module.exports.USER_TYPES = USER_TYPES;
