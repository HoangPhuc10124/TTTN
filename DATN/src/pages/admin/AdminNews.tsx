import React, { useState, useEffect, useRef } from 'react';
import { Newspaper, Plus, Trash2, Edit2, X, CheckCircle, RefreshCw, Eye, Calendar, Sparkles } from 'lucide-react';
import { api } from '../../services/api';
import { NewsArticle } from '../../types';
import { ImageUploader } from '../../components/ImageUploader';
import { handleImageError, DEFAULT_NEWS_IMAGE } from '../../utils/imageUtils';

export const AdminNews: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);

  const [form, setForm] = useState({
    title: '',
    summary: '',
    content: '',
    image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80',
    categoryName: 'Kinh nghiệm chọn giày',
    author: 'Hoàng Phúc BTV'
  });

  useEffect(() => {
    loadNews();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadNews = async () => {
    setLoading(true);
    try {
      const res = await api.getNews();
      if (res.success) setNews(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (item: NewsArticle) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      summary: item.summary || '',
      content: item.content || '',
      image: item.image || 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80',
      categoryName: item.categoryName || 'Kinh nghiệm chọn giày',
      author: item.author || 'Hoàng Phúc BTV'
    });

    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({
      title: '',
      summary: '',
      content: '',
      image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80',
      categoryName: 'Kinh nghiệm chọn giày',
      author: 'Hoàng Phúc BTV'
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.updateNews(editingId, form);
        showToast('✅ Đã cập nhật bài viết thành công!');
      } else {
        await api.createNews(form);
        showToast('🎉 Đã đăng bài viết mới thành công!');
      }
      handleCancelEdit();
      await loadNews();
    } catch (err: any) {
      alert('Lỗi: ' + (err.message || 'Không thể lưu bài viết'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn XÓA bài viết:\n"${title}"?`)) return;

    try {
      await api.deleteNews(id);
      showToast('🗑️ Đã xóa bài viết thành công!');
      if (editingId === id) {
        handleCancelEdit();
      }
      await loadNews();
    } catch (err: any) {
      alert('Không thể xóa bài viết: ' + (err.message || 'Lỗi hệ thống'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 font-black px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle size={18} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight flex items-center gap-2">
            <Newspaper className="text-emerald-400" /> QUẢN LÝ BÀI VIẾT & TIN TỨC ({news.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">Đăng bài tư vấn, đánh giá giày bóng đá & kinh nghiệm đá phủi</p>
        </div>

        <button
          onClick={loadNews}
          disabled={loading}
          className="px-3.5 py-2 bg-slate-900 border border-slate-800 hover:border-emerald-500 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Làm Mới Danh Sách
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Column (5 cols) */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className={`lg:col-span-5 p-6 rounded-3xl border space-y-4 text-xs h-fit transition-all ${
            editingId
              ? 'bg-slate-900 border-amber-500/60 shadow-xl shadow-amber-500/10'
              : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="font-bold text-sm uppercase text-white font-mono flex items-center gap-2">
              {editingId ? (
                <>
                  <Edit2 size={16} className="text-amber-400" />
                  <span className="text-amber-400">CHỈNH SỬA BÀI VIẾT</span>
                </>
              ) : (
                <>
                  <Plus size={16} className="text-emerald-400" />
                  <span>ĐĂNG BÀI VIẾT MỚI</span>
                </>
              )}
            </h3>

            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-2.5 py-1 bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1"
              >
                <X size={12} /> Hủy Sửa
              </button>
            )}
          </div>

          <div>
            <label className="block font-bold mb-1 text-slate-300">Tiêu Đề Bài Viết *</label>
            <input
              type="text"
              required
              placeholder="VD: Top 5 đôi giày đá bóng TF êm nhất..."
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-slate-300">Danh Mục Tin *</label>
              <input
                type="text"
                required
                placeholder="VD: Kinh nghiệm chọn giày"
                value={form.categoryName}
                onChange={e => setForm({ ...form, categoryName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl text-white outline-none"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-slate-300">Tác Giả</label>
              <input
                type="text"
                value={form.author}
                onChange={e => setForm({ ...form, author: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl text-white outline-none"
              />
            </div>
          </div>

          <div>
            <ImageUploader
              label="Ảnh Bìa Bài Viết (Tải file hoặc chọn ảnh)"
              value={form.image}
              onChange={url => setForm({ ...form, image: url })}
            />
          </div>

          <div>
            <label className="block font-bold mb-1 text-slate-300">Tóm Tắt Ngắn Hiển Thị Cửa Hàng</label>
            <textarea
              rows={2}
              placeholder="Tóm tắt nội dung chính trong 2-3 câu..."
              value={form.summary}
              onChange={e => setForm({ ...form, summary: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl text-white outline-none resize-none"
            />
          </div>

          <div>
            <label className="block font-bold mb-1 text-slate-300">Nội Dung Chi Tiết Bài Viết *</label>
            <textarea
              rows={8}
              required
              placeholder="Nhập nội dung bài viết chi tiết..."
              value={form.content}
              onChange={e => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl text-white outline-none font-sans leading-relaxed"
            />
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className={`flex-1 py-3 font-black uppercase text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${
                editingId
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              {submitting ? (
                <span>Đang xử lý...</span>
              ) : editingId ? (
                <>
                  <Edit2 size={16} /> Cập Nhật Bài Viết
                </>
              ) : (
                <>
                  <Plus size={16} /> Đăng Bài Viết Mới
                </>
              )}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl"
              >
                Hủy
              </button>
            )}
          </div>
        </form>

        {/* Articles List Column (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold uppercase text-slate-300 font-mono">
              DANH SÁCH BÀI VIẾT ({news.length})
            </h3>
            <span className="text-[11px] text-slate-500">
              Nhấn <strong className="text-emerald-400">Sửa</strong> để biên tập lại hoặc <strong className="text-rose-400">Xóa</strong> bài viết
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(n => (
                <div key={n} className="h-28 rounded-3xl bg-slate-900/60 animate-pulse border border-slate-800" />
              ))}
            </div>
          ) : news.length === 0 ? (
            <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl space-y-3">
              <Newspaper size={36} className="mx-auto text-slate-600" />
              <p className="text-slate-400 font-medium">Chưa có bài viết nào. Hãy tạo bài viết đầu tiên!</p>
            </div>
          ) : (
            news.map(item => {
              const isBeingEdited = editingId === item.id;
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-3xl border transition-all flex flex-col sm:flex-row items-start sm:items-center gap-4 ${
                    isBeingEdited
                      ? 'bg-amber-500/10 border-amber-500/80 shadow-lg shadow-amber-500/10'
                      : 'bg-slate-900 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => handleImageError(e, DEFAULT_NEWS_IMAGE)}
                    className="w-full sm:w-28 h-24 sm:h-20 object-cover rounded-2xl bg-slate-950 shrink-0 border border-slate-800"
                  />

                  <div className="flex-1 min-w-0 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-400 font-black px-2 py-0.5 rounded uppercase tracking-wider">
                        {item.categoryName || 'Kinh nghiệm'}
                      </span>
                      {item.author && (
                        <span className="text-[10px] text-slate-400 font-medium">
                          bởi {item.author}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 ml-auto">
                        <Eye size={12} /> {item.viewCount || 0}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-white uppercase line-clamp-1 leading-snug">
                      {item.title}
                    </h4>

                    <p className="text-slate-400 line-clamp-1 text-[11px]">{item.summary}</p>
                  </div>

                  {/* Actions Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => handleEditClick(item)}
                      title="Sửa bài viết này"
                      className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                        isBeingEdited
                          ? 'bg-amber-500 text-slate-950 shadow-md'
                          : 'bg-slate-800 hover:bg-emerald-500/20 text-emerald-400 hover:border-emerald-500/50 border border-slate-700/80'
                      }`}
                    >
                      <Edit2 size={14} />
                      <span>{isBeingEdited ? 'Đang sửa' : 'Sửa'}</span>
                    </button>

                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      title="Xóa bài viết này"
                      className="px-3 py-2 bg-slate-800 hover:bg-rose-500/20 text-rose-400 hover:border-rose-500/50 border border-slate-700/80 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 size={14} />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

