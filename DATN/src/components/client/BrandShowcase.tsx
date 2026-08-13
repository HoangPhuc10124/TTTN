import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { Brand } from '../../types';

interface BrandShowcaseProps {
  brands?: Brand[];
}

// Custom clean SVG vector logos for maximum rendering quality across dark/light modes
const BRAND_SVG_MAP: Record<string, React.ReactNode> = {
  nike: (
    <svg viewBox="0 0 100 36" className="w-full h-8 fill-current">
      <path d="M98.2 2.3c-1.5-1.5-4.5-1.5-9.8 1.4-12.4 6.9-32.4 21.6-44.5 33.1-6.7 6.4-12.4 12.4-14.6 13.8-2.1 1.3-3.9 1.6-5.4.7-1.6-1-2.1-3.5-.9-6.7 2.1-5.6 7.6-15 15.6-26.5 8.3-11.9 18.3-23.3 28-31.9 2.1-1.9 0-4.9-2.6-3.9-17.4 6.9-39.6 25.9-51.3 44.3-6.1 9.7-9 18.8-7 24.6 2.6 7.3 10.8 9.2 19.4 4.8 5.7-2.9 15.2-12.3 24.5-21.6 18.8-18.7 39.3-30.2 46.4-30.9 4.3-.4 5.9.1 5.3-1.3z" transform="scale(0.35) translate(20, 0)" />
    </svg>
  ),
};

