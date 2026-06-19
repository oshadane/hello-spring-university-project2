import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  ChatConversation,
  ChatConversationParams,
  ChatMessage,
  ChatRequest,
  ChatResponse,
} from '@/types/chatbot';

type ConversationListData = ChatConversation[] | PaginatedResponse<ChatConversation>;
export type ChatConversationPage = PaginatedResponse<ChatConversation>;

function isPaginatedConversations(
  data: ConversationListData
): data is PaginatedResponse<ChatConversation> {
  return !Array.isArray(data) && Array.isArray(data.content);
}

function normalizeConversationPage(
  data: ConversationListData,
  page: number,
  size: number
): ChatConversationPage {
  if (isPaginatedConversations(data)) {
    return data;
  }

  return {
    content: data,
    pageable: {
      pageNumber: page,
      pageSize: size,
      sort: { empty: true, sorted: false, unsorted: true },
      offset: page * size,
      paged: true,
      unpaged: false,
    },
    last: true,
    totalPages: data.length > 0 ? 1 : 0,
    totalElements: data.length,
    size,
    number: page,
    sort: { empty: true, sorted: false, unsorted: true },
    first: true,
    numberOfElements: data.length,
    empty: data.length === 0,
  };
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

  async getAdminConversations(
    params: ChatConversationParams = {}
  ): Promise<ApiResponse<ChatConversationPage>> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
      sort: params.sort ?? 'updatedAt,desc',
    });

    if (params.status) {
      query.set('status', params.status);
    }

    const response = await apiGet<ApiResponse<ConversationListData>>(
      `${API_ROUTES.ADMIN_CHATBOT_CONVERSATIONS}?${query.toString()}`
    );

    return {
      ...response,
      data: normalizeConversationPage(response.data ?? [], page, size),
    };
  },

  async getAdminConversationMessages(
    conversationId: string
  ): Promise<ApiResponse<ChatMessage[]>> {
    return apiGet<ApiResponse<ChatMessage[]>>(
      `${API_ROUTES.ADMIN_CHATBOT_CONVERSATIONS}/${conversationId}/messages`
    );
  },

  async closeAdminConversation(
    conversationId: string
  ): Promise<ApiResponse<ChatConversation>> {
    return apiPost<undefined, ApiResponse<ChatConversation>>(
      `${API_ROUTES.ADMIN_CHATBOT_CONVERSATIONS}/${conversationId}/close`
    );
  },
};
