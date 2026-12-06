import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    stockReady, stockError, refreshCart, items,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon
  } = useCart();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [loadingCoupon, setLoadingCoupon] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponError('');
    setLoadingCoupon(true);

    try {
      await applyCoupon(couponCode.trim());
      setCouponCode('');
    } catch (err: any) {
      setCouponError(err.message || 'Mã giảm giá không hợp lệ');
    } finally {
      setLoadingCoupon(false);
    }
  };

  const shippingFee = subtotal >= 2000000 || items.length === 0 ? 0 : 30000;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const total = Math.max(0, subtotal - discount + shippingFee);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

      <div className={`absolute inset-y-0 right-0 max-w-full flex pl-10 transform transition-transform duration-300`}>
        <div className={`w-screen max-w-md shadow-2xl flex flex-col ${
          isDark ? 'bg-slate-950 text-white border-l border-slate-800' : 'bg-white text-slate-900 border-l border-slate-200'
        }`}>

          {/* Header */}
          <div className={`p-4 sm:p-6 border-b flex items-center justify-between ${
            isDark ? 'border-slate-800/80' : 'border-slate-100'
          }`}>
            <div className="flex items-center gap-2">
              <ShoppingBag size={20} className={isDark ? 'text-emerald-400' : 'text-emerald-600'} />
              <h2 className={`text-base font-bold uppercase tracking-wide ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}>Giỏ Hàng Của Bạn</h2>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {items.length}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className={`p-1 rounded-lg transition-colors ${
                isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <X size={20} />
            </button>
          </div>

{stockError && <p role="alert" className="p-3 text-sm text-amber-600">{stockError} <button type="button" className="underline" onClick={refreshCart}>Thử lại</button></p>}
          {/* Free Shipping Progress */}
          <div className={`p-3 border-b text-xs font-medium ${
            isDark ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}>
            {subtotal >= 2000000 ? (
              <p className={`text-center font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>🎉 Đơn hàng của bạn đủ điều kiện MIỄN PHÍ VẬN CHUYỂN!</p>
            ) : (
              <p className="text-center">
                Mua thêm <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{(2000000 - subtotal).toLocaleString('vi-VN')} đ</span> để nhận <span className={`font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>Freeship toàn quốc</span>!
              </p>
            )}
          </div>

          {/* Cart Items List */}
          <div className={`flex-1 overflow-y-auto p-4 space-y-4 divide-y ${
            isDark ? 'divide-slate-800/40' : 'divide-slate-100'
          }`}>
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className={`w-16 h-16 rounded-full border flex items-center justify-center mx-auto ${
                  isDark ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}>
                  <ShoppingBag size={32} />
                </div>
                <p className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Giỏ hàng đang trống!</p>
                <button
                  onClick={() => { setIsCartOpen(false); navigate('/shop'); }}
                  className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-bold text-xs uppercase rounded-xl shadow-lg hover:bg-emerald-400 transition-all"
                >
                  Mua Sắm Giày Ngay
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="pt-4 first:pt-0 flex gap-3 items-center">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className={`w-16 h-16 object-cover rounded-xl border shrink-0 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  />

                  <div className="flex-1 space-y-1">
                    <h4 className={`text-xs font-bold line-clamp-1 uppercase ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}>{item.productName}</h4>
                    <div className={`flex items-center gap-2 text-[10px] ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>
                      <span>Size: <strong className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>{item.size}</strong></span>
                      {item.color && item.color !== 'Tiêu chuẩn' && item.color !== 'Mặc định' && (
                        <span>Màu: <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>{item.color}</strong></span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className={`text-xs font-black ${
                        isDark ? 'text-emerald-400' : 'text-emerald-700'
                      }`}>
                        {item.productPrice.toLocaleString('vi-VN')} đ
                      </span>

                      {/* Quantity Controls */}
                      <div className={`flex items-center border rounded-lg overflow-hidden ${
                        isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-100'
                      }`}>
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          disabled={!stockReady || item.quantity <= 1}
                          className={`p-1 ${
                            item.quantity <= 1 ? 'opacity-30 cursor-not-allowed' :
                            isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Minus size={12} />
                        </button>
                        <span className={`px-2 text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={!stockReady || item.quantity >= (item.maxStock ?? 0)}
                          className={`p-1 ${
                            item.quantity >= (item.maxStock ?? 0) ? 'opacity-30 cursor-not-allowed' :
                            isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                          title={item.quantity >= (item.maxStock ?? 0) ? `Hết hàng tồn kho (Tối đa ${item.maxStock ?? 0})` : 'Tăng'}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Coupon Input */}
          {items.length > 0 && (
            <div className={`p-4 border-t space-y-2 ${
              isDark ? 'border-slate-800/80 bg-slate-900/50' : 'border-slate-100 bg-slate-50/80'
            }`}>
              {appliedCoupon ? (
                <div className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
                  isDark ? 'bg-emerald-950/60 border-emerald-500/30' : 'bg-emerald-50 border-emerald-300'
                }`}>
                  <div className={`flex items-center gap-2 font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-800'}`}>
                    <Tag size={14} />
                    <span>Mã {appliedCoupon.code} (-{appliedCoupon.discount.toLocaleString('vi-VN')} đ)</span>
                  </div>
                  <button onClick={removeCoupon} className="text-rose-500 font-bold hover:underline">Xóa</button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Mã giảm giá (SOCCER100K...)"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value)}
                    className={`flex-1 px-3 py-2 border rounded-xl text-xs uppercase outline-none ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 focus:border-emerald-500 text-white'
                        : 'bg-white border-slate-200 focus:border-emerald-500 text-slate-900'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={loadingCoupon}
                    className={`px-4 py-2 font-bold text-xs uppercase rounded-xl transition-all ${
                      isDark ? 'bg-slate-800 hover:bg-slate-700 text-emerald-400' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    Áp Dụng
                  </button>
                </form>
              )}
              {couponError && <p className="text-[10px] text-rose-500 font-semibold">{couponError}</p>}
            </div>
          )}

          {/* Checkout Footer */}
          {items.length > 0 && (
            <div className={`p-4 sm:p-6 border-t space-y-3 ${
              isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-white'
            }`}>
              <div className="space-y-1 text-xs">
                <div className={`flex justify-between ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  <span>Tạm tính:</span>
                  <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{subtotal.toLocaleString('vi-VN')} đ</span>
                </div>
                {appliedCoupon && (
                  <div className={`flex justify-between ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    <span>Giảm giá:</span>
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
                  <span>Tổng thanh toán:</span>
                  <span className={`text-base ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{total.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              <button
                disabled={!stockReady} onClick={() => { setIsCartOpen(false); navigate('/checkout'); }}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 active:scale-98"
              >
                <span>Thanh Toán Đơn Hàng</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
