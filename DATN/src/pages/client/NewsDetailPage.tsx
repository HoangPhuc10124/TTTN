import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Newspaper, Calendar, Eye, User, ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { NewsArticle } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { handleImageError, DEFAULT_NEWS_IMAGE } from '../../utils/imageUtils';

export const NewsDetailPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    async function fetchDetail() {
      if (!id) return;
      try {
        const res = await api.getNewsById(id);
        if (res.success) {
          setArticle(res.data || res.article);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <div className={`max-w-4xl mx-auto px-4 py-20 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        Đang tải bài viết...
      </div>
    );
  }

  if (!article) {
    return (
      <div className={`max-w-4xl mx-auto px-4 py-20 text-center text-xs space-y-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        <p>Không tìm thấy bài viết này hoặc bài viết đã bị xóa.</p>
        <Link to="/news" className="inline-flex items-center gap-2 font-bold text-emerald-500 hover:underline">
          <ArrowLeft size={16} /> Quay lại danh sách tin tức
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link to="/news" className="inline-flex items-center gap-2 text-xs font-bold text-emerald-500 hover:underline">
        <ArrowLeft size={16} /> Quay lại danh sách tin tức
      </Link>

      <div className="space-y-4">
        <span className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-3 py-1 rounded-full uppercase inline-block">
          {article.categoryName || 'BÀI VIẾT'}
        </span>

        <h1 className={`text-2xl sm:text-4xl font-black uppercase font-mono leading-tight ${
          isDark ? 'text-white' : 'text-slate-900'
        }`}>
          {article.title}
        </h1>

        <div className={`flex flex-wrap items-center gap-4 text-xs border-b pb-4 ${
          isDark ? 'text-slate-400 border-slate-800' : 'text-slate-600 border-slate-200'
        }`}>
          <span className="flex items-center gap-1"><User size={14} /> {article.author || 'BTV FB Store'}</span>
          <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(article.createdAt).toLocaleDateString('vi-VN')}</span>
          <span className="flex items-center gap-1"><Eye size={14} /> {article.viewCount || 120} lượt xem</span>
        </div>
      </div>

      <div className={`aspect-video w-full rounded-3xl overflow-hidden border ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200 shadow-sm'
      }`}>
        <img
          src={article.image}
          alt={article.title}
          referrerPolicy="no-referrer"
          onError={(e) => handleImageError(e, DEFAULT_NEWS_IMAGE)}
          className="w-full h-full object-cover"
        />
      </div>

      <div className={`p-6 sm:p-8 rounded-3xl border text-xs sm:text-sm leading-relaxed whitespace-pre-line space-y-4 ${
        isDark ? 'bg-slate-900/60 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
      }`}>
        {article.summary && (
          <p className={`font-bold text-sm italic ${
            isDark ? 'text-emerald-300' : 'text-emerald-700'
          }`}>{article.summary}</p>
        )}
        <div className="leading-relaxed">{article.content}</div>
      </div>
    </div>
  );
};

