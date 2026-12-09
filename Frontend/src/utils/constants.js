export const SERVICE_CATEGORIES = [
  { id: 'electrical', emoji: '⚡', label: 'Electrician', avg: 350 },
  { id: 'plumbing', emoji: '🔧', label: 'Plumbing', avg: 280 },
  { id: 'cleaning', emoji: '🧹', label: 'Cleaning', avg: 400 },
  { id: 'tutoring', emoji: '📚', label: 'Tutoring', avg: 500 },
  { id: 'beauty', emoji: '💆', label: 'Beauty', avg: 600 },
  { id: 'carpentry', emoji: '🪚', label: 'Carpentry', avg: 450 },
  { id: 'painting', emoji: '🎨', label: 'Painting', avg: 800 },
  { id: 'gardening', emoji: '🌱', label: 'Gardening', avg: 300 }
];

export const BOOKING_STATUS = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  accepted: { label: 'Accepted', color: 'bg-blue-100 text-blue-800' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800' },
  'in-progress': { label: 'In Progress', color: 'bg-purple-100 text-purple-800' },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' }
};

export const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_dummy_key_123';