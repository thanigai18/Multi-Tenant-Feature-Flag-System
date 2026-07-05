import api from './api';

export const authService = {
  async login(email, password, organizationSlug) {
    const response = await api.post('/auth/login', {
      email,
      password,
      organizationSlug
    });
    return response.data;
  },

  async register(email, password, organizationSlug) {
    const response = await api.post('/auth/register', {
      email,
      password,
      organizationSlug
    });
    return response.data;
  },

  async superLogin(email, password) {
    const response = await api.post('/auth/super-login', {
      email,
      password
    });
    return response.data;
  }
};

export default authService;
