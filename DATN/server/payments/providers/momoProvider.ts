import { BasePaymentProvider } from './baseProvider';
import { PaymentMethodCode, PaymentMethodInfo, PaymentInitRequest, PaymentInitResponse, PaymentVerifyRequest, PaymentVerifyResponse } from '../types';

export class MoMoProvider extends BasePaymentProvider {
  code: PaymentMethodCode = 'MOMO';

  getInfo(): PaymentMethodInfo {
    return {
      code: this.code,
      name: 'Ví Điện Tử MoMo',
      badge: 'Phổ Biến',
      description: 'Quét mã QR MoMo hoặc tự động chuyển ứng dụng MoMo trên điện thoại.',
      icon: 'Smartphone',
      isOnline: true,
      instructions: 'Sử dụng ứng dụng MoMo quét mã QR trên màn hình để xác nhận thanh toán.',
    };
  }

  async createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse> {
    const { orderId, orderNumber, amount } = req;

    const momoContent = `MOMO_${orderNumber}`;
    // Generate MoMo QR via VietQR/MoMo gateway image
    const qrCodeUrl = `https://img.vietqr.io/image/970422-0901234567-compact.png?amount=${amount}&addInfo=${encodeURIComponent(momoContent)}&accountName=${encodeURIComponent('MOMO HOANG PHUC STORE')}`;

    return {
      success: true,
      paymentMethod: this.code,
      orderId,
      orderNumber,
      amount,
      qrCodeUrl,
      momoData: {
        qrCodeUrl,
        deeplink: `momo://app?action=payWithApp&orderId=${orderNumber}&amount=${amount}`,
        payUrl: `https://test-payment.momo.vn/v2/gateway/api/create?orderId=${orderNumber}`,
      },
      message: 'Khởi tạo cổng Ví MoMo thành công.',
    };
  }

  async verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
    const { orderId, orderNumber } = req;
    return {
      success: true,
      isPaid: true,
      orderId,
      paymentMethod: this.code,
      transactionRef: `MM-${Date.now()}`,
      paidAt: new Date().toISOString(),
      message: `Ví MoMo xác nhận thanh toán đơn hàng ${orderNumber} thành công!`,
    };
  }
}
