import { apiRequest } from "./queryClient";
import type { AIRequest, AIResponse } from "@shared/schema";

export const api = {
  sendMessage: async (request: AIRequest): Promise<AIResponse> => {
    const response = await apiRequest("POST", "/api/ai/chat", request);
    return response.json();
  },

  getConversationMessages: async (conversationId: string) => {
    const response = await apiRequest("GET", `/api/conversations/${conversationId}/messages`);
    return response.json();
  },

  getConversation: async (conversationId: string) => {
    const response = await apiRequest("GET", `/api/conversations/${conversationId}`);
    return response.json();
  },
};
