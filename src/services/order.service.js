import api from './api';

export const orderService = {
  async createReservation(productId, quantity) {
    const { data } = await api.post('/orders', { productId, quantity });
    return data;
  },

  async getMyPurchases(params = {}) {
    const { data } = await api.get('/orders/my-purchases', { params });
    return data.data;
  },

  async getMySales(params = {}) {
    const { data } = await api.get('/orders/my-sales', { params });
    return data.data;
  },

  async completeOrder(orderId) {
    const { data } = await api.patch(`/orders/${orderId}/complete`);
    return data;
  },

  async cancelOrder(orderId) {
    const { data } = await api.patch(`/orders/${orderId}/cancel`);
    return data;
  },
};
