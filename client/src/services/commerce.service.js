import { apiClient } from "../lib/apiClient";

export const commerceService = {
  async getCart() {
    const response = await apiClient.get("/cart");
    return response.data.data.cart;
  },

  async addToCart(courseId) {
    const response = await apiClient.post("/cart/items", { courseId });
    return response.data.data.cart;
  },

  async removeFromCart(courseId) {
    const response = await apiClient.delete(`/cart/items/${courseId}`);
    return response.data.data.cart;
  },

  async clearCart() {
    const response = await apiClient.delete("/cart");
    return response.data.data.cart;
  },

  async applyCoupon(code) {
    const response = await apiClient.post("/coupons/apply", { code });
    return response.data.data;
  },

  async removeCoupon() {
    const response = await apiClient.delete("/coupons/remove");
    return response.data.data;
  },

  async addToWishlist(courseId) {
    const response = await apiClient.post("/wishlist", { courseId });
    return response.data.data.item;
  },

  async listWishlist(params = {}) {
    const response = await apiClient.get("/wishlist", { params });
    return {
      items: response.data.data.items,
      meta: response.data.meta
    };
  },

  async removeFromWishlist(courseId) {
    const response = await apiClient.delete(`/wishlist/${courseId}`);
    return response.data;
  },

  async checkout() {
    const response = await apiClient.post("/checkout");
    return response.data.data;
  },

  async payOrder(orderId, paymentData = {}) {
    const response = await apiClient.post(`/checkout/orders/${orderId}/pay`, paymentData);
    return response.data.data;
  },

  async listOrders(params = {}) {
    const response = await apiClient.get("/checkout/orders", { params });
    return { orders: response.data.data.orders, meta: response.data.meta };
  },

  async enroll(courseId) {
    const response = await apiClient.post("/enrollments", { courseId });
    return response.data.data.enrollment;
  }
};
