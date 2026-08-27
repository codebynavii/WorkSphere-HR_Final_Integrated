import api from './api';

export const employeeService = {
  list: (params) => api.get('/employees/', { params }),
  get: (id) => api.get(`/employees/${id}/`),
  create: (data) => api.post('/employees/', data),
  update: (id, data) => api.put(`/employees/${id}/`, data),
  deactivate: (id) => api.delete(`/employees/${id}/`),
  activate: (id) => api.post(`/employees/${id}/activate/`),
  me: () => api.get('/employees/me/'),
};
