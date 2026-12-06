import { useSizeStock } from '../../hooks/useSizeStock';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Star, ShoppingBag, Zap, Heart, ShieldCheck, Truck, Minus, Plus } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { SizeGuideModal } from '../common/SizeGuideModal';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, isOpen, onClose }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState('40');
  const [requestedQty, setQuantity] = useState(1);
  const { limit: maxStock, label: stockLabel } = useSizeStock(isOpen ? product?.id : undefined, selectedSize);
  const quantity = Math.min(requestedQty, maxStock);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  React.useEffect(() => {
    if (product) {
      setSelectedImage(product.primaryImage || (product.images && product.images[0]) || '');
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const isFav = isInWishlist(product.id);
  const price = product.salePrice || product.price;
  const availableSizes = ['38', '39', '40', '41', '42', '43', '44'];
  const gallery = product.images && product.images.length > 0 ? product.images : [product.primaryImage];

  const handleAddToCart = () => {
    addToCart({ ...product, stock: maxStock }, selectedSize, 'Tiêu chuẩn', quantity);
    onClose();
  };

  const handleBuyNow = async () => {
    if (!await addToCart({ ...product, stock: maxStock }, selectedSize, 'Tiêu chuẩn', quantity, false)) return;
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`relative w-full max-w-3xl rounded-3xl border p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto transition-all ${
        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 z-10 p-2 rounded-full transition-colors ${
            isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900'
          }`}
        >
          <X size={18} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Image & Gallery */}
          <div className="space-y-3">
            <div className={`relative aspect-square w-full rounded-2xl border overflow-hidden flex items-center justify-center ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <img
                src={selectedImage || product.primaryImage}
                alt={product.name}
                className="w-full h-full object-cover transition-all duration-300"
              />
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-2 justify-center">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`w-14 h-14 rounded-xl border overflow-hidden transition-all ${
                      (selectedImage || product.primaryImage) === imgUrl
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 scale-105'
                        : isDark ? 'border-slate-800 bg-slate-900 opacity-70 hover:opacity-100' : 'border-slate-200 bg-slate-100 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`Ảnh ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div>
              <span className={`font-extrabold text-[10px] uppercase tracking-widest ${
                isDark ? 'text-emerald-400' : 'text-emerald-700'
              }`}>{product.brandName || 'CHÍNH HÃNG'}</span>
              <h2 className={`text-lg font-black uppercase leading-tight mt-1 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}>{product.name}</h2>
              <div className={`flex items-center gap-2 mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                <div className="flex items-center text-amber-500">
                  <Star size={14} fill="currentColor" />
                  <span className="ml-1 font-bold">{product.rating}</span>
                </div>
                <span>• {product.reviewCount} Đánh giá</span>
                <span>• SKU: {product.sku}</span>
              </div>
            </div>

            {/* Price */}
            <div className={`p-3 rounded-2xl border flex items-baseline gap-3 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <span className={`text-2xl font-black ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {price.toLocaleString('vi-VN')} đ
              </span>
              {product.salePrice && (
                <span className="text-sm text-slate-400 line-through">{product.price.toLocaleString('vi-VN')} đ</span>
              )}
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={`block text-xs font-bold uppercase ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>Chọn Size Giày (EUR)</label>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className={`text-[11px] font-bold hover:underline flex items-center gap-1 ${
                    isDark ? 'text-emerald-400' : 'text-emerald-700'
                  }`}
                >
                  📏 Hướng dẫn chọn size
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setQuantity(1); }}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedSize === size
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md'
                        : (isDark ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-slate-100 border-slate-200 text-slate-800 hover:border-slate-300')
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            {(() => {
              
              return (
                <div>
                  <label className={`block text-xs font-bold uppercase mb-1.5 ${
                    isDark ? 'text-slate-300' : 'text-slate-700'
                  }`}>
                    Số Lượng
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className={`flex items-center border rounded-xl overflow-hidden p-0.5 transition-all ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <button
                        type="button"
                        disabled={quantity <= 1}
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors ${
                          quantity <= 1
                            ? 'opacity-40 cursor-not-allowed text-slate-500'
                            : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        min="1"
                        disabled={maxStock === 0}
                      max={maxStock}
                        value={quantity}
                        onChange={e => {
                          const val = parseInt(e.target.value, 10);
                          if (isNaN(val)) {
                            setQuantity(1);
                          } else if (val > maxStock) {
                            setQuantity(maxStock);
                          } else if (val < 1) {
                            setQuantity(1);
                          } else {
                            setQuantity(val);
                          }
                        }}
                        className={`w-12 text-center font-bold text-xs bg-transparent outline-none ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}
                      />
                      <button
                        type="button"
                        disabled={quantity >= maxStock}
                        onClick={() => setQuantity(prev => Math.min(maxStock, prev + 1))}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors ${
                          quantity >= maxStock
                            ? 'opacity-40 cursor-not-allowed text-slate-500'
                            : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className={`text-[11px] font-medium ${
                      quantity >= maxStock
                        ? 'text-amber-500 font-bold'
                        : isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>
                      {stockLabel}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                disabled={!quantity}
                onClick={handleAddToCart}
                className={`flex-1 py-3 px-3 font-bold text-xs uppercase tracking-wider rounded-xl border transition-all flex items-center justify-center gap-1.5 active:scale-95 ${
                  isDark
                    ? 'bg-slate-900 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <ShoppingBag size={16} />
                <span>Thêm Giỏ Hàng</span>
              </button>

              <button
                disabled={!quantity}
              onClick={handleBuyNow}
                className="flex-1 py-3 px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Zap size={16} className="fill-slate-950" />
                <span>MUA NGAY</span>
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-3 rounded-xl border transition-all shrink-0 flex items-center justify-center ${
                  isFav
                    ? 'bg-rose-500 text-white border-rose-400'
                    : (isDark ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400' : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-rose-500')
                }`}
                title={isFav ? 'Đã thích' : 'Thêm vào yêu thích'}
              >
                <Heart size={18} fill={isFav ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className={`text-[11px] space-y-1 pt-2 border-t ${
              isDark ? 'border-slate-800/80 text-slate-400' : 'border-slate-100 text-slate-600'
            }`}>
              <p className={`flex items-center gap-1.5 font-semibold ${
                isDark ? 'text-emerald-400' : 'text-emerald-700'
              }`}>
                <ShieldCheck size={14} /> Cam kết giày bóng đá chính hãng 100% - Đổi size miễn phí
              </p>
              <p className="flex items-center gap-1.5">
                <Truck size={14} strokeWidth={1.5} /> Giao hàng hỏa tốc trong 2-4 giờ nội thành
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        defaultBrand={product?.brand?.name || 'Nike'}
      />
    </div>
  );
};
