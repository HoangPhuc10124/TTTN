import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';

export const CartPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const navigate = useNavigate();
  const {
    stockReady, stockError, refreshCart, items,
    removeFromCart,
    updateQuantity,
    subtotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon
  } = useCart();

  React.useEffect(() => { refreshCart(); }, [refreshCart]);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponError('');

    try {
      await applyCoupon(couponCode.trim());
      setCouponCode('');
    } catch (err: any) {
      setCouponError(err.message || 'Mã giảm giá không hợp lệ');
    }
  };

  const shippingFee = subtotal >= 2000000 || items.length === 0 ? 0 : 30000;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const total = Math.max(0, subtotal - discount + shippingFee);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className={`rounded-3xl p-6 transition-all ${
        isDark
          ? 'bg-slate-900 border border-slate-800 text-white'
          : 'bg-white border border-slate-200/80 text-slate-900 shadow-sm'
      }`}>
        <h1 className="text-2xl font-black uppercase font-mono flex items-center gap-2">
          <ShoppingBag className={isDark ? 'text-emerald-400' : 'text-emerald-600'} /> GIỎ HÀNG CỦA BẠN ({items.length})
        </h1>
      </div>

{stockError && <p role="alert" className="p-3 text-sm text-amber-600">{stockError} <button type="button" className="underline" onClick={refreshCart}>Thử lại</button></p>}
      {items.length === 0 ? (
        <div className={`py-20 text-center rounded-3xl border space-y-4 ${
          isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
        }`}>
          <p className={`font-bold text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Chưa có đôi giày bóng đá nào trong giỏ hàng!</p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs uppercase rounded-xl shadow-md transition-all"
          >
            Khám Phá Cửa Hàng
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Table List */}
          <div className={`lg:col-span-2 space-y-4 p-6 rounded-3xl border transition-all ${
            isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
          }`}>
            <div className={`divide-y ${isDark ? 'divide-slate-800/80' : 'divide-slate-100'}`}>
              {items.map(item => (
                <div key={item.id} className="py-4 first:pt-0 flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className={`w-20 h-20 object-cover rounded-2xl border shrink-0 ${
                      isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                  <div className="flex-1 space-y-1 text-center sm:text-left">
                    <h3 className={`font-bold text-sm uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.productName}</h3>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Size: <span className={isDark ? 'text-emerald-400 font-bold' : 'text-emerald-700 font-bold'}>{item.size}</span>
                      {item.color && item.color !== 'Tiêu chuẩn' && item.color !== 'Mặc định' && (
                        <> | Màu: <span className={isDark ? 'text-slate-200 font-semibold' : 'text-slate-800 font-semibold'}>{item.color}</span></>
                      )}
                    </p>
                    <p className={`text-xs font-black ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                      {item.productPrice.toLocaleString('vi-VN')} đ
                    </p>
                  </div>

                  {/* Qty */}
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center border rounded-xl ${
                      isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-50'
                    }`}>
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={!stockReady || item.quantity <= 1}
                        className={`p-2 ${
                          item.quantity <= 1 ? 'opacity-30 cursor-not-allowed' :
                          isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Minus size={14} />
                      </button>
                      <span className={`px-3 text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={!stockReady || item.quantity >= (item.maxStock ?? 0)}
                        className={`p-2 ${
                          item.quantity >= (item.maxStock ?? 0) ? 'opacity-30 cursor-not-allowed' :
                          isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title={item.quantity >= (item.maxStock ?? 0) ? `Hết hàng tồn kho (Tối đa ${item.maxStock ?? 0})` : 'Tăng'}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button onClick={() => removeFromCart(item.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cart Summary */}
          <div className={`space-y-6 p-6 rounded-3xl border transition-all h-fit ${
            isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
          }`}>
            <h3 className={`text-sm font-black uppercase font-mono border-b pb-3 ${
              isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
            }`}>
              TỔNG CỘNG ĐƠN HÀNG
            </h3>

            {/* Coupon input */}
            <div className="space-y-2">
              {appliedCoupon ? (
                <div className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                  isDark ? 'bg-emerald-950/60 border-emerald-500/30' : 'bg-emerald-50 border-emerald-300'
                }`}>
                  <span className={`font-bold flex items-center gap-1 ${isDark ? 'text-emerald-400' : 'text-emerald-800'}`}>
                    <Tag size={14} /> {appliedCoupon.code} (-{appliedCoupon.discount.toLocaleString('vi-VN')} đ)
                  </span>
                  <button onClick={removeCoupon} className="text-rose-500 font-bold hover:underline">Xóa</button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Mã giảm giá"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value)}
                    className={`flex-1 px-3 py-2 border rounded-xl text-xs uppercase outline-none ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <button type="submit" className={`px-4 py-2 font-bold text-xs uppercase rounded-xl ${
                    isDark ? 'bg-slate-800 text-emerald-400' : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}>
                    Áp Dụng
                  </button>
                </form>
              )}
              {couponError && <p className="text-[10px] text-rose-500 font-semibold">{couponError}</p>}
            </div>

            <div className={`space-y-2 text-xs border-t pt-4 ${
              isDark ? 'border-slate-800' : 'border-slate-100'
            }`}>
              <div className={`flex justify-between ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                <span>Tạm tính tiền giày:</span>
                <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{subtotal.toLocaleString('vi-VN')} đ</span>
              </div>
              {appliedCoupon && (
                <div className={`flex justify-between ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                  <span>Mã giảm giá:</span>
                  <span>-{discount.toLocaleString('vi-VN')} đ</span>
                </div>
              )}
              <div className={`flex justify-between ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                <span>Phí vận chuyển:</span>
                <span>{shippingFee === 0 ? <strong className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>MIỄN PHÍ</strong> : `${shippingFee.toLocaleString('vi-VN')} đ`}</span>
              </div>
              <div className={`flex justify-between text-sm font-black pt-2 border-t ${
                isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
              }`}>
                <span>Tổng cộng:</span>
                <span className={`text-base ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{total.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>

            <button
              disabled={!stockReady} onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <span>Tiến Hành Thanh Toán Payment</span>
              <ArrowRight size={16} />
            </button>

            {/* Payment Gateways Info */}
            <div className={`p-4 rounded-2xl border space-y-2 text-center text-[11px] ${
              isDark ? 'bg-slate-950/50 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}>
              <p className="font-bold uppercase tracking-wider text-[10px] text-emerald-500">
                Hỗ trợ đa phương thức thanh toán
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 font-bold text-[10px]">
                <span className="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">SePay VietQR</span>
                <span className="px-2 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">PayOS</span>
                <span className="px-2 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">PayPal</span>
                <span className="px-2 py-1 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20">Ví MoMo</span>
                <span className="px-2 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">VNPay QR</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
