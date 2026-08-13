import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Zap, Star, Trophy, Sparkles } from 'lucide-react';
import { api } from '../../services/api';
import { Product, Banner, Category, NewsArticle, Brand } from '../../types';
import { HeroBanner } from '../../components/client/HeroBanner';
import { FlashSale } from '../../components/client/FlashSale';
import { CategoryGrid } from '../../components/client/CategoryGrid';
import { ProductCard } from '../../components/client/ProductCard';
import { BrandShowcase } from '../../components/client/BrandShowcase';
import { useTheme } from '../../context/ThemeContext';
import { handleImageError, DEFAULT_NEWS_IMAGE } from '../../utils/imageUtils';

export const HomePage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [prodRes, bannerRes, catRes, newsRes, brandRes] = await Promise.all([
          api.getProducts({ limit: '12' }),
          api.getBanners(),
          api.getCategories(),
          api.getNews(),
          api.getBrands()
        ]);

        if (prodRes.success) setProducts(prodRes.data);
        if (bannerRes.success) setBanners(bannerRes.data);
        if (catRes.success) setCategories(catRes.data);
        if (newsRes.success) setNews(newsRes.data);
        if (brandRes.success) setBrands(brandRes.data);
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const featuredProducts = products.slice(0, 4);
  const bestSellers = products.filter(p => p.isBest).slice(0, 4);
  const newProducts = products.filter(p => p.isNew).slice(0, 4);

  return (
    <div className="space-y-12">
      {/* Hero Banner Carousel */}
      <HeroBanner banners={banners} />

      {/* Brand Showcase */}
      <BrandShowcase brands={brands} />

      {/* Category Grid */}
      <CategoryGrid categories={categories} />

      {/* Flash Sale Section */}
      <FlashSale products={products} />

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Trophy className="text-amber-500" size={24} />
            <h2 className={`text-xl sm:text-2xl font-black uppercase font-mono tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              SẢN PHẨM <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>BÁN CHẠY NHẤT</span>
            </h2>
          </div>
          <Link to="/shop?sort=rating" className={`text-xs font-bold uppercase hover:underline flex items-center gap-1 ${
            isDark ? 'text-emerald-400' : 'text-emerald-700'
          }`}>
            <span>Xem Tất Cả</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(bestSellers.length > 0 ? bestSellers : products.slice(0, 4)).map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* New Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className={isDark ? 'text-emerald-400' : 'text-emerald-600'} size={24} />
            <h2 className={`text-xl sm:text-2xl font-black uppercase font-mono tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              MẪU GIÀY MỚI <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>VỀ HÀNG (NEW 2026)</span>
            </h2>
          </div>
          <Link to="/shop?isNew=true" className={`text-xs font-bold uppercase hover:underline flex items-center gap-1 ${
            isDark ? 'text-emerald-400' : 'text-emerald-700'
          }`}>
            <span>Xem Hàng Mới Về</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(newProducts.length > 0 ? newProducts : products.slice(4, 8)).map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Why Choose Us Feature Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className={`relative rounded-3xl p-8 sm:p-12 overflow-hidden shadow-xl transition-all ${
          isDark
            ? 'bg-gradient-to-r from-slate-900 via-emerald-950/60 to-slate-900 border border-emerald-500/30'
            : 'bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-emerald-600/20'
        }`}>
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className={`px-3 py-1 rounded-full font-extrabold text-[10px] uppercase tracking-widest border ${
              isDark
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-white/20 text-white border-white/30 backdrop-blur-md'
            }`}>
              UY TÍN SỐ 1 VIỆT NAM
            </span>
            <h3 className="text-2xl sm:text-4xl font-black uppercase font-mono leading-tight text-white">
              TẠI SAO HƠN 100.000+ CẦU THỦ TRẺ LỰA CHỌN FB STORE?
            </h3>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-medium">
              Cam kết 100% giày đinh bóng đá sân cỏ nhân tạo & tự nhiên chính hãng. Hỗ trợ đổi size tận nơi, bảo hành keo chỉ 6 tháng, tư vấn đúng form chân bè hay chân thon chuẩn xác.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="px-6 py-3 bg-slate-950 text-white hover:bg-slate-900 font-black text-xs uppercase rounded-2xl transition-all shadow-lg hover:scale-105 active:scale-95"
              >
                Sắm Giày Đá Bóng Ngay
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white font-bold text-xs uppercase rounded-2xl border border-white/40 transition-all backdrop-blur-md"
              >
                Tư Vấn Chọn Size Trực Tiếp
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* News Articles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-xl sm:text-2xl font-black uppercase font-mono tracking-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            KẾT NỐI GIỚI TRẺ <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>& MẸO CHỌN GIÀY</span>
          </h2>
          <Link to="/news" className={`text-xs font-bold uppercase hover:underline ${
            isDark ? 'text-emerald-400' : 'text-emerald-700'
          }`}>
            Xem Tất Cả Bài Viết
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {news.slice(0, 2).map(item => (
            <Link
              key={item.id}
              to={`/news/${item.slug || item.id}`}
              className={`group rounded-2xl border p-4 transition-all duration-300 flex flex-col sm:flex-row gap-4 items-center ${
                isDark
                  ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/50'
                  : 'bg-white border-slate-200/80 shadow-sm hover:shadow-md hover:border-emerald-400'
              }`}
            >
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                onError={(e) => handleImageError(e, DEFAULT_NEWS_IMAGE)}
                className="w-full sm:w-40 h-32 object-cover rounded-xl shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="space-y-2">
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                  isDark
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : 'text-emerald-700 bg-emerald-100/80'
                }`}>
                  {item.categoryName || 'Kinh nghiệm'}
                </span>
                <h3 className={`text-xs font-bold uppercase line-clamp-2 transition-colors ${
                  isDark
                    ? 'text-white group-hover:text-emerald-400'
                    : 'text-slate-900 group-hover:text-emerald-600'
                }`}>
                  {item.title}
                </h3>
                <p className={`text-[11px] line-clamp-2 ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}>{item.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
