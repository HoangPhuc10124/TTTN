import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import { Product, Category, Brand } from '../../types';
import { ProductCard } from '../../components/client/ProductCard';
import { useTheme } from '../../context/ThemeContext';

export const ShopPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedCat, setSelectedCat] = useState(searchParams.get('category') || 'all');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [sortOption, setSortOption] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function loadShopData() {
      setLoading(true);
      try {
        const [catRes, brandRes] = await Promise.all([
          api.getCategories(),
          api.getBrands()
        ]);
        if (catRes.success) setCategories(catRes.data);
        if (brandRes.success) setBrands(brandRes.data);

        // Fetch products with filters
        const params: Record<string, string> = {
          page: String(page),
          limit: '12',
          sort: sortOption,
        };

        if (selectedCat !== 'all') params.category = selectedCat;
        if (selectedBrand !== 'all') params.brand = selectedBrand;
        if (searchQuery.trim()) params.search = searchQuery.trim();
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (searchParams.get('sale') === 'true') params.isSale = 'true';

        const prodRes = await api.getProducts(params);
        if (prodRes.success) {
          setProducts(prodRes.data);
          if (prodRes.pagination) setTotalPages(prodRes.pagination.totalPages);
        }
      } catch (err) {
        console.error('Error loading shop data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadShopData();
  }, [selectedCat, selectedBrand, searchQuery, sortOption, minPrice, maxPrice, page, searchParams]);

  const resetFilters = () => {
    setSelectedCat('all');
    setSelectedBrand('all');
    setSearchQuery('');
    setSortOption('newest');
    setMinPrice('');
    setMaxPrice('');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title Header */}
      <div className={`rounded-3xl p-6 sm:p-8 transition-all ${
        isDark
          ? 'bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-slate-800'
          : 'bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 text-white shadow-xl shadow-emerald-500/10'
      }`}>
        <h1 className="text-2xl sm:text-4xl font-black uppercase font-mono tracking-tight text-white">
          CỬA HÀNG <span className={isDark ? 'text-emerald-400' : 'text-amber-300'}>GIÀY BÓNG ĐÁ CHÍNH HÃNG</span>
        </h1>
        <p className={`text-xs mt-1 max-w-xl ${isDark ? 'text-slate-300' : 'text-emerald-50'}`}>
          Khám phá bộ sưu tập đinh TF, FG, AG, IC từ Nike, Adidas, Puma, Mizuno, Kamito... với mức giá ưu đãi tốt nhất thị trường.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className={`space-y-6 p-6 rounded-3xl border transition-all h-fit ${
          isDark
            ? 'bg-slate-900/60 border-slate-800/80 text-white'
            : 'bg-white border-slate-200/80 shadow-sm text-slate-900'
        }`}>
          <div className={`flex items-center justify-between border-b pb-3 ${
            isDark ? 'border-slate-800' : 'border-slate-100'
          }`}>
            <h3 className={`text-xs font-black uppercase flex items-center gap-2 ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              <Filter size={16} className={isDark ? 'text-emerald-400' : 'text-emerald-600'} /> BỘ LỌC SẢN PHẨM
            </h3>
            <button onClick={resetFilters} className={`text-[10px] font-bold flex items-center gap-1 ${
              isDark ? 'text-slate-400 hover:text-emerald-400' : 'text-slate-500 hover:text-emerald-600'
            }`}>
              <RefreshCw size={12} /> Đặt lại
            </button>
          </div>

          {/* Search Box */}
          <div>
            <label className={`block text-xs font-extrabold uppercase mb-2 ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>Tìm kiếm tên / SKU</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Nhập tên giày..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-3 py-2 border rounded-xl text-xs outline-none transition-all ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 focus:border-emerald-500 text-white'
                    : 'bg-slate-50 border-slate-200 focus:border-emerald-500 focus:bg-white text-slate-900'
                }`}
              />
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            </div>
          </div>

          {/* Categories Filter */}
          <div>
            <label className={`block text-xs font-extrabold uppercase mb-2 ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>Mặt Sân Thi Đấu</label>
            <div className="space-y-1 max-h-48 overflow-y-auto text-xs">
              <button
                onClick={() => setSelectedCat('all')}
                className={`w-full text-left px-3 py-1.5 rounded-xl font-medium transition-colors ${
                  selectedCat === 'all'
                    ? (isDark ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-300')
                    : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')
                }`}
              >
                Tất cả mặt sân
              </button>
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.slug || c.id)}
                  className={`w-full text-left px-3 py-1.5 rounded-xl font-medium transition-colors ${
                    selectedCat === c.slug || selectedCat === c.id
                      ? (isDark ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-300')
                      : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Brands Filter */}
          <div>
            <label className={`block text-xs font-extrabold uppercase mb-2 ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>Thương Hiệu</label>
            <div className="space-y-1 max-h-48 overflow-y-auto text-xs">
              <button
                onClick={() => setSelectedBrand('all')}
                className={`w-full text-left px-3 py-1.5 rounded-xl font-medium transition-colors ${
                  selectedBrand === 'all'
                    ? (isDark ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-300')
                    : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')
                }`}
              >
                Tất cả thương hiệu
              </button>
              {brands.map(b => (
                <button
                  key={b.id}
                  onClick={() => setSelectedBrand(b.slug || b.id)}
                  className={`w-full text-left px-3 py-1.5 rounded-xl font-medium transition-colors ${
                    selectedBrand === b.slug || selectedBrand === b.id
                      ? (isDark ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-300')
                      : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div>
            <label className={`block text-xs font-extrabold uppercase mb-2 ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>Khoảng Giá (VND)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Từ (đ)"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                className={`w-full px-3 py-2 border rounded-xl text-xs outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
              <input
                type="number"
                placeholder="Đến (đ)"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className={`w-full px-3 py-2 border rounded-xl text-xs outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
          </div>
        </aside>

        {/* Product Catalog Main Grid */}
        <main className="lg:col-span-3 space-y-6">
          {/* Top Bar Sort & Count */}
          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-slate-900/60 border-slate-800 text-slate-300'
              : 'bg-white border-slate-200/80 text-slate-800 shadow-2xs'
          }`}>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Hiển thị <strong className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>{products.length}</strong> mẫu giày bóng đá
            </p>

            <div className="flex items-center gap-2">
              <SlidersHorizontal size={14} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
              <label className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Sắp xếp:</label>
              <select
                value={sortOption}
                onChange={e => setSortOption(e.target.value)}
                className={`text-xs px-3 py-1.5 rounded-xl border outline-none font-medium ${
                  isDark
                    ? 'bg-slate-950 text-white border-slate-800'
                    : 'bg-slate-50 text-slate-900 border-slate-200'
                }`}
              >
                <option value="newest">Mới nhất về hàng</option>
                <option value="price-asc">Giá từ thấp đến cao</option>
                <option value="price-desc">Giá từ cao đến thấp</option>
                <option value="rating">Được đánh giá cao nhất</option>
                <option value="name-asc">Tên A-Z</option>
              </select>
            </div>
          </div>

          {/* Product Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className={`h-80 rounded-2xl animate-pulse ${
                  isDark ? 'bg-slate-900' : 'bg-slate-200'
                }`} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className={`py-20 text-center space-y-3 rounded-3xl border ${
              isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
            }`}>
              <p className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Không tìm thấy sản phẩm giày bóng đá phù hợp!</p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-bold text-xs uppercase rounded-xl hover:bg-emerald-400 shadow-md"
              >
                Bỏ Lọc & Xem Tất Cả
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className={`p-2 rounded-xl border transition-all disabled:opacity-40 ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <ChevronLeft size={16} />
              </button>
              <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Trang {page} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className={`p-2 rounded-xl border transition-all disabled:opacity-40 ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
