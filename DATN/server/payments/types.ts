export type PaymentMethodCode = 'COD' | 'SEPAY_VIETQR' | 'PAYOS' | 'PAYPAL' | 'MOMO' | 'VNPAY';

export interface PaymentMethodInfo {
  code: PaymentMethodCode;
  name: string;
  badge?: string;
  description: string;
  icon: string; // Icon name or SVG identifier
  isOnline: boolean;
  instructions: string;
}

export interface PaymentInitRequest {
  orderId: string;
  orderNumber: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  notes?: string;
  returnUrl?: string;
  cancelUrl?: string;
}

export interface PaymentInitResponse {
  success: boolean;
  paymentMethod: PaymentMethodCode;
  orderId: string;
  orderNumber: string;
  amount: number;
  qrCodeUrl?: string;
  paymentUrl?: string;
  bankDetails?: {
    bankName: string;
    bankCode: string;
    accountNo: string;
    accountHolder: string;
    amount: number;
    transferContent: string;
    qrUrl: string;
  };
  momoData?: {
    qrCodeUrl: string;
    deeplink: string;
    payUrl: string;
  };
  paypalData?: {
    orderId: string;
    amountUSD: string;
    approvalUrl: string;
  };
  message: string;
}

export interface PaymentVerifyRequest {
  orderId: string;
  orderNumber: string;
  transactionRef?: string;
  amount?: number;
}

export interface PaymentVerifyResponse {
  success: boolean;
  isPaid: boolean;
  orderId: string;
  paymentMethod: PaymentMethodCode;
  transactionRef?: string;
  paidAt?: string;
  message: string;
}

export interface IPaymentProvider {
  code: PaymentMethodCode;
  getInfo(): PaymentMethodInfo;
  createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse>;
  verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse>;
}
