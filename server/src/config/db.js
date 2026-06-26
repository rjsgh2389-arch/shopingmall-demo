const mongoose = require('mongoose');

const LOCAL_MONGODB_URI = 'mongodb://localhost:27017/shopping-mall-demo';

const connectDB = async () => {
  const uri = process.env.MONGO_DB_URL || LOCAL_MONGODB_URI;

  await mongoose.connect(uri);
  console.log('MongoDB connected');
};

module.exports = connectDB;
