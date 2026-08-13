import { IPaymentProvider, PaymentMethodCode, PaymentMethodInfo, PaymentInitRequest, PaymentInitResponse, PaymentVerifyRequest, PaymentVerifyResponse } from '../types';

export abstract class BasePaymentProvider implements IPaymentProvider {
  abstract code: PaymentMethodCode;
  abstract getInfo(): PaymentMethodInfo;

  abstract createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse>;
  abstract verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse>;

  protected formatVND(amount: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }
}
