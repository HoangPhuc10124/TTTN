import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center max-w-3xl mx-auto space-y-2">
        <h1 className="text-2xl sm:text-4xl font-black uppercase text-white font-mono">
          LIÊN HỆ <span className="text-emerald-400">HOÀNG PHÚC STORE</span>
        </h1>
        <p className="text-xs text-slate-400">
          Tư vấn chọn size giày bóng đá, đinh TF/FG, hỗ trợ đổi trả và chính sách bảo hành hỏa tốc.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Store Info */}
        <div className="bg-slate-900/80 p-8 rounded-3xl border border-slate-800 space-y-6">
          <h3 className="text-base font-black uppercase text-white font-mono border-b border-slate-800 pb-3">
            HỆ THỐNG CỬA HÀNG GIÀY BÓNG ĐÁ
          </h3>

          <div className="space-y-4 text-xs text-slate-300">
            <div className="flex items-start gap-3">
              <MapPin className="text-emerald-400 shrink-0 mt-0.5" size={18} />
              <div>
                <strong className="text-white block">Địa chỉ Showroom:</strong>
                <span>350 Lê Văn Sỹ, Phường 14, Quận 3, TP. Hồ Chí Minh</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="text-emerald-400 shrink-0 mt-0.5" size={18} />
              <div>
                <strong className="text-white block">Hotline đặt hàng & Đổi size:</strong>
                <span className="text-emerald-400 font-bold text-sm">0901 234 567</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="text-emerald-400 shrink-0 mt-0.5" size={18} />
              <div>
                <strong className="text-white block">Email phản hồi:</strong>
                <span>hotro@hoangphucstore.vn</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="text-emerald-400 shrink-0 mt-0.5" size={18} />
              <div>
                <strong className="text-white block">Giờ mở cửa:</strong>
                <span>8:30 - 21:30 (Tất cả các ngày trong tuần)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-slate-900/80 p-8 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-black uppercase text-white font-mono border-b border-slate-800 pb-3">
            GỬI YÊU CẦU TƯ VẤN TRỰC TIẾP
          </h3>

          {sent ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle size={40} className="text-emerald-400 mx-auto" />
              <p className="font-bold text-white text-sm">Gửi tin nhắn thành công!</p>
              <p className="text-xs text-slate-400">Đội ngũ CSKH Hoàng Phúc Store sẽ liên hệ lại qua điện thoại trong vòng 15 phút.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Họ & Tên *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Số Điện Thoại *</label>
                <input
                  type="tel"
                  required
                  placeholder="0901234567"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Nội Dung Cần Tư Vấn *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Nhập tên mẫu giày hoặc size cần tư vấn..."
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase text-xs rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Send size={16} /> Gửi Tin Nhắn Cho Shop
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
