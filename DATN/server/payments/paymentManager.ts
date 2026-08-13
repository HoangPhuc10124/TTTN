import {
  IPaymentProvider,
  PaymentMethodCode,
  PaymentMethodInfo,
  PaymentInitRequest,
  PaymentInitResponse,
  PaymentVerifyRequest,
  PaymentVerifyResponse,
} from './types';
import { CODProvider } from './providers/codProvider';
import { SePayVietQRProvider } from './providers/sepayProvider';
import { PayOSProvider } from './providers/payosProvider';
import { PayPalProvider } from './providers/paypalProvider';
import { MoMoProvider } from './providers/momoProvider';
import { VNPayProvider } from './providers/vnpayProvider';

export class PaymentManager {
  private static instance: PaymentManager;
  private providers: Map<PaymentMethodCode, IPaymentProvider> = new Map();

  private constructor() {
    this.registerProvider(new CODProvider());
    this.registerProvider(new SePayVietQRProvider());
    this.registerProvider(new PayOSProvider());
    this.registerProvider(new PayPalProvider());
    this.registerProvider(new MoMoProvider());
    this.registerProvider(new VNPayProvider());
  }

  public static getInstance(): PaymentManager {
    if (!PaymentManager.instance) {
      PaymentManager.instance = new PaymentManager();
    }
    return PaymentManager.instance;
  }

  public registerProvider(provider: IPaymentProvider): void {
    this.providers.set(provider.code, provider);
  }

  public getProvider(code: PaymentMethodCode): IPaymentProvider {
    const provider = this.providers.get(code);
    if (!provider) {
      // Fallback to COD or SePay if code not found
      return this.providers.get('SEPAY_VIETQR') || this.providers.get('COD')!;
    }
    return provider;
  }

  public getAvailableMethods(): PaymentMethodInfo[] {
    return Array.from(this.providers.values()).map(p => p.getInfo());
  }

  public async createPayment(code: PaymentMethodCode, req: PaymentInitRequest): Promise<PaymentInitResponse> {
    const provider = this.getProvider(code);
    return await provider.createPayment(req);
  }

  public async verifyPayment(code: PaymentMethodCode, req: PaymentVerifyRequest): Promise<PaymentVerifyResponse> {
    const provider = this.getProvider(code);
    return await provider.verifyPayment(req);
  }
}

export const paymentManager = PaymentManager.getInstance();
