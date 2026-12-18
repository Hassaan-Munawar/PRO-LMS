import { apiClient } from "../lib/apiClient";

export const messageService = {
  async listContacts(search = "") {
    const response = await apiClient.get("/messages/contacts", {
      params: search ? { search } : {}
    });
    return response.data.data.contacts;
  },

  async createConversation(payload) {
    const response = await apiClient.post("/messages/conversations", payload);
    return response.data.data.conversation;
  },

  async listConversations(params = {}) {
    const response = await apiClient.get("/messages/conversations", { params });
    return { conversations: response.data.data.conversations, meta: response.data.meta };
  },

  async listMessages(conversationId, params = {}) {
    const response = await apiClient.get(`/messages/conversations/${conversationId}`, { params });
    return { messages: response.data.data.messages, meta: response.data.meta };
  },

  async sendMessage({ conversationId, body }) {
    const response = await apiClient.post(`/messages/conversations/${conversationId}`, { body });
    return response.data.data.message;
  }
};
