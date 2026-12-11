const mongoose = require('mongoose');

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (global.__mongooseConnPromise) {
    return global.__mongooseConnPromise;
  }

  global.__mongooseConnPromise = (async () => {
    try {
      if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not configured');
      }
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`✅ MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      if (process.env.VERCEL) {
        global.__mongooseConnPromise = null;
        console.error(`❌ MongoDB connection failed on Vercel: ${error.message}`);
        throw error;
      }

      console.warn(`⚠️ MongoDB Atlas connection failed (${error.message}). Trying local fallback...`);
      try {
        const localConn = await mongoose.connect('mongodb://127.0.0.1:27017/sewa', {
          serverSelectionTimeoutMS: 5000,
        });
        console.log(`✅ Local MongoDB connected: ${localConn.connection.host}`);
        return localConn;
      } catch (localError) {
        global.__mongooseConnPromise = null;
        console.error(`❌ Local MongoDB error: ${localError.message}`);
        process.exit(1);
      }
    }
  })();

  return global.__mongooseConnPromise;
};

module.exports = connectDB;
