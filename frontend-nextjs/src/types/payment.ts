export enum PaymentMethod {
  CASH_ON_DELIVERY = 'CASH_ON_DELIVERY',
  BANK_TRANSFER = 'BANK_TRANSFER'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  AWAITING_BANK_TRANSFER = 'AWAITING_BANK_TRANSFER',
  BANK_TRANSFER_SUBMITTED = 'BANK_TRANSFER_SUBMITTED',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  CASH_ON_DELIVERY = 'CASH_ON_DELIVERY',
  CANCELLED = 'CANCELLED'
}

export interface CreateManualPaymentRequest {
  orderId: string;
  paymentMethod: PaymentMethod;
}

export interface SubmitBankTransferRequest {
  bankTransferReference: string;
  bankSlipImageUrl: string;
}

export interface PaymentResponse {
  id: string;
  orderId: string;
  customerId: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: string;
  bankTransferReference?: string;
  bankSlipImageUrl?: string;
  adminNote?: string;
  rejectionReason?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
}
