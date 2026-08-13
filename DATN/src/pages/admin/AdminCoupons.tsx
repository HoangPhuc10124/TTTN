import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Ticket } from 'lucide-react';
import { api } from '../../services/api';
import { Coupon } from '../../types';

export const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState({
    code: 'SOCCER100K',
    discountType: 'FIXED_AMOUNT',
    discountValue: 100000,
    minOrderValue: 1000000,
    maxDiscount: 100000,
  });

  useEffect(() => { loadCoupons(); }, []);

  const loadCoupons = async () => {
    try {
      const res = await api.getCoupons();
      if (res.success) setCoupons(res.data);
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCoupon(form);
      setForm({ code: '', discountType: 'FIXED_AMOUNT', discountValue: 50000, minOrderValue: 500000, maxDiscount: 50000 });
      loadCoupons();
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xóa mã giảm giá này?')) return;
    try { await api.deleteCoupon(id); loadCoupons(); } catch (err: any) { alert(err.message); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
          QUẢN LÝ MÃ GIẢM GIÁ (COUPONS & DEALS)
        </h1>
        <p className="text-xs text-slate-400">Tạo mã ưu đãi trực tiếp cho khách mua giày bóng đá</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4 text-xs h-fit">
          <h3 className="font-bold text-sm uppercase text-white font-mono">TẠO MÃ KHUYẾN MÃI MỚI</h3>

          <div>
            <label className="block font-semibold mb-1">Mã Giảm Giá (Code) *</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono uppercase outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Loại Giảm Giá</label>
            <select
              value={form.discountType}
              onChange={e => setForm({ ...form, discountType: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            >
              <option value="FIXED_AMOUNT">Giảm Tiền Cố Định (VND)</option>
              <option value="PERCENTAGE">Giảm Theo Phần Trăm (%)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Giá Trị Giảm Giá *</label>
            <input
              type="number"
              required
              value={form.discountValue}
              onChange={e => setForm({ ...form, discountValue: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Đơn Hàng Tối Thiểu Áp Dụng (VND)</label>
            <input
              type="number"
              value={form.minOrderValue}
              onChange={e => setForm({ ...form, minOrderValue: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <button type="submit" className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase rounded-xl">
            Tạo Mã Ưu Đãi
          </button>
        </form>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-4">Mã Code</th>
                <th className="p-4">Mức Giảm</th>
                <th className="p-4">Đơn Tối Thiểu</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {coupons.map(c => (
                <tr key={c.id} className="hover:bg-slate-800/40">
                  <td className="p-4 font-mono font-bold text-emerald-400 uppercase">{c.code}</td>
                  <td className="p-4 font-black text-white">
                    {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : `${c.discountValue.toLocaleString('vi-VN')} đ`}
                  </td>
                  <td className="p-4 text-slate-300">{(c.minOrderValue || 0).toLocaleString('vi-VN')} đ</td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDelete(c.id)} className="p-2 bg-slate-800 text-rose-400 rounded-lg"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
