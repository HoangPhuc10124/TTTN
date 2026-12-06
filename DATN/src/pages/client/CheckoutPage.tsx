import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, CheckCircle2, User, Phone, MapPin, Mail, AlertCircle, LogIn } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import { PaymentSelector } from '../../components/payment/PaymentSelector';
import { PaymentModal } from '../../components/payment/PaymentModal';
import { AuthModal } from '../../components/common/AuthModal';

import { VIETNAM_PROVINCES } from '../../data/vietnamLocations';

export const CheckoutPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, subtotal, appliedCoupon, clearCart, stockReady, stockError, refreshCart } = useCart();

  React.useEffect(() => { refreshCart(); }, [refreshCart]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [shippingInfo, setShippingInfo] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    city: 'TP. Hồ Chí Minh',
    district: 'Quận 3',
    note: '',
  });

  useEffect(() => {
    if (user) {
      setShippingInfo(prev => ({
        ...prev,
        name: user.name || prev.name,
        phone: user.phone || prev.phone,
        email: user.email || prev.email,
        address: user.address || prev.address,
      }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState<string>('SEPAY_VIETQR');
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any | null>(null);
  const [paymentData, setPaymentData] = useState<any | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const shippingFee = subtotal >= 2000000 || items.length === 0 ? 0 : 30000;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const totalAmount = Math.max(0, subtotal - discount + shippingFee);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockReady || items.length === 0) return;
    setLoading(true);

    try {
      const orderPayload = {
        userId: user?.id || null,
        customerName: shippingInfo.name,
        customerEmail: shippingInfo.email,
        customerPhone: shippingInfo.phone,
        shippingAddress: `${shippingInfo.address}, ${shippingInfo.district}, ${shippingInfo.city}`,
        paymentMethod,
        items: items.map(i => ({
          productId: i.productId,
          productName: i.productName,
          productPrice: i.productPrice,
          price: i.productPrice,
          productImage: i.productImage,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon?.code,
        discountAmount: discount,
        shippingFee,
        note: shippingInfo.note,
      };

      const res = await api.createOrder(orderPayload);
      if (res.success) {
        setOrderSuccess(res.order);
        clearCart();

        // Initialize online payment modal if not COD
        if (paymentMethod !== 'COD') {
          try {
            const payRes = await api.initPayment({
              orderId: res.order.id,
              paymentMethod,
            });
            if (payRes.success) {
              setPaymentData(payRes);
              setShowPaymentModal(true);
            }
          } catch (payErr: any) {
            console.error('Lỗi khởi tạo cổng thanh toán', payErr);
          }
        }
      }
    } catch (err: any) {
      alert(err.message || 'Chưa thể tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className={`w-20 h-20 border rounded-full flex items-center justify-center mx-auto animate-bounce ${
          isDark ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-emerald-100 text-emerald-700 border-emerald-300'
        }`}>
          <CheckCircle2 size={48} />
        </div>
        <h1 className={`text-3xl font-black uppercase font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>ĐẶT HÀNG THÀNH CÔNG!</h1>
        <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          Mã đơn hàng: <strong className={`font-mono text-base ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{orderSuccess.code || orderSuccess.id}</strong>
        </p>

        {paymentMethod === 'BANK_TRANSFER' && (
          <div className={`p-6 rounded-3xl border text-left space-y-3 text-xs ${
            isDark ? 'bg-slate-900 border-emerald-500/30 text-slate-200' : 'bg-white border-emerald-300 text-slate-800 shadow-sm'
          }`}>
            <h4 className={`font-bold uppercase text-sm border-b pb-2 ${isDark ? 'text-emerald-400 border-slate-800' : 'text-emerald-800 border-slate-100'}`}>Thông tin chuyển khoản ngân hàng:</h4>
            <p>Ngân hàng: <strong className={isDark ? 'text-white' : 'text-slate-900'}>MB BANK (Ngân Hàng Quân Đội)</strong></p>
            <p>Số tài khoản: <strong className={`font-mono text-sm ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>9999 8888 6666</strong></p>
            <p>Chủ tài khoản: <strong className={isDark ? 'text-white' : 'text-slate-900'}>HOÀNG PHÚC STORE</strong></p>
            <p>Nội dung chuyển khoản: <strong className="text-amber-500 font-mono">{orderSuccess.code || orderSuccess.id}</strong></p>
          </div>
        )}

        <div className="pt-4 flex justify-center gap-4">
          <button onClick={() => navigate('/shop')} className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase rounded-xl shadow-md">
            Tiếp Tục Mua Sắm
          </button>
          <button onClick={() => navigate('/account')} className={`px-8 py-3 font-bold text-xs uppercase rounded-xl border ${
            isDark ? 'bg-slate-900 text-white border-slate-800' : 'bg-slate-100 text-slate-900 border-slate-200'
          }`}>
            Xem Đơn Hàng Của Tôi
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className={`w-20 h-20 border rounded-full flex items-center justify-center mx-auto ${
          isDark ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
        }`}>
          <User size={40} />
        </div>
        <div className="space-y-2">
          <h1 className={`text-2xl font-black uppercase font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>
            YÊU CẦU ĐĂNG NHẬP ĐỂ ĐẶT HÀNG
          </h1>
          <p className={`text-xs max-w-md mx-auto leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Rất tiếc, quý khách chưa đăng nhập tài khoản. Vui lòng đăng nhập hoặc đăng ký tài khoản để tiến hành thanh toán, quản lý đơn hàng chính xác và nhận đầy đủ ưu đãi thành viên!
          </p>
        </div>

        <div className={`p-6 rounded-3xl border text-left text-xs space-y-3 ${
          isDark ? 'bg-slate-900/80 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700 shadow-sm'
        }`}>
          <div className="flex items-center gap-2 font-bold text-emerald-500 uppercase">
            <ShieldCheck size={18} /> Vì sao bạn cần đăng nhập tài khoản?
          </div>
          <ul className="list-disc list-inside space-y-2 text-slate-400">
            <li>Dễ dàng theo dõi lịch sử và tiến độ giao hàng theo thời gian thực</li>
            <li>Tự động điền nhanh họ tên, số điện thoại và địa chỉ nhận hàng</li>
            <li>Được hỗ trợ đổi trả, bảo hành sản phẩm chính hãng nhanh chóng</li>
            <li>Nhận các mã giảm giá và khuyến mãi độc quyền cho thành viên</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <LogIn size={18} />
            <span>Đăng Nhập / Đăng Ký Ngay</span>
          </button>
          <button
            onClick={() => navigate('/cart')}
            className={`px-6 py-3.5 border font-bold text-xs uppercase rounded-2xl transition-all ${
              isDark ? 'border-slate-800 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Quay Lại Giỏ Hàng
          </button>
        </div>

        {/* Auth Modal Modal */}
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className={`rounded-3xl p-6 border transition-all ${
        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200/80 text-slate-900 shadow-sm'
      }`}>
        <h1 className="text-2xl font-black uppercase font-mono flex items-center gap-2">
          <ShieldCheck className={isDark ? 'text-emerald-400' : 'text-emerald-600'} /> THÔNG TIN XÁC NHẬN ĐƠN HÀNG
        </h1>
      </div>

{stockError && <p role="alert" className="p-3 text-sm text-amber-600">{stockError} <button type="button" className="underline" onClick={refreshCart}>Thử lại</button></p>}
      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping Form */}
        <div className={`lg:col-span-2 space-y-6 p-6 sm:p-8 rounded-3xl border transition-all ${
          isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
        }`}>
          <h3 className={`text-sm font-black uppercase font-mono border-b pb-3 flex items-center gap-2 ${
            isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
          }`}>
            <Truck size={18} className={isDark ? 'text-emerald-400' : 'text-emerald-600'} /> 1. ĐỊA CHỈ NHẬN HÀNG GIÀY
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Họ & Tên Người Nhận *</label>
              <input
                type="text"
                required
                placeholder="Nguyễn Văn A"
                value={shippingInfo.name}
                onChange={e => setShippingInfo({ ...shippingInfo, name: e.target.value })}
                className={`w-full px-3 py-2.5 border rounded-xl text-xs outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 focus:border-emerald-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-emerald-500 text-slate-900'
                }`}
              />
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Số Điện Thoại Nhận Hàng *</label>
              <input
                type="tel"
                required
                placeholder="0901234567"
                value={shippingInfo.phone}
                onChange={e => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                className={`w-full px-3 py-2.5 border rounded-xl text-xs outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 focus:border-emerald-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-emerald-500 text-slate-900'
                }`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Email Nhận Hóa Đơn *</label>
              <input
                type="email"
                required
                placeholder="email@example.com"
                value={shippingInfo.email}
                onChange={e => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                className={`w-full px-3 py-2.5 border rounded-xl text-xs outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 focus:border-emerald-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-emerald-500 text-slate-900'
                }`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Địa Chỉ Nhà / Tên Đường *</label>
              <input
                type="text"
                required
                placeholder="Số 350 Lê Văn Sỹ, Phường 14"
                value={shippingInfo.address}
                onChange={e => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                className={`w-full px-3 py-2.5 border rounded-xl text-xs outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 focus:border-emerald-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-emerald-500 text-slate-900'
                }`}
              />
            </div>

            {/* Dynamic District List based on selected City */}
            {(() => {
              const currentProvince = VIETNAM_PROVINCES.find(p => p.name === shippingInfo.city) || VIETNAM_PROVINCES[0];
              const districtsList = currentProvince ? currentProvince.districts : [];

              return (
                <>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Tỉnh / Thành Phố *
                    </label>
                    <select
                      value={shippingInfo.city}
                      onChange={e => {
                        const newCity = e.target.value;
                        const prov = VIETNAM_PROVINCES.find(p => p.name === newCity);
                        const firstDist = prov?.districts[0] || '';
                        setShippingInfo({ ...shippingInfo, city: newCity, district: firstDist });
                      }}
                      className={`w-full px-3 py-2.5 border rounded-xl text-xs outline-none cursor-pointer ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-500'
                      }`}
                    >
                      {VIETNAM_PROVINCES.map(p => (
                        <option key={p.name} value={p.name} className={isDark ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Quận / Huyện *
                    </label>
                    <select
                      value={shippingInfo.district}
                      onChange={e => setShippingInfo({ ...shippingInfo, district: e.target.value })}
                      className={`w-full px-3 py-2.5 border rounded-xl text-xs outline-none cursor-pointer ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-500'
                      }`}
                    >
                      {districtsList.map(dist => (
                        <option key={dist} value={dist} className={isDark ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              );
            })()}

            <div className="sm:col-span-2">
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Ghi Chú Đơn Hàng (Nếu có)</label>
              <textarea
                rows={2}
                placeholder="Giao giờ hành chính, gọi trước khi giao..."
                value={shippingInfo.note}
                onChange={e => setShippingInfo({ ...shippingInfo, note: e.target.value })}
                className={`w-full px-3 py-2.5 border rounded-xl text-xs outline-none ${
                  isDark ? 'bg-slate-950 border-slate-800 focus:border-emerald-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-emerald-500 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className={`space-y-3 pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
            <h3 className={`text-sm font-black uppercase font-mono flex items-center gap-2 ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              <CreditCard size={18} className={isDark ? 'text-emerald-400' : 'text-emerald-600'} /> 2. CỔNG THANH TOÁN PAYMENT
            </h3>

            <PaymentSelector selectedMethod={paymentMethod} onSelectMethod={setPaymentMethod} />
          </div>
        </div>

        {/* Order Items Review */}
        <div className={`space-y-6 p-6 sm:p-8 rounded-3xl border transition-all h-fit ${
          isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
        }`}>
          <h3 className={`text-sm font-black uppercase font-mono border-b pb-3 ${
            isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
          }`}>
            3. CHI TIẾT ĐƠN HÀNG ({items.length})
          </h3>

          <div className={`space-y-3 max-h-60 overflow-y-auto pr-1 divide-y ${
            isDark ? 'divide-slate-800/60' : 'divide-slate-100'
          }`}>
            {items.map(item => (
              <div key={item.id} className="pt-2 first:pt-0 flex items-center gap-3">
                <img src={item.productImage} alt={item.productName} className={`w-12 h-12 object-cover rounded-xl border shrink-0 ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`} />
                <div className="flex-1 text-xs space-y-0.5">
                  <p className={`font-bold line-clamp-1 uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.productName}</p>
                  <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Size {item.size} x {item.quantity}</p>
                </div>
                <span className={`text-xs font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{item.productPrice.toLocaleString('vi-VN')} đ</span>
              </div>
            ))}
          </div>

          <div className={`space-y-2 text-xs border-t pt-4 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
            <div className={`flex justify-between ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <span>Tiền hàng:</span>
              <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{subtotal.toLocaleString('vi-VN')} đ</span>
            </div>
            {appliedCoupon && (
              <div className={`flex justify-between ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                <span>Giảm giá ({appliedCoupon.code}):</span>
                <span>-{discount.toLocaleString('vi-VN')} đ</span>
              </div>
            )}
            <div className={`flex justify-between ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <span>Phí giao hàng:</span>
              <span>{shippingFee === 0 ? <strong className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>MIỄN PHÍ</strong> : `${shippingFee.toLocaleString('vi-VN')} đ`}</span>
            </div>
            <div className={`flex justify-between text-sm font-black pt-2 border-t ${
              isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
            }`}>
              <span>Tổng thanh toán:</span>
              <span className={`text-base ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{totalAmount.toLocaleString('vi-VN')} đ</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!stockReady || loading || items.length === 0}
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-xl shadow-emerald-500/20 active:scale-98 disabled:opacity-50"
          >
            {loading ? 'Đang Xử Lý Đơn Hàng...' : 'Xác Nhận Đặt Hàng Ngay'}
          </button>
        </div>
      </form>

      {/* Payment Modal */}
      {showPaymentModal && orderSuccess && paymentData && (
        <PaymentModal
          order={orderSuccess}
          paymentData={paymentData}
          onSuccess={() => setShowPaymentModal(false)}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
};
