import { BasePaymentProvider } from './baseProvider';
import { PaymentMethodCode, PaymentMethodInfo, PaymentInitRequest, PaymentInitResponse, PaymentVerifyRequest, PaymentVerifyResponse } from '../types';

export class PayPalProvider extends BasePaymentProvider {
  code: PaymentMethodCode = 'PAYPAL';

  getInfo(): PaymentMethodInfo {
    return {
      code: this.code,
      name: 'Ví PayPal / Thẻ Quốc Tế (Visa/Mastercard)',
      badge: 'Toàn Cầu',
      description: 'Thanh toán quốc tế bảo mật qua ví PayPal hoặc thẻ Visa/Mastercard/Amex.',
      icon: 'Globe',
      isOnline: true,
      instructions: 'Đơn hàng sẽ được quy đổi sang USD (1 USD = 25,400 VND) và hoàn tất qua cổng PayPal.',
    };
  }

  async createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse> {
    const { orderId, orderNumber, amount } = req;

    // Conversion rate VND -> USD
    const exchangeRate = 25400;
    const amountUSD = (amount / exchangeRate).toFixed(2);

    return {
      success: true,
      paymentMethod: this.code,
      orderId,
      orderNumber,
      amount,
      paypalData: {
        orderId: `PAYPAL-${orderNumber}`,
        amountUSD,
        approvalUrl: `https://www.paypal.com/checkoutnow?token=DEMO_${orderNumber}`,
      },
      message: 'Khởi tạo cổng thanh toán PayPal thành công.',
    };
  }

  async verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
    const { orderId, orderNumber } = req;
    return {
      success: true,
      isPaid: true,
      orderId,
      paymentMethod: this.code,
      transactionRef: `PP-${Date.now()}`,
      paidAt: new Date().toISOString(),
      message: `Cổng PayPal đã xác nhận giao dịch cho đơn hàng ${orderNumber}!`,
    };
  }
}
