import React, { useState, useEffect } from 'react';
import { QrCode, Copy, Check, ShieldCheck, RefreshCw, AlertCircle, ArrowRight, ExternalLink } from 'lucide-react';
import { api } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

interface PaymentModalProps {
  order: any;
  paymentData: any;
  onSuccess: () => void;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ order, paymentData, onSuccess, onClose }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [countdown, setCountdown] = useState(600); // 10 minutes countdown
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCopy = (text: string, type: 'account' | 'content') => {
    navigator.clipboard.writeText(text);
    if (type === 'account') {
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2000);
    } else {
      setCopiedContent(true);
      setTimeout(() => setCopiedContent(false), 2000);
    }
  };

  const handleVerifyPayment = async () => {
    setVerifying(true);
    setStatusMessage(null);
    try {
      const res = await api.verifyPayment({
        orderId: order.id,
        paymentMethod: order.paymentMethod,
      });

      if (res.success && res.data?.isPaid) {
        setStatusMessage('Thanh toán thành công!');
        setTimeout(() => {
          onSuccess();
        }, 1500);
      } else {
        setStatusMessage('Hệ thống chưa nhận được tiền giao dịch. Vui lòng thử lại sau 5 giây.');
      }
    } catch (err: any) {
      setStatusMessage(err.message || 'Lỗi kiểm tra trạng thái thanh toán');
    } finally {
      setVerifying(false);
    }
  };

  const bank = paymentData?.data?.bankDetails;
  const qrUrl = paymentData?.data?.qrCodeUrl || bank?.qrUrl;
  const paypal = paymentData?.data?.paypalData;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden transition-all my-8 ${
        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black tracking-widest uppercase bg-slate-950/30 px-2.5 py-1 rounded-full text-emerald-200">
              CỔNG THANH TOÁN TỰ ĐỘNG
            </span>
            <h3 className="text-lg font-black uppercase tracking-tight mt-1">XÁC NHẬN THANH TOÁN</h3>
            <p className="text-xs text-emerald-100 font-mono mt-0.5">Mã đơn: {order.orderNumber || order.id}</p>
          </div>
          <div className="text-right">
            <span className="block text-[10px] font-bold uppercase text-emerald-200">Thời gian giữ hàng</span>
            <span className="text-lg font-black font-mono tracking-wider">{formatTime(countdown)}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* QR Code Section */}
          {qrUrl ? (
            <div className="text-center space-y-3">
              <div className="relative inline-block p-4 bg-white rounded-3xl border-2 border-emerald-500/30 shadow-xl">
                <img src={qrUrl} alt="Payment QR Code" className="w-56 h-56 object-contain mx-auto rounded-xl" />
                <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck size={14} /> Quét mã bằng App Ngân Hàng / Ví
                </div>
              </div>

              <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                Mở ứng dụng ngân hàng và quét mã QR trên để tự động điền đúng số tiền và nội dung.
              </p>
            </div>
          ) : paypal ? (
            <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-center space-y-3">
              <h4 className="text-base font-bold text-blue-400 uppercase">Thanh toán qua ví PayPal</h4>
              <p className="text-xs text-slate-300">
                Số tiền quy đổi: <strong className="text-white text-sm">{paypal.amountUSD} USD</strong>
              </p>
              <button
                onClick={handleVerifyPayment}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase rounded-xl shadow-lg flex items-center justify-center gap-2"
              >
                Xác Nhận Đã Thanh Toán PayPal <ExternalLink size={14} />
              </button>
            </div>
          ) : null}

          {/* Bank Transfer Details Box */}
          {bank && (
            <div className={`p-4 rounded-2xl border space-y-3 text-xs ${
              isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex justify-between items-center border-b pb-2 border-slate-800/50">
                <span className="text-slate-400 font-bold">Ngân Hàng Thụ Hưởng:</span>
                <span className="font-bold text-emerald-400">{bank.bankName}</span>
              </div>

              <div className="flex justify-between items-center border-b pb-2 border-slate-800/50">
                <span className="text-slate-400 font-bold">Chủ Tài Khoản:</span>
                <span className="font-bold uppercase">{bank.accountHolder}</span>
              </div>

              <div className="flex justify-between items-center border-b pb-2 border-slate-800/50">
                <span className="text-slate-400 font-bold">Số Tài Khoản:</span>
                <div className="flex items-center gap-2 font-mono font-bold text-sm text-emerald-400">
                  <span>{bank.accountNo}</span>
                  <button
                    onClick={() => handleCopy(bank.accountNo, 'account')}
                    className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors"
                    title="Sao chép STK"
                  >
                    {copiedAccount ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center border-b pb-2 border-slate-800/50">
                <span className="text-slate-400 font-bold">Số Tiền Chuyển:</span>
                <span className="font-black text-emerald-400 text-sm">
                  {bank.amount.toLocaleString('vi-VN')} đ
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-bold">Nội Dung CK (Bắt buộc):</span>
                <div className="flex items-center gap-2 font-mono font-bold text-amber-400">
                  <span>{bank.transferContent}</span>
                  <button
                    onClick={() => handleCopy(bank.transferContent, 'content')}
                    className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg hover:bg-amber-500/30 transition-colors"
                    title="Sao chép nội dung"
                  >
                    {copiedContent ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {statusMessage && (
            <div className={`p-3 rounded-xl border text-xs text-center font-bold ${
              statusMessage.includes('thành công')
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 animate-pulse'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}>
              {statusMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            <button
              onClick={handleVerifyPayment}
              disabled={verifying}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <RefreshCw size={16} className="animate-spin" /> Đang Kiểm Tra Giao Dịch...
                </>
              ) : (
                <>
                  <Check size={16} /> Tôi Đã Chuyển Khoản Hoàn Tất
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className={`w-full py-2.5 text-xs font-bold uppercase rounded-xl transition-colors ${
                isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Để Sau / Hoàn Tất Đơn Hàng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
