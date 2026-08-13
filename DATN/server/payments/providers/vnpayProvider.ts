import { BasePaymentProvider } from './baseProvider';
import { PaymentMethodCode, PaymentMethodInfo, PaymentInitRequest, PaymentInitResponse, PaymentVerifyRequest, PaymentVerifyResponse } from '../types';

export class VNPayProvider extends BasePaymentProvider {
  code: PaymentMethodCode = 'VNPAY';

  getInfo(): PaymentMethodInfo {
    return {
      code: this.code,
      name: 'Cổng Thanh Toán VNPay-QR',
      badge: 'Bảo Mật',
      description: 'Thanh toán qua ứng dụng ngân hàng liên kết VNPay hoặc Thẻ nội địa ATM / Visa.',
      icon: 'CreditCard',
      isOnline: true,
      instructions: 'Quét mã VNPay QR bằng hơn 40 ứng dụng ngân hàng (Vietcombank, BIDV, Agribank, VPBank,...).',
    };
  }

  async createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse> {
    const { orderId, orderNumber, amount } = req;

    const vnpayContent = `VNPAY_${orderNumber}`;
    const qrCodeUrl = `https://img.vietqr.io/image/970436-10101010101-compact.png?amount=${amount}&addInfo=${encodeURIComponent(vnpayContent)}&accountName=${encodeURIComponent('VNPAY HOANG PHUC STORE')}`;

    return {
      success: true,
      paymentMethod: this.code,
      orderId,
      orderNumber,
      amount,
      qrCodeUrl,
      paymentUrl: `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_TxnRef=${orderNumber}`,
      message: 'Khởi tạo cổng VNPay QR thành công.',
    };
  }

  async verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
    const { orderId, orderNumber } = req;
    return {
      success: true,
      isPaid: true,
      orderId,
      paymentMethod: this.code,
      transactionRef: `VNP-${Date.now()}`,
      paidAt: new Date().toISOString(),
      message: `Cổng VNPay xác nhận đơn hàng ${orderNumber} đã thanh toán!`,
    };
  }
}
