export type ChatMessageSender = 'USER' | 'ASSISTANT' | 'SYSTEM';

export type ChatConversationStatus = 'ACTIVE' | 'CLOSED';
export type ChatConversationStatusFilter = ChatConversationStatus | 'ALL';

export interface ChatRequest {
  conversationId?: string;
  guestSessionId?: string;
  message: string;
}

export interface ChatResponse {
  conversationId: string;
  userMessageId: string;
  assistantMessageId: string;
  reply: string;
  createdAt: string;
}

export interface ChatConversation {
  id: string;
  customerId?: string | null;
  guestSessionId?: string | null;
  status: ChatConversationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: ChatMessageSender;
  message: string;
  createdAt: string;
}

export interface ChatConversationParams {
  status?: ChatConversationStatus;
  page?: number;
  size?: number;
  sort?: string;
}
