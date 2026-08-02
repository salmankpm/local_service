import api from '../utils/api';

export const authService = {
  register:   (data)         => api.post('/auth/register',   data),
  login:      (data)         => api.post('/auth/login',      data),
  sendOTP:    (phone)        => api.post('/auth/send-otp',   { phone }),
  verifyOTP:  (phone, otp, name) => api.post('/auth/verify-otp', { phone, otp, name }),
};