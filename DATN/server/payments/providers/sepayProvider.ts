import { BasePaymentProvider } from './baseProvider';
import { PaymentMethodCode, PaymentMethodInfo, PaymentInitRequest, PaymentInitResponse, PaymentVerifyRequest, PaymentVerifyResponse } from '../types';

export class SePayVietQRProvider extends BasePaymentProvider {
  code: PaymentMethodCode = 'SEPAY_VIETQR';

  // Bank Account Configuration for SePay / VietQR
  private bankConfig = {
    bankName: 'MB BANK (Ngân Hàng Quân Đội)',
    bankCode: 'MB',
    accountNo: '999988886666',
    accountHolder: 'HOANG PHUC STORE',
  };

  getInfo(): PaymentMethodInfo {
    return {
      code: this.code,
      name: 'Chuyển Khoản QR Bank (SePay / VietQR)',
      badge: 'Khuyên Dùng',
      description: 'Quét mã QR qua ứng dụng MB Bank, Vietcombank, Techcombank,... Tự động xác nhận trong 5 giây.',
      icon: 'QrCode',
      isOnline: true,
      instructions: 'Sử dụng App Ngân Hàng quét mã QR bên dưới. Nội dung chuyển khoản phải đúng Mã Đơn Hàng.',
    };
  }

  async createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse> {
    const { orderId, orderNumber, amount } = req;

    // Generate standard VietQR URL via vietqr.io API format
    // Format: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-<TEMPLATE>.png?amount=<AMOUNT>&addInfo=<CONTENT>&accountName=<NAME>
    const encodedContent = encodeURIComponent(orderNumber);
    const encodedHolder = encodeURIComponent(this.bankConfig.accountHolder);
    const qrCodeUrl = `https://img.vietqr.io/image/${this.bankConfig.bankCode}-${this.bankConfig.accountNo}-compact2.png?amount=${amount}&addInfo=${encodedContent}&accountName=${encodedHolder}`;

    return {
      success: true,
      paymentMethod: this.code,
      orderId,
      orderNumber,
      amount,
      qrCodeUrl,
      bankDetails: {
        bankName: this.bankConfig.bankName,
        bankCode: this.bankConfig.bankCode,
        accountNo: this.bankConfig.accountNo,
        accountHolder: this.bankConfig.accountHolder,
        amount,
        transferContent: orderNumber,
        qrUrl: qrCodeUrl,
      },
      message: 'Khởi tạo mã VietQR SePay thành công. Vui lòng quét mã để hoàn tất thanh toán.',
    };
  }

  async verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
    const { orderId, orderNumber } = req;
    
    // In production, SePay webhook or SePay API checks the bank statement for orderNumber.
    // For demo/interactive flow, we verify successfully when triggered.
    return {
      success: true,
      isPaid: true,
      orderId,
      paymentMethod: this.code,
      transactionRef: `SP-${Date.now()}`,
      paidAt: new Date().toISOString(),
      message: `Xác thực giao dịch chuyển khoản cho đơn hàng ${orderNumber} thành công!`,
    };
  }
}
