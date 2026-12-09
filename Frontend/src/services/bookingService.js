import api from '../utils/api';

export const bookingService = {
  create:       (data)         => api.post('/bookings',              data),
  getAll:       ()             => api.get('/bookings'),
  getAllAdmin:  (params)       => api.get('/bookings/all',         { params }),
  getById:      (id)           => api.get(`/bookings/${id}`),
  updateStatus: (id, status)   => api.put(`/bookings/${id}/status`, { status }),
  submitReview: (data)         => api.post('/reviews',               data),
};