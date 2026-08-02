import api from '../utils/api';

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  toggleActive: (id) => api.put(`/users/${id}/toggle-active`),
};
