
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI =
      process.env.NODE_ENV === 'production'
        ? process.env.MONGO_ATLAS_URI
        : process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error('MongoDB connection URI is not configured.');
    }

    await mongoose.connect(mongoURI);

    console.log(
      process.env.NODE_ENV === 'production'
        ? 'MongoDB Atlas connected successfully!'
        : 'Local MongoDB connected successfully!'
    );
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

