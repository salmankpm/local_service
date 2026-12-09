import api from '../utils/api';

export const adminService = {
  getStats: () => api.get('/admin/stats'),
};
