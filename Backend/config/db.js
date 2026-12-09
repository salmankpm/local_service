const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️ MongoDB Atlas connection failed (${error.message}). Trying local fallback...`);
    try {
      const localConn = await mongoose.connect('mongodb://127.0.0.1:27017/sewa', {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`✅ Local MongoDB connected: ${localConn.connection.host}`);
    } catch (localError) {
      console.error(`❌ Local MongoDB error: ${localError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;