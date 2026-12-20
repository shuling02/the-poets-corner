
require('dotenv').config();
const mongoose = require('mongoose');

async function testAtlasConnection() {
  try {
    await mongoose.connect(process.env.MONGO_ATLAS_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log('Successfully connected to MongoDB Atlas!');

    await mongoose.disconnect();
    console.log('Connection closed successfully.');
  } catch (error) {
    console.error('Atlas connection failed:', error.message);
    process.exitCode = 1;
  }
}

testAtlasConnection();

