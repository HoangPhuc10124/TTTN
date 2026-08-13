import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Layers } from 'lucide-react';
import { api } from '../../services/api';
import { Category } from '../../types';
import { ImageUploader } from '../../components/ImageUploader';
import { handleImageError, DEFAULT_NEWS_IMAGE } from '../../utils/imageUtils';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ name: '', slug: '', description: '', image: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => { loadCategories(); }, []);

  const showNotify = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.getCategories();
      if (res.success) setCategories(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateCategory(editingId, form);
        showNotify('success', 'Cập nhật danh mục thành công!');
      } else {
        await api.createCategory(form);
        showNotify('success', 'Tạo danh mục mới thành công!');
      }
      setForm({ name: '', slug: '', description: '', image: '' });
      setEditingId(null);
      loadCategories();
    } catch (err: any) {
      showNotify('error', err.message || 'Lỗi lưu danh mục');
    }
  };

  const handleEdit = (c: Category) => {
    setEditingId(c.id);
    setForm({ name: c.name, slug: c.slug || '', description: c.description || '', image: c.image || '' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', slug: '', description: '', image: '' });
  };

  const confirmDelete = async () => {
    if (!deletingCategory) return;
    try {
      await api.deleteCategory(deletingCategory.id);
      if (editingId === deletingCategory.id) handleCancelEdit();
      showNotify('success', `Đã xóa danh mục "${deletingCategory.name}" thành công!`);
      setDeletingCategory(null);
      loadCategories();
    } catch (err: any) {
      showNotify('error', err.message || 'Không thể xóa danh mục này');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
          DANH MỤC MẶT SÂN THI ĐẤU (FG, TF, AG, IC, KIDS, PRO)
        </h1>
        <p className="text-xs text-slate-400">Quản lý các danh mục phân loại đinh giày bóng đá</p>
      </div>

      {notification && (
        <div className={`p-4 rounded-2xl border text-xs font-bold ${
          notification.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
        }`}>
          {notification.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 text-xs h-fit">
          <h3 className="font-bold text-sm uppercase text-white font-mono">
            {editingId ? 'CẬP NHẬT DANH MỤC' : 'THÊM DANH MỤC MỚI'}
          </h3>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Tên Danh Mục *</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Turf (TF)"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Slug URL</label>
            <input
              type="text"
              placeholder="turf-tf"
              value={form.slug}
              onChange={e => setForm({ ...form, slug: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div>
            <ImageUploader
              label="Ảnh Đại Diện Danh Mục"
              value={form.image}
              onChange={url => setForm({ ...form, image: url })}
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Mô Tả</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase rounded-xl transition-all">
              {editingId ? 'Cập Nhật' : 'Tạo Danh Mục Mới'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold uppercase rounded-xl transition-all"
              >
                Hủy
              </button>
            )}
          </div>
        </form>

        {/* List */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-4">Tên Mặt Sân</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Mô Tả</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {categories.map(c => (
                <tr key={c.id} className="hover:bg-slate-800/40">
                  <td className="p-4 font-bold text-white uppercase flex items-center gap-2">
                    {c.image && (
                      <img
                        src={c.image}
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleImageError(e, DEFAULT_NEWS_IMAGE)}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                    )}
                    <span>{c.name}</span>
                  </td>
                  <td className="p-4 font-mono text-emerald-400">{c.slug}</td>
                  <td className="p-4 text-slate-400 max-w-xs truncate">{c.description}</td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => handleEdit(c)} className="p-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg transition-all" title="Chỉnh sửa"><Edit2 size={14} /></button>
                    <button onClick={() => setDeletingCategory(c)} className="p-2 bg-slate-800 hover:bg-rose-900/40 text-rose-400 rounded-lg transition-all" title="Xóa danh mục"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {deletingCategory && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-sm w-full space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
              <Trash2 size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase font-mono">Xác Nhận Xóa Danh Mục</h3>
              <p className="text-xs text-slate-400 mt-1">
                Bạn có chắc chắn muốn xóa danh mục <span className="text-emerald-400 font-bold">{deletingCategory.name}</span> không? Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold uppercase transition-all"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black uppercase transition-all shadow-lg shadow-rose-500/20"
              >
                Xóa Ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
