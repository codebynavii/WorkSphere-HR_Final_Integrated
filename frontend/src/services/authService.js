import api from './api';

export const authService = {
  login: (email, password) => api.post('/auth/login/', { email, password }),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  me: () => api.get('/auth/me/'),
  changePassword: (current_password, new_password) => api.post('/auth/change-password/', { current_password, new_password }),
  requestPasswordReset: (email) => api.post('/auth/password-reset/', { email }),
  confirmPasswordReset: (uid, token, new_password) =>
    api.post('/auth/password-reset/confirm/', { uid, token, new_password }),
};
