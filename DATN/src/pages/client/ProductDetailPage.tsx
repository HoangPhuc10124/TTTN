import { useSizeStock } from '../../hooks/useSizeStock';
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, Heart, ShoppingBag, Zap, Truck, ShieldCheck, RefreshCw, CheckCircle, Send, Share2, ChevronLeft, ChevronRight, Minus, Plus, ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { Product, Review } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { ProductCard } from '../../components/client/ProductCard';
import { SizeGuideModal } from '../../components/common/SizeGuideModal';
import { useTheme } from '../../context/ThemeContext';
import { handleImageError, DEFAULT_PRODUCT_IMAGE } from '../../utils/imageUtils';

export const ProductDetailPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const handleBuyNow = async () => {
    if (product) {
      if (!await addToCart({ ...product, stock: maxStock }, selectedSize, 'Tiêu chuẩn', quantity, false)) return;
      navigate('/checkout');
    }
  };

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('40');
  const [requestedQty, setQuantity] = useState(1);
  const { limit: maxStock, label: stockLabel } = useSizeStock(product?.id, selectedSize);
  const quantity = Math.min(requestedQty, maxStock);
  const [loading, setLoading] = useState(true);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Review Form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!id) return;
      setLoading(true);
      try {
        const res = await api.getProductById(id);
        if (res.success && res.product) {
          setProduct(res.product);
          setReviews(res.product.reviews || []);
          setRelatedProducts(res.product.relatedProducts || []);
          setSelectedImage(res.product.images?.[0] || res.product.primaryImage);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading || !product) {
    return (
      <div className={`max-w-7xl mx-auto px-4 py-20 text-center ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
        <p>Đang tải thông tin giày bóng đá...</p>
      </div>
    );
  }

  const isFav = isInWishlist(product.id);
  const price = product.salePrice || product.price;
  const availableSizes = ['38', '39', '40', '41', '42', '43', '44'];

  let specsObj: Record<string, string> = {};
  try {
    if (product.specifications) {
      specsObj = typeof product.specifications === 'string' ? JSON.parse(product.specifications) : product.specifications;
    }
  } catch (e) {
    specsObj = { 'Thông tin': product.specifications || '' };
  }

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingReview(true);

    try {
      const res = await api.createReview({
        productId: product.id,
        rating: newRating,
        comment: newComment.trim()
      });

      if (res.success) {
        setReviews([res.review, ...reviews]);
        setNewComment('');
        alert('Gửi đánh giá thành công! Cảm ơn bạn đã phản hồi.');
      }
    } catch (err: any) {
      alert(err.message || 'Chưa thể gửi đánh giá');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Back Button & Navigation Header */}
      <div className={`flex flex-wrap items-center justify-between gap-4 pb-4 border-b ${
        isDark ? 'border-slate-800/80' : 'border-slate-200'
      }`}>
        <button
          onClick={() => navigate(-1)}
          className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all border group active:scale-95 ${
            isDark
              ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-emerald-500/50'
              : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100 hover:border-emerald-500/50 shadow-sm'
          }`}
        >
          <ArrowLeft size={18} className="text-emerald-500 transition-transform group-hover:-translate-x-1" />
          <span>Quay lại danh sách sản phẩm</span>
        </button>

        <div className={`hidden sm:flex items-center gap-2 text-xs font-medium ${
          isDark ? 'text-slate-400' : 'text-slate-500'
        }`}>
          <Link to="/" className="hover:text-emerald-500 transition-colors">Trang chủ</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-emerald-500 transition-colors">Giày bóng đá</Link>
          <span>/</span>
          <span className={`font-bold max-w-[250px] truncate ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            {product.name}
          </span>
        </div>
      </div>

      {/* Product Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Left: Gallery & Zoom */}
        <div className="space-y-4">
          <div className={`relative aspect-square w-full rounded-3xl border flex items-center justify-center overflow-hidden group transition-all ${
            isDark
              ? 'bg-slate-900 border-slate-800'
              : 'bg-white border-slate-200/80 shadow-md'
          }`}>
            <img
              src={selectedImage || product.primaryImage || DEFAULT_PRODUCT_IMAGE}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, DEFAULT_PRODUCT_IMAGE)}
              className="w-full h-full object-cover transform group-hover:scale-108 transition-transform duration-500 cursor-zoom-in"
            />

            {/* Image Counter Badge */}
            {product.images && product.images.length > 0 && (
              <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md text-white text-xs font-bold font-mono tracking-wider">
                {product.images.indexOf(selectedImage) >= 0 ? product.images.indexOf(selectedImage) + 1 : 1} / {product.images.length}
              </div>
            )}

            {/* Prev / Next Arrows */}
            {product.images && product.images.length > 1 && (
              <>
                <button
                  onClick={() => {
                    const currIdx = product.images!.indexOf(selectedImage);
                    const prevIdx = (currIdx - 1 + product.images!.length) % product.images!.length;
                    setSelectedImage(product.images![prevIdx]);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/60 hover:bg-slate-950 text-white backdrop-blur-md border border-slate-700/50 opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                  title="Ảnh trước"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => {
                    const currIdx = product.images!.indexOf(selectedImage);
                    const nextIdx = (currIdx + 1) % product.images!.length;
                    setSelectedImage(product.images![nextIdx]);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/60 hover:bg-slate-950 text-white backdrop-blur-md border border-slate-700/50 opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                  title="Ảnh tiếp"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails Gallery */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`relative w-20 h-20 rounded-2xl border overflow-hidden shrink-0 transition-all ${
                    selectedImage === img
                      ? 'border-emerald-500 ring-2 ring-emerald-500/30 scale-105 shadow-md'
                      : (isDark ? 'bg-slate-900 border-slate-800 opacity-60 hover:opacity-100' : 'bg-white border-slate-200 opacity-60 hover:opacity-100')
                  }`}
                >
                  <img
                    src={img}
                    alt={`Góc nhìn ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    onError={(e) => handleImageError(e, DEFAULT_PRODUCT_IMAGE)}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 bg-slate-950/70 text-white text-[9px] font-mono px-1 rounded">
                    #{idx + 1}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Specifications & Buy Section */}
        <div className="space-y-6">
          <div>
            <span className={`font-extrabold text-xs uppercase tracking-widest ${
              isDark ? 'text-emerald-400' : 'text-emerald-700'
            }`}>{product.brandName || 'CHÍNH HÃNG'}</span>
            <h1 className={`text-2xl sm:text-3xl font-black uppercase leading-tight font-mono mt-1 ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              {product.name}
            </h1>
            <div className={`flex items-center gap-3 mt-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <div className="flex items-center text-amber-500">
                <Star size={14} fill="currentColor" />
                <span className={`ml-1 font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{product.rating}</span>
              </div>
              <span>• {product.reviewCount} Đánh giá từ người mua</span>
              <span>• Mã SKU: <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>{product.sku}</strong></span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className={`p-4 rounded-2xl border flex items-baseline gap-4 transition-all ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
          }`}>
            <span className={`text-3xl font-black ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
              {price.toLocaleString('vi-VN')} đ
            </span>
            {product.salePrice && (
              <span className="text-sm text-slate-400 line-through">{product.price.toLocaleString('vi-VN')} đ</span>
            )}
            <span className={`ml-auto text-xs font-bold px-2.5 py-1 rounded-full border ${
              isDark
                ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                : 'text-emerald-800 bg-emerald-100 border-emerald-300'
            }`}>
              {maxStock > 0 ? 'CÒN HÀNG SẴN SÀNG GIAO' : 'CHƯA THỂ ĐẶT SIZE NÀY'}
            </span>
          </div>

          {/* Size Selector */}
          <div>
            <div className={`flex justify-between text-xs font-bold uppercase mb-2 ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>
              <span>Chọn Size Giày Nam (EUR)</span>
              <button onClick={() => setIsSizeGuideOpen(true)} className={`hover:underline flex items-center gap-1 font-bold ${
                isDark ? 'text-emerald-400' : 'text-emerald-700'
              }`}>
                📏 Hướng dẫn chọn size
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {availableSizes.map(sz => (
                <button
                  key={sz}
                  onClick={() => { setSelectedSize(sz); setQuantity(1); }}
                  className={`py-3 rounded-xl font-bold text-xs border transition-all ${
                    selectedSize === sz
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md scale-105'
                      : (isDark ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300')
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Selector */}
          {(() => {
            
            return (
              <div>
                <label className={`block text-xs font-bold uppercase mb-2 ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  Số Lượng Muốn Mua
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <div className={`flex items-center border rounded-2xl overflow-hidden p-1 transition-all ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/90 shadow-2xs'
                  }`}>
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-base transition-colors ${
                        quantity <= 1
                          ? 'opacity-40 cursor-not-allowed text-slate-500'
                          : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
                      }`}
                      title="Giảm số lượng"
                    >
                      <Minus size={16} />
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
                      className={`w-14 text-center font-bold text-sm bg-transparent outline-none ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    />
                    <button
                      type="button"
                      disabled={quantity >= maxStock}
                      onClick={() => setQuantity(prev => Math.min(maxStock, prev + 1))}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-base transition-colors ${
                        quantity >= maxStock
                          ? 'opacity-40 cursor-not-allowed text-slate-500'
                          : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
                      }`}
                      title="Tăng số lượng"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <span className={`text-xs font-semibold ${
                    quantity >= maxStock
                      ? 'text-amber-500 font-bold'
                      : isDark ? 'text-slate-400' : 'text-slate-600'
                  }`}>
                    {stockLabel}
                  </span>
                </div>
                {maxStock > 0 && quantity >= maxStock && (
                  <p className="text-[11px] text-amber-500 font-medium mt-1">
                    ⚠️ Đã đạt giới hạn số lượng còn lại trong kho ({maxStock} đôi).
                  </p>
                )}
              </div>
            );
          })()}

          {/* Add to Cart & Buy Now Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              disabled={!quantity}
              onClick={() => addToCart({ ...product, stock: maxStock }, selectedSize, 'Tiêu chuẩn', quantity)}
              className={`flex-1 py-3.5 px-4 font-bold text-xs uppercase tracking-wider rounded-2xl border transition-all flex items-center justify-center gap-2 active:scale-95 ${
                isDark
                  ? 'bg-slate-900 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <ShoppingBag size={18} />
              <span>Thêm Vào Giỏ Hàng</span>
            </button>

            <button
              disabled={!quantity}
              onClick={handleBuyNow}
              className="flex-1 py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-95"
            >
              <Zap size={18} className="fill-slate-950" />
              <span>MUA NGAY (GIAO TẬN NƠI)</span>
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              className={`p-3.5 rounded-2xl border transition-all shrink-0 flex items-center justify-center ${
                isFav
                  ? 'bg-rose-500 text-white border-rose-400'
                  : (isDark ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400' : 'bg-white border-slate-200 text-slate-600 hover:text-rose-500')
              }`}
              title={isFav ? 'Đã thích' : 'Thêm vào yêu thích'}
            >
              <Heart size={20} fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Service Guarantees */}
          <div className={`grid grid-cols-2 gap-3 text-xs p-4 rounded-2xl border transition-all ${
            isDark ? 'bg-slate-900/50 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700 shadow-2xs'
          }`}>
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-500 shrink-0" />
              <span>Chính hãng 100% fullbox</span>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCw size={18} className="text-emerald-500 shrink-0" />
              <span>Đổi size tận nơi trong 7 ngày</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck size={18} className="text-emerald-500 shrink-0" />
              <span>Freeship cho đơn từ 2 triệu</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle size={18} className="text-emerald-500 shrink-0" />
              <span>Bảo hành keo chỉ 6 tháng</span>
            </div>
          </div>

        </div>
      </div>

      {/* Description & Specifications Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`lg:col-span-2 space-y-4 p-6 sm:p-8 rounded-3xl border transition-all ${
          isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
        }`}>
          <h2 className={`text-lg font-black uppercase font-mono border-b pb-3 ${
            isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
          }`}>
            MÔ TẢ CHI TIẾT SẢN PHẨM
          </h2>
          <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
            isDark ? 'text-slate-300' : 'text-slate-700'
          }`}>
            {product.description}
          </p>
        </div>

        <div className={`space-y-4 p-6 sm:p-8 rounded-3xl border transition-all h-fit ${
          isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
        }`}>
          <h2 className={`text-lg font-black uppercase font-mono border-b pb-3 ${
            isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
          }`}>
            THÔNG SỐ KỸ THUẬT
          </h2>
          <div className="space-y-2 text-xs">
            {Object.entries(specsObj).map(([key, val]) => (
              <div key={key} className={`flex justify-between py-1.5 border-b ${
                isDark ? 'border-slate-800/60' : 'border-slate-100'
              }`}>
                <span className={`font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{key}:</span>
                <span className={`font-medium text-right ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className={`space-y-6 p-6 sm:p-8 rounded-3xl border transition-all ${
        isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/80 shadow-sm'
      }`}>
        <h2 className={`text-lg font-black uppercase font-mono border-b pb-3 ${
          isDark ? 'text-white border-slate-800' : 'text-slate-900 border-slate-100'
        }`}>
          ĐÁNH GIÁ TỪ KHÁCH HÀNG ({reviews.length})
        </h2>

        {/* Write Review Form */}
        {user ? (
          <form onSubmit={handleAddReview} className={`p-4 rounded-2xl border space-y-3 ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <h4 className={`text-xs font-bold uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>Viết đánh giá của bạn</h4>
            <div className="flex items-center gap-2">
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Chọn số sao:</span>
              <div className="flex text-amber-500 cursor-pointer">
                {[1, 2, 3, 4, 5].map(star => (
                  <button key={star} type="button" onClick={() => setNewRating(star)} className="p-1">
                    <Star size={18} fill={star <= newRating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Chia sẻ cảm nhận về form giày, độ ôm chân, đệm đế..."
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              className={`w-full p-3 border rounded-xl text-xs outline-none ${
                isDark
                  ? 'bg-slate-900 border-slate-800 focus:border-emerald-500 text-white'
                  : 'bg-white border-slate-200 focus:border-emerald-500 text-slate-900'
              }`}
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-bold text-xs uppercase rounded-xl hover:bg-emerald-400 transition-all shadow-md"
            >
              Gửi Đánh Giá
            </button>
          </form>
        ) : (
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Vui lòng đăng nhập để viết đánh giá cho sản phẩm này.</p>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Chưa có đánh giá nào cho sản phẩm này.</p>
          ) : (
            reviews.map(rev => (
              <div key={rev.id} className={`p-4 rounded-2xl border space-y-2 ${
                isDark ? 'bg-slate-950/80 border-slate-800/80' : 'bg-slate-50 border-slate-200/80'
              }`}>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <img src={rev.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'} alt={rev.userName} className="w-6 h-6 rounded-full object-cover" />
                    <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{rev.userName}</span>
                  </div>
                  <div className="flex text-amber-500">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} size={12} fill={s <= rev.rating ? 'currentColor' : 'none'} />
                    ))}
                  </div>
                </div>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{rev.comment}</p>
                <span className={`text-[10px] block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{new Date(rev.createdAt).toLocaleDateString('vi-VN')}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <h2 className={`text-xl font-black uppercase font-mono tracking-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            SẢN PHẨM <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>LIÊN QUAN</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        defaultBrand={product?.brand?.name || 'Nike'}
      />
    </div>
  );
};
