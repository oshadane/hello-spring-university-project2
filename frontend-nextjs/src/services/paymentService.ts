import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { PaymentResponse, CreateManualPaymentRequest, SubmitBankTransferRequest } from '@/types/payment';
import { ApiResponse, PaginatedResponse } from '@/types/api';

export const paymentService = {
  createManualPayment: async (data: CreateManualPaymentRequest) => {
    return apiPost<CreateManualPaymentRequest, ApiResponse<PaymentResponse>>(API_ROUTES.PAYMENTS.MANUAL, data);
  },

  submitBankTransfer: async (paymentId: string, data: SubmitBankTransferRequest) => {
    return apiPost<SubmitBankTransferRequest, ApiResponse<PaymentResponse>>(`${API_ROUTES.PAYMENTS.BASE}/${paymentId}/bank-transfer`, data);
  },

  getMyPayments: async (params?: Record<string, string | number>) => {
    const urlParams = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
    return apiGet<ApiResponse<PaginatedResponse<PaymentResponse> | PaymentResponse[]>>(`${API_ROUTES.PAYMENTS.MY}${urlParams}`);
  },

  getMyPayment: async (paymentId: string) => {
    return apiGet<ApiResponse<PaymentResponse>>(`${API_ROUTES.PAYMENTS.BASE}/${paymentId}`);
  }
};
