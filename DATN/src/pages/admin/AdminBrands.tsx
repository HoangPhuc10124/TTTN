import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Award } from 'lucide-react';
import { api } from '../../services/api';
import { Brand } from '../../types';
import { ImageUploader } from '../../components/ImageUploader';
import { handleImageError, DEFAULT_NEWS_IMAGE } from '../../utils/imageUtils';

export const AdminBrands: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [form, setForm] = useState({ name: '', slug: '', logo: '', description: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const [deletingBrand, setDeletingBrand] = useState<Brand | null>(null);

  useEffect(() => { loadBrands(); }, []);

  const loadBrands = async () => {
    try {
      const res = await api.getBrands();
      if (res.success) setBrands(res.data);
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.updateBrand(editingId, form);
      else await api.createBrand(form);
      setForm({ name: '', slug: '', logo: '', description: '' });
      setEditingId(null);
      loadBrands();
    } catch (err: any) { alert(err.message || 'Lỗi lưu thương hiệu'); }
  };

  const confirmDelete = async () => {
    if (!deletingBrand) return;
    try {
      await api.deleteBrand(deletingBrand.id);
      setDeletingBrand(null);
      loadBrands();
    } catch (err: any) { alert(err.message || 'Lỗi xóa thương hiệu'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
          THƯƠNG HIỆU GIÀY BÓNG ĐÁ (NIKE, ADIDAS, PUMA, MIZUNO...)
        </h1>
        <p className="text-xs text-slate-400">Quản lý các thương hiệu phân phối chính hãng</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 text-xs h-fit">
          <h3 className="font-bold text-sm uppercase text-white font-mono">
            {editingId ? 'CẬP NHẬT THƯƠNG HIỆU' : 'THÊM THƯƠNG HIỆU MỚI'}
          </h3>

          <div>
            <label className="block font-semibold mb-1">Tên Thương Hiệu *</label>
            <input
              type="text"
              required
              placeholder="Nike, Adidas..."
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div>
            <ImageUploader
              label="Logo Thương Hiệu"
              value={form.logo}
              onChange={url => setForm({ ...form, logo: url })}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Mô Tả Hãng</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase rounded-xl">
            Lưu Thương Hiệu
          </button>
        </form>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-4">Thương Hiệu</th>
                <th className="p-4">Mô Tả</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {brands.map(b => (
                <tr key={b.id} className="hover:bg-slate-800/40">
                  <td className="p-4 font-bold text-white uppercase flex items-center gap-2">
                    {b.logo && (
                      <img
                        src={b.logo}
                        alt={b.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleImageError(e, DEFAULT_NEWS_IMAGE)}
                        className="w-8 h-8 rounded-lg object-contain bg-slate-950 p-1"
                      />
                    )}
                    <span>{b.name}</span>
                  </td>
                  <td className="p-4 text-slate-400 max-w-xs truncate">{b.description}</td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => { setEditingId(b.id); setForm({ name: b.name, slug: b.slug || '', logo: b.logo || '', description: b.description || '' }); }} className="p-2 bg-slate-800 text-emerald-400 rounded-lg"><Edit2 size={14} /></button>
                    <button onClick={() => setDeletingBrand(b)} className="p-2 bg-slate-800 text-rose-400 rounded-lg"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {deletingBrand && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-sm w-full space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
              <Trash2 size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase font-mono">Xóa Thương Hiệu</h3>
              <p className="text-xs text-slate-400 mt-1">Xóa thương hiệu <span className="text-emerald-400 font-bold">{deletingBrand.name}</span>?</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setDeletingBrand(null)} className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold uppercase">Hủy</button>
              <button onClick={confirmDelete} className="flex-1 py-2 bg-rose-500 text-white rounded-xl text-xs font-black uppercase">Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
