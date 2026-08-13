import React, { useState, useEffect } from 'react';
import { Settings, Save, Store, Phone, Mail, MapPin } from 'lucide-react';
import { api } from '../../services/api';

export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    storeName: 'Hoàng Phúc Store - Giày Bóng Đá Chính Hãng',
    hotline: '0901 234 567',
    email: 'hotro@hoangphucstore.vn',
    address: '350 Lê Văn Sỹ, Phường 14, Quận 3, TP. Hồ Chí Minh',
    freeshipThreshold: 2000000,
    shippingFee: 30000,
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getSettings().then(res => {
      if (res.success && res.data) setSettings(res.data);
    }).catch(e => console.error(e));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings(settings);
      alert('Cấu hình hệ thống cửa hàng đã được lưu thành công!');
    } catch (err: any) {
      alert(err.message || 'Chưa thể lưu cấu hình');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
          CẤU HÌNH HỆ THỐNG CỬA HÀNG
        </h1>
        <p className="text-xs text-slate-400">Thay đổi thông tin liên hệ, ngưỡng freeship và chính sách bán hàng</p>
      </div>

      <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
        <div>
          <label className="block font-bold text-slate-300 mb-1">Tên Cửa Hàng Hiển Thị *</label>
          <input
            type="text"
            required
            value={settings.storeName}
            onChange={e => setSettings({ ...settings, storeName: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-300 mb-1">Hotline CSKH *</label>
          <input
            type="text"
            required
            value={settings.hotline}
            onChange={e => setSettings({ ...settings, hotline: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-300 mb-1">Email Phản Hồi *</label>
          <input
            type="email"
            required
            value={settings.email}
            onChange={e => setSettings({ ...settings, email: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-300 mb-1">Địa Chỉ Showroom Chính *</label>
          <input
            type="text"
            required
            value={settings.address}
            onChange={e => setSettings({ ...settings, address: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block font-bold text-slate-300 mb-1">Ngưỡng Freeship (VND)</label>
            <input
              type="number"
              value={settings.freeshipThreshold}
              onChange={e => setSettings({ ...settings, freeshipThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Phí Ship Mặc Định (VND)</label>
            <input
              type="number"
              value={settings.shippingFee}
              onChange={e => setSettings({ ...settings, shippingFee: Number(e.target.value) })}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2"
        >
          <Save size={16} />
          <span>{saving ? 'Đang Lưu...' : 'Lưu Cấu Hình Cửa Hàng'}</span>
        </button>
      </form>
    </div>
  );
};
