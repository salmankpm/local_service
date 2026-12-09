import api from '../utils/api';

export const workerService = {
  search:          (params)  => api.get('/workers', { params }),
  getAllAdmin:     (params)  => api.get('/workers/admin/all', { params }),
  getById:         (id)      => api.get(`/workers/${id}`),
  register:        (data)    => api.post('/workers/register', data),
  setAvailability: (flag)    => api.put('/workers/availability', { isAvailable: flag }),
  getReviews:      (id)      => api.get(`/reviews/${id}`),
  approve:         (id)      => api.put(`/workers/${id}/approve`),
  suspend:         (id, isSuspended) => api.put(`/workers/${id}/suspend`, typeof isSuspended === 'boolean' ? { isSuspended } : {}),
  adminCreate:     (data)    => api.post('/workers/admin-create', data),
};