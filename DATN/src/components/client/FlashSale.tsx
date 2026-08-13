import React, { useState, useEffect } from 'react';
import { Flame, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { useTheme } from '../../context/ThemeContext';

interface FlashSaleProps {
  products: Product[];
}

export const FlashSale: React.FC<FlashSaleProps> = ({ products }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [timeLeft, setTimeLeft] = useState({
    hours: 18,
    minutes: 42,
    seconds: 15,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashProducts = products.filter(p => p.isSale || (p.salePrice && p.salePrice < p.price)).slice(0, 4);

  if (flashProducts.length === 0) return null;

  return (
    <section className={`py-12 border-y transition-colors ${
      isDark
        ? 'bg-gradient-to-r from-emerald-950/40 via-slate-950 to-emerald-950/40 border-emerald-500/20'
        : 'bg-gradient-to-r from-emerald-50 via-teal-50/60 to-cyan-50 border-emerald-200/80'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Countdown */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center animate-bounce">
              <Flame size={24} />
            </div>
            <div>
              <h2 className={`text-xl sm:text-2xl font-black uppercase font-mono tracking-tight flex items-center gap-2 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}>
                FLASH SALE <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>GIÁ SỐC</span>
              </h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Số lượng có hạn - Giảm giá sâu đến 40% hôm nay
              </p>
            </div>
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold flex items-center gap-1 mr-1 ${
              isDark ? 'text-slate-400' : 'text-slate-700'
            }`}>
              <Clock size={14} className={isDark ? 'text-emerald-400' : 'text-emerald-600'} /> Kết thúc sau:
            </span>
            <div className="flex items-center gap-1.5 font-mono font-black text-xs text-slate-950">
              <span className="bg-emerald-500 text-slate-950 px-2 py-1.5 rounded-lg shadow-xs">{String(timeLeft.hours).padStart(2, '0')}h</span>
              <span className={isDark ? 'text-white' : 'text-slate-800'}>:</span>
              <span className="bg-emerald-500 text-slate-950 px-2 py-1.5 rounded-lg shadow-xs">{String(timeLeft.minutes).padStart(2, '0')}m</span>
              <span className={isDark ? 'text-white' : 'text-slate-800'}>:</span>
              <span className="bg-rose-500 text-white px-2 py-1.5 rounded-lg shadow-xs">{String(timeLeft.seconds).padStart(2, '0')}s</span>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {flashProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/shop?sale=true"
            className={`inline-flex items-center gap-2 text-xs font-black uppercase transition-colors ${
              isDark ? 'text-emerald-400 hover:text-emerald-300' : 'text-emerald-700 hover:text-emerald-800'
            }`}
          >
            <span>Xem Tất Cả Mẫu Giày Sale Hot</span>
            <ArrowRight size={14} />
          </Link>
        </div>

      </div>
    </section>
  );
};
