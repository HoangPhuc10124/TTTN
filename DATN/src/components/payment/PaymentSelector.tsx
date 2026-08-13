import React, { useEffect, useState } from 'react';
import { CreditCard, QrCode, Zap, Globe, Smartphone, Truck, Check } from 'lucide-react';
import { api } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

export interface PaymentMethodItem {
  code: string;
  name: string;
  badge?: string;
  description: string;
  icon: string;
  isOnline: boolean;
  instructions: string;
}

interface PaymentSelectorProps {
  selectedMethod: string;
  onSelectMethod: (code: string) => void;
}

export const PaymentSelector: React.FC<PaymentSelectorProps> = ({ selectedMethod, onSelectMethod }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [methods, setMethods] = useState<PaymentMethodItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api.getPaymentMethods()
      .then(res => {
        if (isMounted && res.success && Array.isArray(res.data)) {
          setMethods(res.data);
        }
      })
      .catch(err => console.error('Failed to fetch payment methods', err))
      .finally(() => { if (isMounted) setLoading(false); });

    return () => { isMounted = false; };
  }, []);

  const renderIcon = (code: string, iconName: string) => {
    switch (code) {
      case 'SEPAY_VIETQR':
        return (
          <div className="flex items-center gap-1 bg-blue-600/90 text-white font-black text-[10px] px-2 py-1 rounded-lg tracking-wider">
            <span className="text-amber-300">Viet</span>QR
          </div>
        );
      case 'PAYOS':
        return (
          <div className="flex items-center gap-1 bg-slate-900 text-orange-400 font-extrabold text-[10px] px-2 py-1 rounded-lg border border-orange-500/30">
            Pay<span className="text-white">OS</span>
          </div>
        );
      case 'PAYPAL':
        return (
          <div className="flex items-center gap-0.5 bg-blue-900/90 text-white font-black text-[10px] px-2 py-1 rounded-lg italic tracking-tighter">
            <span className="text-sky-400">Pay</span><span className="text-blue-200">Pal</span>
          </div>
        );
      case 'MOMO':
        return (
          <div className="flex items-center justify-center bg-pink-600 text-white font-black text-[10px] px-2 py-1 rounded-lg shadow-sm">
            MoMo
          </div>
        );
      case 'VNPAY':
        return (
          <div className="flex items-center gap-0.5 bg-red-600 text-white font-black text-[10px] px-2 py-1 rounded-lg tracking-tighter">
            VN<span className="text-blue-200">PAY</span>
          </div>
        );
      case 'COD':
        return (
          <div className="flex items-center gap-1 bg-amber-500/20 text-amber-400 font-bold text-[10px] px-2 py-1 rounded-lg border border-amber-500/30">
            <Truck size={12} /> COD
          </div>
        );
      default:
        return <CreditCard size={18} className="text-emerald-500" />;
    }
  };

  if (loading) {
    return (
      <div className="py-6 text-center text-xs text-slate-400 animate-pulse">
        Đang tải danh sách cổng thanh toán trực tuyến...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {methods.map(method => {
          const isSelected = selectedMethod === method.code;
          return (
            <div
              key={method.code}
              onClick={() => onSelectMethod(method.code)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all relative overflow-hidden flex items-start gap-3.5 ${
                isSelected
                  ? (isDark
                      ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500'
                      : 'bg-emerald-50/70 border-emerald-500 text-slate-900 shadow-sm ring-1 ring-emerald-500')
                  : (isDark
                      ? 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 shadow-sm')
              }`}
            >
              <div className="pt-0.5 shrink-0">
                <input
                  type="radio"
                  name="paymentMethodSelector"
                  checked={isSelected}
                  onChange={() => onSelectMethod(method.code)}
                  className="accent-emerald-500 w-4 h-4"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-xs uppercase tracking-tight">{method.name}</span>
                  {method.badge && (
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase rounded-full">
                      {method.badge}
                    </span>
                  )}
                </div>
                <p className={`text-[11px] leading-snug ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {method.description}
                </p>
              </div>

              <div className="shrink-0 p-1.5 rounded-xl bg-slate-900/40 border border-slate-800/40">
                {renderIcon(method.code, method.icon)}
              </div>

              {isSelected && (
                <div className="absolute top-0 right-0 w-8 h-8 bg-emerald-500 text-slate-950 flex items-center justify-center rounded-bl-xl">
                  <Check size={14} strokeWidth={3} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
