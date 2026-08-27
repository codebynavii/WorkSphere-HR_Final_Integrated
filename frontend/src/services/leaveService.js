import api from './api';

export const leaveService = {
  list: (params) => api.get('/leaves/', { params }),
  create: (data) => api.post('/leaves/', data),
  update: (id, data) => api.patch(`/leaves/${id}/`, data),
  cancel: (id) => api.post(`/leaves/${id}/cancel/`),
  approve: (id) => api.post(`/leaves/${id}/approve/`),
  reject: (id) => api.post(`/leaves/${id}/reject/`),
  balance: () => api.get('/leaves/balance/'),
};

export const leaveTypeService = {
  list: (params) => api.get('/leave-types/', { params }),
  create: (data) => api.post('/leave-types/', data),
  update: (id, data) => api.put(`/leave-types/${id}/`, data),
  remove: (id) => api.delete(`/leave-types/${id}/`),
};
