import api from './api';

export const dashboardService = {
  admin: () => api.get('/dashboard/admin/'),
  manager: () => api.get('/dashboard/manager/'),
  employee: () => api.get('/dashboard/employee/'),
};

export const reportService = {
  employees: (params) => api.get('/reports/employees/', { params }),
  attendance: (params) => api.get('/reports/attendance/', { params }),
  leaves: (params) => api.get('/reports/leaves/', { params }),
};
