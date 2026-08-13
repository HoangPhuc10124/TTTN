import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Image as ImageIcon } from 'lucide-react';
import { api } from '../../services/api';
import { Banner } from '../../types';
import { ImageUploader } from '../../components/ImageUploader';

export const AdminBanners: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState({
    title: 'NIKE MERCURIAL VAPOR 16',
    subtitle: 'KỶ NGUYÊN TỐC ĐỘ MỚI CÙNG ĐỆM AIR ZOOM',
    image: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=1600&auto=format&fit=crop&q=80',
    link: '/shop?brand=nike',
    buttonText: 'Khám Phá Ngay',
  });

  useEffect(() => { loadBanners(); }, []);

  const loadBanners = async () => {
    try {
      const res = await api.getAllBanners();
      if (res.success) setBanners(res.data);
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createBanner(form);
      loadBanners();
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xóa banner này?')) return;
    try { await api.deleteBanner(id); loadBanners(); } catch (err: any) { alert(err.message); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
          QUẢN LÝ BANNER SLIDER TRANG CHỦ ({banners.length})
        </h1>
        <p className="text-xs text-slate-400">Thay đổi hình ảnh quảng cáo các BST giày bóng đá mới</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 text-xs h-fit">
          <h3 className="font-bold text-sm uppercase text-white font-mono">THÊM BANNER TRANG CHỦ</h3>

          <div>
            <label className="block font-semibold mb-1">Tiêu Đề Banner *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Phụ Đề (Subtitle)</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={e => setForm({ ...form, subtitle: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div>
            <ImageUploader
              label="Ảnh Banner Quảng Cáo (16:9)"
              value={form.image}
              onChange={url => setForm({ ...form, image: url })}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Đường Dẫn Chuyển Hướng (Link)</label>
            <input
              type="text"
              value={form.link}
              onChange={e => setForm({ ...form, link: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase rounded-xl">
            Tạo Banner Mới
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          {banners.map(b => (
            <div key={b.id} className="p-4 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center gap-4">
              <img src={b.image} alt={b.title} className="w-full sm:w-48 h-28 object-cover rounded-2xl bg-slate-950 border border-slate-800 shrink-0" />
              <div className="flex-1 space-y-1 text-xs">
                <h4 className="font-bold text-white uppercase text-sm">{b.title}</h4>
                <p className="text-slate-400">{b.subtitle}</p>
                <p className="text-emerald-400 font-mono text-[10px]">{b.link}</p>
              </div>
              <button onClick={() => handleDelete(b.id)} className="p-2 bg-slate-800 text-rose-400 rounded-xl"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
