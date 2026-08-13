import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, ArrowRight, Eye, Calendar } from 'lucide-react';
import { api } from '../../services/api';
import { NewsArticle } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { handleImageError, DEFAULT_NEWS_IMAGE } from '../../utils/imageUtils';

export const NewsPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    async function fetchNews() {
      try {
        const res = await api.getNews();
        if (res.success) setNews(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchNews();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className={`border rounded-3xl p-6 sm:p-8 ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <h1 className={`text-2xl sm:text-4xl font-black uppercase font-mono tracking-tight flex items-center gap-3 ${
          isDark ? 'text-white' : 'text-slate-900'
        }`}>
          <Newspaper className="text-emerald-500" /> TIN TỨC & GIÀY BÓNG ĐÁ PHỦI
        </h1>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Cập nhật đánh giá mẫu giày mới, tư vấn chọn đinh TF/FG, cách bảo quản và kinh nghiệm thi đấu đỉnh cao.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className={`h-64 rounded-3xl animate-pulse ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {news.map(item => (
            <Link
              key={item.id}
              to={`/news/${item.slug || item.id}`}
              className={`group rounded-3xl border hover:border-emerald-500/50 transition-all overflow-hidden shadow-lg flex flex-col justify-between ${
                isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-950">
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => handleImageError(e, DEFAULT_NEWS_IMAGE)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className={`flex items-center gap-2 text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <span className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded uppercase">
                      {item.categoryName || 'Kinh nghiệm'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} /> {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>

                  <h3 className={`font-bold text-sm uppercase group-hover:text-emerald-500 transition-colors line-clamp-2 leading-snug ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}>
                    {item.title}
                  </h3>

                  <p className={`text-xs line-clamp-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{item.summary}</p>
                </div>

                <div className={`pt-3 border-t flex items-center justify-between text-xs font-bold text-emerald-500 ${
                  isDark ? 'border-slate-800/80' : 'border-slate-100'
                }`}>
                  <span>Đọc Chi Tiết</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

