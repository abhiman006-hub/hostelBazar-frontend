import api from './api';

export const productService = {
  async getProducts(params = {}) {
    const { data } = await api.get('/products', { params });
    return data.data;
  },

  async getProductById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data.data;
  },

  async getMyListings(params = {}) {
    const { data } = await api.get('/products/my-listings', { params });
    return data.data;
  },

  async createProduct(formData, onUploadProgress) {
    const { data } = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data;
  },

  async updateProduct(id, formData, onUploadProgress) {
    const { data } = await api.patch(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data;
  },

  async updateQuantity(id, availableQuantity) {
    const { data } = await api.patch(`/products/${id}/quantity`, {
      availableQuantity,
    });
    return data;
  },

  async updateStatus(id, status) {
    const { data } = await api.patch(`/products/${id}/status`, { status });
    return data;
  },
};
