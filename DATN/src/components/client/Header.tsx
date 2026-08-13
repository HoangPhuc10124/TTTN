import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Heart, User, Sun, Moon, Menu, X, Shield, ChevronDown, Ruler } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { AuthModal } from '../common/AuthModal';
import { SizeGuideModal } from '../common/SizeGuideModal';
import brandLogo from '../../assets/images/hoang_phuc_logo_1785226782899.jpg';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistIds } = useWishlist();
  const { theme, toggleTheme } = useTheme();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  const isDark = theme === 'dark';

  return (
    <>
      {/* Top Banner Announcement */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-slate-950 font-medium text-xs py-1.5 px-4 text-center tracking-wide shadow-inner flex items-center justify-center gap-2">
        <span className="font-bold bg-slate-950 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] uppercase">HOT DEAL</span>
        <span>MIỄN PHÍ GIAO HÀNG TẬN NƠI CHO ĐƠN HÀNG TỪ 2.000.000đ | TẶNG BÓ GỐI & TÚI RÚT SÂN CỎ</span>
      </div>

      <header className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDark ? 'bg-slate-950/90 border-slate-800 text-white' : 'bg-white/90 border-slate-200 text-slate-900'
      }`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0 group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl overflow-hidden bg-slate-950 border-2 border-emerald-500/50 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 group-hover:border-emerald-400 transition-all shrink-0 p-0.5">
                <img
                  src={brandLogo}
                  alt="Hoàng Phúc Store Logo"
                  className="w-full h-full object-cover rounded-[10px]"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col justify-center shrink-0">
                <span className={`text-sm sm:text-lg font-heading font-black tracking-tight uppercase whitespace-nowrap leading-none ${
                  isDark
                    ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200 bg-clip-text text-transparent'
                    : 'text-slate-950'
                }`}>
                  HOÀNG PHÚC STORE
                </span>
                <span className={`text-[9px] sm:text-[10px] font-bold tracking-wider uppercase whitespace-nowrap mt-0.5 ${
                  isDark ? 'text-emerald-400' : 'text-emerald-600'
                }`}>
                  GIÀY BÓNG ĐÁ CHÍNH HÃNG
                </span>
              </div>
            </Link>

            {/* Search Bar - Desktop & Tablet */}
            <form onSubmit={handleSearch} className="hidden sm:flex items-center relative flex-1 min-w-[140px] max-w-[220px] md:max-w-[280px] lg:max-w-[340px]">
              <input
                type="text"
                placeholder="Tìm giày Nike, Adidas..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-8 py-2 rounded-full text-xs transition-all outline-none border ${
                  isDark
                    ? 'bg-slate-900/90 border-slate-700 focus:border-emerald-500 focus:bg-slate-900 text-white placeholder-slate-400'
                    : 'bg-slate-100 border-slate-300 focus:border-emerald-500 focus:bg-white text-slate-900 placeholder-slate-500'
                }`}
              />
              <button type="submit" className="absolute left-3 text-slate-400 hover:text-emerald-500 transition-colors">
                <Search size={15} />
              </button>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 text-slate-400 hover:text-rose-400 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </form>

            {/* Navigation Links - Desktop */}
            <nav className="hidden xl:flex items-center gap-3.5 text-xs font-bold uppercase tracking-wider shrink-0">
              <Link to="/" className={`whitespace-nowrap transition-colors ${isDark ? 'text-slate-200 hover:text-emerald-400' : 'text-slate-800 hover:text-emerald-600'}`}>Trang Chủ</Link>
              <Link to="/shop" className={`whitespace-nowrap transition-colors ${isDark ? 'text-slate-200 hover:text-emerald-400' : 'text-slate-800 hover:text-emerald-600'}`}>Sản Phẩm</Link>
              <Link to="/shop?category=turf-tf" className={`whitespace-nowrap transition-colors ${isDark ? 'text-slate-200 hover:text-emerald-400' : 'text-slate-800 hover:text-emerald-600'}`}>Đinh TF</Link>
              <Link to="/shop?category=firm-ground-fg" className={`whitespace-nowrap transition-colors ${isDark ? 'text-slate-200 hover:text-emerald-400' : 'text-slate-800 hover:text-emerald-600'}`}>Đinh FG</Link>
              <Link to="/news" className={`whitespace-nowrap transition-colors ${isDark ? 'text-slate-200 hover:text-emerald-400' : 'text-slate-800 hover:text-emerald-600'}`}>Tin Tức</Link>
              <Link to="/contact" className={`whitespace-nowrap transition-colors ${isDark ? 'text-slate-200 hover:text-emerald-400' : 'text-slate-800 hover:text-emerald-600'}`}>Liên Hệ</Link>
            </nav>

            {/* Actions (Wishlist, Cart, User, Theme) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-xl border transition-all ${
                  isDark ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                }`}
                title="Chuyển chế độ Sáng / Tối"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {/* Wishlist */}
              <Link
                to="/account?tab=wishlist"
                className={`relative p-2 rounded-xl border transition-all ${
                  isDark ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-emerald-400' : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-emerald-600'
                }`}
              >
                <Heart size={18} />
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all"
              >
                <ShoppingBag size={18} />
                <span className="hidden sm:inline">Giỏ Hàng</span>
                <span className="bg-slate-950 text-emerald-400 font-extrabold text-[10px] px-1.5 py-0.5 rounded-md">
                  {itemCount}
                </span>
              </button>

              {/* User Dropdown / Auth Button */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className={`flex items-center gap-2 p-1.5 pl-2 pr-3 rounded-xl border transition-all ${
                      isDark ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/50' : 'bg-slate-100 border-slate-200 hover:border-emerald-500/50'
                    }`}
                  >
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
                      alt={user.name}
                      className="w-7 h-7 rounded-lg object-cover ring-1 ring-emerald-500"
                    />
                    <span className="hidden md:inline text-xs font-semibold max-w-[100px] truncate">{user.name}</span>
                    <ChevronDown size={14} className="text-slate-400" />
                  </button>

                  {isUserMenuOpen && (
                    <div className={`absolute right-0 mt-2 w-56 rounded-2xl border shadow-2xl py-2 z-50 text-xs font-medium animate-fadeIn ${
                      isDark ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                    }`}>
                      <div className="px-4 py-2 border-b border-slate-800/50">
                        <p className="font-bold text-sm text-emerald-400 truncate">{user.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded uppercase">
                          {user.role}
                        </span>
                      </div>

                      {(user.role === 'ADMIN' || user.role === 'SUPERADMIN' || user.role === 'EDITOR') ? (
                        <Link
                          to="/admin"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-emerald-400 font-bold hover:bg-emerald-500/10 transition-colors"
                        >
                          <Shield size={16} />
                          Trang Quản Trị Admin
                        </Link>
                      ) : (
                        <Link
                          to="/account"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-slate-800/50 transition-colors"
                        >
                          <User size={16} />
                          Tài khoản & Đơn hàng
                        </Link>
                      )}

                      <button
                        onClick={() => { logout(); setIsUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2 text-rose-400 hover:bg-rose-500/10 transition-colors font-semibold"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className={`p-2 sm:px-4 sm:py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                    isDark
                      ? 'bg-slate-900 border-slate-800 hover:border-emerald-500 text-slate-200'
                      : 'bg-slate-100 border-slate-300 hover:border-emerald-500 text-slate-800'
                  }`}
                >
                  <User size={16} />
                  <span className="hidden sm:inline">Đăng Nhập</span>
                </button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`lg:hidden p-2 rounded-xl border ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
                }`}
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className={`lg:hidden border-t px-4 py-4 space-y-3 ${
            isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <form onSubmit={handleSearch} className="relative mb-3">
              <input
                type="text"
                placeholder="Tìm giày Nike, Adidas, Mizuno..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs outline-none border ${
                  isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-100 border-slate-300 text-slate-900'
                }`}
              />
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
            </form>

            <nav className="flex flex-col gap-2 text-xs font-semibold uppercase">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:text-emerald-400">Trang Chủ</Link>
              <Link to="/shop" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:text-emerald-400">Tất Cả Sản Phẩm</Link>
              <Link to="/shop?category=turf-tf" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:text-emerald-400">Đinh TF (Cỏ Nhân Tạo)</Link>
              <Link to="/shop?category=firm-ground-fg" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:text-emerald-400">Đinh FG (Cỏ Tự Nhiên)</Link>
              <Link to="/news" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:text-emerald-400">Tin Tức</Link>
              <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:text-emerald-400">Liên Hệ</Link>
            </nav>
          </div>
        )}
      </header>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {/* Size Guide Modal */}
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
    </>
  );
};
