import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  ChatConversation,
  ChatMessage,
  ChatRequest,
  ChatResponse,
} from '@/types/chatbot';

type ConversationListData = ChatConversation[] | PaginatedResponse<ChatConversation>;

function isPaginatedConversations(
  data: ConversationListData
): data is PaginatedResponse<ChatConversation> {
  return !Array.isArray(data) && Array.isArray(data.content);
}

export const chatbotService = {
  async sendMessage(payload: ChatRequest): Promise<ApiResponse<ChatResponse>> {
    return apiPost<ChatRequest, ApiResponse<ChatResponse>>(
      API_ROUTES.CHATBOT_MESSAGES,
      payload
    );
  },

  async getMyConversations(
    page = 0,
    size = 20
  ): Promise<ApiResponse<ChatConversation[]>> {
    const response = await apiGet<ApiResponse<ConversationListData>>(
      `${API_ROUTES.CHATBOT_CONVERSATIONS_MY}?page=${page}&size=${size}&sort=updatedAt,desc`
    );

    const conversations = response.data
      ? isPaginatedConversations(response.data)
        ? response.data.content
        : response.data
      : [];

    return {
      ...response,
      data: conversations,
    };
  },

  async getConversationMessages(
    conversationId: string
  ): Promise<ApiResponse<ChatMessage[]>> {
    return apiGet<ApiResponse<ChatMessage[]>>(
      `${API_ROUTES.CHATBOT_CONVERSATIONS}/${conversationId}/messages`
    );
  },
};
