import api from './api';

export const attendanceService = {
  list: (params) => api.get('/attendance/', { params }),
  my: (params) => api.get('/attendance/my/', { params }),
  checkIn: () => api.post('/attendance/check-in/'),
  checkOut: () => api.post('/attendance/check-out/'),
  create: (data) => api.post('/attendance/', data),
  update: (id, data) => api.put(`/attendance/${id}/`, data),
};
