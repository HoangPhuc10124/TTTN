import { BasePaymentProvider } from './baseProvider';
import { PaymentMethodCode, PaymentMethodInfo, PaymentInitRequest, PaymentInitResponse, PaymentVerifyRequest, PaymentVerifyResponse } from '../types';

export class CODProvider extends BasePaymentProvider {
  code: PaymentMethodCode = 'COD';

  getInfo(): PaymentMethodInfo {
    return {
      code: this.code,
      name: 'Thanh Toán Khi Nhận Hàng (COD)',
      description: 'Nhận giày, kiểm tra sản phẩm & thử size vừa chân rồi mới thanh toán tiền mặt cho shipper.',
      icon: 'Truck',
      isOnline: false,
      instructions: 'Quý khách vui lòng chuẩn bị số tiền mặt tương ứng khi shipper giao giày tận nơi.',
    };
  }

  async createPayment(req: PaymentInitRequest): Promise<PaymentInitResponse> {
    const { orderId, orderNumber, amount } = req;
    return {
      success: true,
      paymentMethod: this.code,
      orderId,
      orderNumber,
      amount,
      message: 'Xác nhận phương thức COD thành công. Đơn hàng sẽ được đóng gói và giao tận nơi.',
    };
  }

  async verifyPayment(req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
    const { orderId, orderNumber } = req;
    return {
      success: true,
      isPaid: false,
      orderId,
      paymentMethod: this.code,
      message: `Đơn hàng ${orderNumber} thanh toán bằng COD khi nhận hàng.`,
    };
  }
}
