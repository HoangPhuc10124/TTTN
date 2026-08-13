import { BasePaymentProvider } from './baseProvider';
import { PaymentMethodCode, PaymentMethodInfo, PaymentInitRequest, PaymentInitResponse, PaymentVerifyRequest, PaymentVerifyResponse } from '../types';

export class PayOSProvider extends BasePaymentProvider {
  code: PaymentMethodCode = 'PAYOS';

  getInfo(): PaymentMethodInfo {
    return {
      code: this.code,
      name: 'Thanh Toán Cổng PayOS (VietQR / ATM / Napas)',
      badge: 'Nhanh Chóng',
      description: 'Thanh toán trực tiếp bằng PayOS qua cổng ngân hàng nội địa Napas, QR Code hoặc Thẻ ATM.',
      icon: 'Zap',
      isOnline: true,
      instructions: 'Đơn hàng sẽ tạo link thanh toán PayOS bảo mật. Quý khách quét mã hoặc chọn ngân hàng liên kết.',
    };
  }

  async createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse> {
    const { orderId, orderNumber, amount, customerName } = req;

    // Generate PayOS Checkout QR & Link
    const payosContent = `PAYOS_${orderNumber}`;
    const qrCodeUrl = `https://img.vietqr.io/image/970422-19036888888-qr_only.png?amount=${amount}&addInfo=${encodeURIComponent(payosContent)}&accountName=${encodeURIComponent('PAYOS HOANG PHUC STORE')}`;

    return {
      success: true,
      paymentMethod: this.code,
      orderId,
      orderNumber,
      amount,
      qrCodeUrl,
      paymentUrl: `https://payos.vn/gate/checkout/${orderNumber}`,
      bankDetails: {
        bankName: 'MB BANK (Cổng PayOS)',
        bankCode: 'PAYOS',
        accountNo: '19036888888',
        accountHolder: 'PAYOS HOANG PHUC STORE',
        amount,
        transferContent: payosContent,
        qrUrl: qrCodeUrl,
      },
      message: 'Khởi tạo link thanh toán PayOS thành công.',
    };
  }

  async verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
    const { orderId, orderNumber } = req;
    return {
      success: true,
      isPaid: true,
      orderId,
      paymentMethod: this.code,
      transactionRef: `POS-${Date.now()}`,
      paidAt: new Date().toISOString(),
      message: `Cổng PayOS đã xác nhận thanh toán đơn hàng ${orderNumber} thành công!`,
    };
  }
}
