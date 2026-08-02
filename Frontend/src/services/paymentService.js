import api from '../utils/api';
import { RAZORPAY_KEY } from '../utils/constants';

import customSwal from '../utils/swal';

export const paymentService = {
  createOrder: (bookingId) => api.post('/payments/create-order', { bookingId }),
  verify:      (data)      => api.post('/payments/verify',       data),

  // Opens Razorpay checkout modal
  openCheckout: async (bookingId, user, onSuccess) => {
    const { data } = await paymentService.createOrder(bookingId);
    
    // Check if it's a mock order (Demo mode)
    if (data.orderId && data.orderId.startsWith('order_mock_')) {
      const result = await customSwal.fire({
        title: 'Razorpay Demo Mode',
        text: 'Click Confirm to simulate a successful payment.',
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Confirm Payment'
      });

      if (result.isConfirmed) {
        await paymentService.verify({
          bookingId,
          razorpay_order_id: data.orderId,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_signature'
        });
        onSuccess();
      }
      return;
    }

    const options = {
      key:      RAZORPAY_KEY,
      amount:   data.amount * 100,
      currency: 'INR',
      name:     'Sewa',
      description: 'Service booking payment',
      order_id: data.orderId,
      handler:  async (response) => {
        await paymentService.verify({ bookingId, ...response });
        onSuccess();
      },
      prefill: { name: user?.name || '', contact: user?.phone || '' },
      theme:   { color: '#c8471a' },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  },
};