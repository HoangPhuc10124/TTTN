import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { Banner } from '../../types';

interface HeroBannerProps {
  banners: Banner[];
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ banners }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const displayBanners = banners.length > 0 ? banners : [
    {
      id: 'bn-1',
      title: 'NIKE MERCURIAL VAPOR 16',
      subtitle: 'KỶ NGUYÊN TỐC ĐỘ MỚI CÙNG ĐỆM AIR ZOOM',
      image: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=1600&auto=format&fit=crop&q=80',
      link: '/shop?brand=nike',
      buttonText: 'Khám Phá Ngay'
    },
    {
      id: 'bn-2',
      title: 'ADIDAS F50 ELITE 2026',
      subtitle: 'CẢM GIÁC BĂNG CẮT SÂN CỎ NHÂN TẠO ĐỈNH CAO',
      image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1600&auto=format&fit=crop&q=80',
      link: '/shop?brand=adidas',
      buttonText: 'Xem BST Adidas'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayBanners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [displayBanners.length]);

  const current = displayBanners[currentIndex];

  return (
    <div className="relative w-full h-[450px] sm:h-[550px] lg:h-[620px] bg-slate-950 overflow-hidden group">
      {/* Background Image Slider */}
      <div className="absolute inset-0 transition-all duration-700 ease-out">
        <img
          src={current.image}
          alt={current.title}
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=1600&auto=format&fit=crop&q=80';
          }}
          className="w-full h-full object-cover opacity-40 scale-105 group-hover:scale-100 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
      </div>

      {/* Content Container */}
      <div className="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-start z-10 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-cyan-500/20 border border-emerald-400/40 text-emerald-300 font-black text-[11px] uppercase tracking-widest backdrop-blur-md shadow-lg">
          <Zap size={14} className="animate-pulse text-amber-300" />
          <span>BỘ SƯU TẬP GIÀY THỂ THAO TRẺ TRUNG 2026</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase text-white tracking-tight max-w-3xl leading-[1.1] font-mono drop-shadow-md">
          {current.title}
        </h1>

        <p className="text-sm sm:text-base text-slate-200 max-w-xl font-semibold drop-shadow-sm">
          {current.subtitle}
        </p>

        <div className="pt-2 flex flex-wrap gap-4 items-center">
          <Link
            to={current.link || '/shop'}
            className="px-8 py-4 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-xl shadow-emerald-500/30 flex items-center gap-3 hover:scale-105 active:scale-95"
          >
            <span>{current.buttonText || 'Khám Phá Ngay'}</span>
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/shop?category=turf-tf"
            className="px-6 py-4 bg-slate-900/80 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-2xl border border-slate-700/80 transition-all backdrop-blur-md"
          >
            Sân Cỏ Nhân Tạo (TF)
          </Link>
        </div>
      </div>

      {/* Controls */}
      <button
        onClick={() => setCurrentIndex((prev) => (prev - 1 + displayBanners.length) % displayBanners.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-950/60 text-white border border-slate-800 hover:bg-emerald-500 hover:text-slate-950 transition-all backdrop-blur-md hidden sm:block"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        onClick={() => setCurrentIndex((prev) => (prev + 1) % displayBanners.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-950/60 text-white border border-slate-800 hover:bg-emerald-500 hover:text-slate-950 transition-all backdrop-blur-md hidden sm:block"
      >
        <ChevronRight size={20} />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {displayBanners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 rounded-full transition-all ${
              currentIndex === idx ? 'w-8 bg-emerald-400' : 'w-2 bg-slate-700'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
