import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { QuickViewModal } from './QuickViewModal';
import { handleImageError, DEFAULT_PRODUCT_IMAGE } from '../../utils/imageUtils';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const isFav = isInWishlist(product.id);

  const price = product.salePrice || product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  return (
    <>
      <div className={`group relative rounded-2xl border transition-all duration-300 hover:-translate-y-1.5 shadow-lg flex flex-col justify-between overflow-hidden ${
        isDark
          ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/50 hover:shadow-emerald-950/40 text-white'
          : 'bg-white border-slate-200 hover:border-emerald-500/50 hover:shadow-xl text-slate-900'
      }`}>
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
          {product.isNew && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider shadow">
              HÀNG MỚI
            </span>
          )}
          {hasDiscount && (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-extrabold text-[10px] uppercase tracking-wider shadow">
              -{discountPercent}%
            </span>
          )}
          {product.isBest && (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider shadow">
              HOT BESTSELLER
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full border transition-all ${
            isFav
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30'
              : 'bg-slate-950/60 backdrop-blur-md text-slate-300 border-slate-700/60 hover:text-rose-400'
          }`}
          title={isFav ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
        >
          <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
        </button>

        {/* Product Image Container */}
        <div className={`relative aspect-square w-full overflow-hidden ${
          isDark ? 'bg-slate-800/60' : 'bg-slate-100'
        }`}>
          <Link to={`/shop/${product.slug || product.id}`} className="block w-full h-full relative">
            <img
              src={product.primaryImage || DEFAULT_PRODUCT_IMAGE}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, DEFAULT_PRODUCT_IMAGE)}
              className={`w-full h-full object-cover transform transition-all duration-500 ${
                product.images && product.images.length > 1 ? 'group-hover:opacity-0 group-hover:scale-108' : 'group-hover:scale-108'
              }`}
              loading="lazy"
            />
            {product.images && product.images.length > 1 && (
              <img
                src={product.images[1]}
                alt={`${product.name} - góc nhìn 2`}
                referrerPolicy="no-referrer"
                onError={(e) => handleImageError(e, DEFAULT_PRODUCT_IMAGE)}
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transform group-hover:scale-108 transition-all duration-500"
                loading="lazy"
              />
            )}
            {product.images && product.images.length > 1 && (
              <div className="absolute top-3 right-12 z-10 px-2 py-0.5 rounded-full bg-slate-950/70 backdrop-blur-md text-white text-[10px] font-bold tracking-wide">
                {product.images.length} ảnh
              </div>
            )}
          </Link>

          {/* Quick Action Overlay */}
          <div className="absolute inset-x-0 bottom-3 px-4 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={() => setIsQuickViewOpen(true)}
              className="flex-1 py-2 px-3 bg-slate-900/90 text-white font-semibold text-xs rounded-xl backdrop-blur-md border border-slate-700 hover:border-emerald-500 flex items-center justify-center gap-1.5 transition-all shadow-md"
            >
              <Eye size={14} />
              <span>Xem Nhanh</span>
            </button>
            <button
              onClick={() => addToCart(product, '40', 'Default', 1)}
              className="p-2 bg-emerald-500 text-slate-950 font-bold rounded-xl hover:bg-emerald-400 transition-all shadow-md"
              title="Thêm nhanh vào giỏ"
            >
              <ShoppingCart size={16} />
            </button>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
              <span className={`uppercase font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{product.brandName || 'Chính Hãng'}</span>
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={12} fill="currentColor" />
                <span>{product.rating || 5.0}</span>
                <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>({product.reviewCount || 0})</span>
              </div>
            </div>

            <Link
              to={`/shop/${product.slug || product.id}`}
              className={`font-bold text-xs line-clamp-2 leading-snug transition-colors uppercase tracking-tight ${
                isDark ? 'text-white hover:text-emerald-400' : 'text-slate-800 hover:text-emerald-600'
              }`}
            >
              {product.name}
            </Link>
          </div>

          {/* Pricing */}
          <div className={`pt-2 border-t flex items-baseline justify-between ${
            isDark ? 'border-slate-800/60' : 'border-slate-100'
          }`}>
            <div>
              <span className={`text-sm font-black ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                {price.toLocaleString('vi-VN')} đ
              </span>
              {hasDiscount && (
                <span className="block text-[11px] text-slate-400 line-through -mt-0.5">
                  {product.price.toLocaleString('vi-VN')} đ
                </span>
              )}
            </div>

            <button
              onClick={() => addToCart(product, '40', 'Default', 1)}
              className={`text-[11px] font-extrabold uppercase tracking-wider transition-colors ${
                isDark ? 'text-emerald-400 hover:text-emerald-300' : 'text-emerald-600 hover:text-emerald-700'
              }`}
            >
              + Giỏ Hàng
            </button>
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </>
  );
};
