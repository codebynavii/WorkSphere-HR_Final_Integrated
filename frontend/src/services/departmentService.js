import api from './api';

export const departmentService = {
  list: (params) => api.get('/departments/', { params }),
  create: (data) => api.post('/departments/', data),
  update: (id, data) => api.put(`/departments/${id}/`, data),
  remove: (id) => api.delete(`/departments/${id}/`),
};

export const designationService = {
  list: (params) => api.get('/designations/', { params }),
  create: (data) => api.post('/designations/', data),
  update: (id, data) => api.put(`/designations/${id}/`, data),
  remove: (id) => api.delete(`/designations/${id}/`),
};
