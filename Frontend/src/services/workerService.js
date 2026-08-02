import api from '../utils/api';

export const workerService = {
  search:          (params)  => api.get('/workers', { params }),
  getById:         (id)      => api.get(`/workers/${id}`),
  register:        (data)    => api.post('/workers/register', data),
  setAvailability: (flag)    => api.put('/workers/availability', { isAvailable: flag }),
  getReviews:      (id)      => api.get(`/reviews/${id}`),
  approve:         (id)      => api.put(`/workers/${id}/approve`),
  suspend:         (id)      => api.put(`/workers/${id}/suspend`),
  adminCreate:     (data)    => api.post('/workers/admin-create', data),
};