export const BrandShowcase: React.FC<BrandShowcaseProps> = ({ brands = [] }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Standard official brands config with high-quality icons, tags & series
  const brandList = [
    {
      id: 'b-nike',
      name: 'NIKE',
      slug: 'nike',
      country: 'Mỹ',
      flag: '🇺🇸',
      series: 'Mercurial • Phantom • Tiempo',
      accent: 'from-blue-600 to-cyan-500',
      logoSvg: (
        <svg viewBox="0 0 120 45" className="h-7 w-auto fill-current transition-transform duration-300 group-hover:scale-110">
          <path d="M117.1 1.2c-2.1-.8-5.3.3-10.8 3.5-14.8 8.7-38.6 27.2-53.1 41.7-8 8-14.8 15.6-17.4 17.4-2.5 1.7-4.7 2.1-6.5.9-1.9-1.3-2.5-4.4-1.1-8.5 2.5-7 9.1-18.9 18.6-33.4 9.9-15 21.9-29.3 33.4-40.2 2.5-2.4 0-6.2-3.1-4.9-20.8 8.7-47.3 32.7-61.3 55.9-7.3 12.2-10.8 23.7-8.3 31 3.1 9.2 13 11.6 23.2 6 6.8-3.7 18.2-15.5 29.3-27.2 22.5-23.6 47-38.1 55.5-39 5.2-.5 7.1.1 6.4-1.7-.3-.8-1.7-1.2-4.8-1.5z" />
        </svg>
      )
    },
    {
      id: 'b-adidas',
      name: 'ADIDAS',
      slug: 'adidas',
      country: 'Đức',
      flag: '🇩🇪',
      series: 'F50 • Predator • Copa',
      accent: 'from-amber-500 to-orange-500',
      logoSvg: (
        <svg viewBox="0 0 120 50" className="h-7 w-auto fill-current transition-transform duration-300 group-hover:scale-110">
          <path d="M110 45H85l18-30h12l-5 30zm-28 0H57l18-30h12l-5 30zm-28 0H29l18-30h12l-5 30zM22 45H0l12-20h12L12 45z" />
        </svg>
      )
    },
    {
      id: 'b-puma',
      name: 'PUMA',
      slug: 'puma',
      country: 'Đức',
      flag: '🇩🇪',
      series: 'Future 7 • Ultra • King',
      accent: 'from-rose-500 to-red-600',
      logoSvg: (
        <span className="text-xl font-black italic tracking-tighter transition-transform duration-300 group-hover:scale-110">
          PUMA
        </span>
      )
    },
    {
      id: 'b-mizuno',
      name: 'MIZUNO',
      slug: 'mizuno',
      country: 'Nhật Bản',
      flag: '🇯🇵',
      series: 'Morelia Neo • Alpha',
      accent: 'from-indigo-500 to-blue-600',
      logoSvg: (
        <span className="text-lg font-black tracking-widest transition-transform duration-300 group-hover:scale-110">
          MIZUNO
        </span>
      )
    },
    {
      id: 'b-kamito',
      name: 'KAMITO',
      slug: 'kamito',
      country: 'Việt Nam',
      flag: '🇻🇳',
      series: 'TA11 Tuấn Anh • Chân Bè',
      accent: 'from-emerald-500 to-teal-600',
      logoSvg: (
        <span className="text-lg font-black tracking-wider transition-transform duration-300 group-hover:scale-110">
          KAMITO
        </span>
      )
    },
    {
      id: 'b-zocker',
      name: 'ZOCKER',
      slug: 'zocker',
      country: 'Việt Nam',
      flag: '🇻🇳',
      series: 'Space Pro • Giày Phủi',
      accent: 'from-purple-500 to-pink-500',
      logoSvg: (
        <span className="text-lg font-black tracking-wider transition-transform duration-300 group-hover:scale-110">
          ZOCKER
        </span>
      )
    },
    {
      id: 'b-joma',
      name: 'JOMA',
      slug: 'joma',
      country: 'Tây Ban Nha',
      flag: '🇪🇸',
      series: 'Top Flex • Futsal IC',
      accent: 'from-amber-400 to-yellow-500',
      logoSvg: (
        <span className="text-lg font-black tracking-widest transition-transform duration-300 group-hover:scale-110">
          JOMA
        </span>
      )
    },
    {
      id: 'b-nb',
      name: 'NEW BALANCE',
      slug: 'new-balance',
      country: 'Mỹ',
      flag: '🇺🇸',
      series: 'Furon v6+ • Tekela v4',
      accent: 'from-red-500 to-rose-600',
      logoSvg: (
        <span className="text-base font-black tracking-wider transition-transform duration-300 group-hover:scale-110">
          NEW BALANCE
        </span>
      )
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className={`p-6 sm:p-8 rounded-3xl border relative overflow-hidden transition-all duration-300 ${
        isDark
          ? 'bg-slate-900/80 border-slate-800 shadow-2xl shadow-emerald-950/20'
          : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/50'
      }`}>
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent blur-xs" />

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-7 pb-5 border-b border-slate-200/10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                isDark ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                <Sparkles className="w-3 h-3 text-emerald-500" />
                Chính hãng 100%
              </span>
            </div>
            <h2 className={`text-xl sm:text-2xl font-black uppercase tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              THƯƠNG HIỆU GIÀY BÓNG ĐÁ <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>HÀNG ĐẦU</span>
            </h2>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Khám phá bộ sưu tập chính hãng từ các thương hiệu bóng đá danh tiếng thế giới & Việt Nam
            </p>
          </div>

          <Link
            to="/shop"
            className={`group inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition-all ${
              isDark
                ? 'bg-slate-800/80 border-slate-700 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-500 shadow-md'
                : 'bg-slate-100 border-slate-200 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-sm'
            }`}
          >
            Tất cả danh mục
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Brands Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {brandList.map((item) => (
            <Link
              key={item.id}
              to={`/shop?brand=${item.slug}`}
              className={`group relative flex flex-col justify-between p-4 rounded-2xl border transition-all duration-300 ${
                isDark
                  ? 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/90 hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/10'
                  : 'bg-slate-50/90 border-slate-200/80 hover:bg-white hover:border-emerald-500/80 hover:shadow-xl hover:shadow-slate-300/40'
              }`}
            >
              {/* Country Badge */}
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                  isDark ? 'bg-slate-800/80 text-slate-300' : 'bg-slate-200/80 text-slate-700'
                }`}>
                  <span>{item.flag}</span>
                  <span>{item.country}</span>
                </span>
                <ArrowUpRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all duration-300 ${
                  isDark ? 'text-emerald-400' : 'text-emerald-600'
                }`} />
              </div>

              {/* Brand Logo / Text Center */}
              <div className={`h-12 flex items-center justify-center py-1 px-2 my-1 transition-colors ${
                isDark ? 'text-slate-100 group-hover:text-emerald-400' : 'text-slate-900 group-hover:text-emerald-600'
              }`}>
                {item.logoSvg}
              </div>

              {/* Brand Name & Series Tagline */}
              <div className="mt-2 pt-2 border-t border-slate-200/10 text-center">
                <p className={`text-xs font-black uppercase tracking-wider transition-colors ${
                  isDark ? 'text-white group-hover:text-emerald-400' : 'text-slate-900 group-hover:text-emerald-600'
                }`}>
                  {item.name}
                </p>
                <p className={`text-[9px] font-medium mt-0.5 line-clamp-1 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  {item.series}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
