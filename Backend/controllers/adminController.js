const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Worker = require('../models/Worker');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

// ─────────────────────────────────────────────
//  @route  GET /api/admin/stats
//  @access Admin
// ─────────────────────────────────────────────
const getAdminStats = asyncHandler(async (req, res) => {
  // 1. Basic Counts
  const [
    totalUsers,
    totalCustomers,
    totalWorkers,
    approvedWorkers,
    pendingWorkersCount,
    totalBookings,
    completedBookings,
    pendingBookings,
    inProgressBookings,
    cancelledBookings,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Worker.countDocuments(),
    Worker.countDocuments({ isApproved: true, isSuspended: false }),
    Worker.countDocuments({ isApproved: false, isSuspended: false }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'completed' }),
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'in-progress' }),
    Booking.countDocuments({ status: 'cancelled' }),
  ]);

  // 2. Financial Aggregation
  const financialAgg = await Booking.aggregate([
    { $match: { isPaid: true } },
    {
      $group: {
        _id: null,
        totalVolume: { $sum: '$amount' },
        totalCommission: { $sum: '$commission' },
        totalWorkerPay: { $sum: '$workerPay' },
      },
    },
  ]);

  const totalRevenue = financialAgg[0]?.totalCommission || 0;
  const totalVolume = financialAgg[0]?.totalVolume || 0;
  const totalWorkerPay = financialAgg[0]?.totalWorkerPay || 0;

  // 3. Bookings by Service Breakdown
  const bookingsByService = await Booking.aggregate([
    {
      $group: {
        _id: '$service',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 6 },
  ]);

  // 4. Last 7 Days Activity Trend
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [dailyUsers, dailyBookings] = await Promise.all([
    User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  // Construct continuous 7-day timeline
  const daysList = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

    const userEntry = dailyUsers.find((u) => u._id === dayStr);
    const bookingEntry = dailyBookings.find((b) => b._id === dayStr);

    daysList.push({
      date: dayStr,
      day: dayLabel,
      users: userEntry ? userEntry.count : 0,
      bookings: bookingEntry ? bookingEntry.count : 0,
    });
  }

  // 5. Recent Feeds
  const [recentBookings, recentUsers, pendingWorkers] = await Promise.all([
    Booking.find()
      .populate('user', 'name email phone avatar')
      .populate('worker', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .limit(5),
    User.find({ role: { $ne: 'admin' } })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email phone role createdAt isActive avatar'),
    Worker.find({ isApproved: false, isSuspended: false })
      .populate('user', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  res.json({
    success: true,
    stats: {
      users: {
        total: totalUsers,
        customers: totalCustomers,
        workers: totalWorkers,
      },
      workers: {
        total: totalWorkers,
        approved: approvedWorkers,
        pending: pendingWorkersCount,
      },
      bookings: {
        total: totalBookings,
        completed: completedBookings,
        pending: pendingBookings,
        inProgress: inProgressBookings,
        cancelled: cancelledBookings,
      },
      financial: {
        totalVolume,
        totalRevenue,
        totalWorkerPay,
      },
      bookingsByService,
      timeline: daysList,
      recentBookings,
      recentUsers,
      pendingWorkers,
    },
  });
});

module.exports = {
  getAdminStats,
};
