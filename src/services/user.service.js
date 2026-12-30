import api from './api';

export const userService = {
  async getProfile() {
    const { data } = await api.get('/users/profile');
    return data.data;
  },

  async updateProfile(formData, onUploadProgress) {
    const { data } = await api.patch('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data.data;
  },
};
