import api from './api';

export const flagService = {
  async list() {
    const response = await api.get('/flags');
    return response.data;
  },

  async create(featureKey, description, isEnabled) {
    const response = await api.post('/flags', {
      featureKey,
      description,
      isEnabled
    });
    return response.data;
  },

  async update(id, data) {
    const response = await api.put(`/flags/${id}`, data);
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/flags/${id}`);
    return response.data;
  },

  async check(org, featureKey) {
    const response = await api.get('/features/check', {
      params: {
        org,
        feature_key: featureKey
      }
    });
    return response.data;
  }
};

export default flagService;
