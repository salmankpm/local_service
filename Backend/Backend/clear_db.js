const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const User = require('./models/User');
const Worker = require('./models/Worker');
const Booking = require('./models/Booking');
const Review = require('./models/Review');
const Payment = require('./models/Payment');

const clearDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in the environment variables');
    }

    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    const workerRes = await Worker.deleteMany({});
    console.log(`Deleted ${workerRes.deletedCount} workers`);

    const bookingRes = await Booking.deleteMany({});
    console.log(`Deleted ${bookingRes.deletedCount} bookings`);

    const reviewRes = await Review.deleteMany({});
    console.log(`Deleted ${reviewRes.deletedCount} reviews`);

    const paymentRes = await Payment.deleteMany({});
    console.log(`Deleted ${paymentRes.deletedCount} payments`);

    const userRes = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`Deleted ${userRes.deletedCount} non-admin users`);

    console.log('🎉 Database cleared successfully (Admins preserved)!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error clearing database:', err);
    process.exit(1);
  }
};

clearDatabase();
