import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, Truck, RefreshCw, Award, Send, Ruler } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { SizeGuideModal } from '../common/SizeGuideModal';
import brandLogo from '../../assets/images/hoang_phuc_logo_1785226782899.jpg';

export const Footer: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  return (
    <footer className={`border-t transition-colors ${
      isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-900 border-slate-800 text-slate-300'
    }`}>
      {/* Commitment Bar */}
      <div className={`border-b py-8 px-4 ${
        isDark ? 'border-slate-800/80 bg-emerald-950/20' : 'border-slate-800/80 bg-emerald-950/30'
      }`}>
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/20">
              <ShieldCheck size={24} />
            </div>
            <h4 className="text-xs font-bold text-white uppercase">CAM KẾT CHÍNH HÃNG 100%</h4>
            <p className="text-[11px] text-slate-400 mt-1">Hoàn tiền 200% nếu phát hiện hàng giả hàng nhái</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/20">
              <Truck size={24} />
            </div>
            <h4 className="text-xs font-bold text-white uppercase">GIAO HÀNG HỎA TỐC</h4>
            <p className="text-[11px] text-slate-400 mt-1">Miễn phí ship toàn quốc cho đơn hàng từ 2.000.000đ</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/20">
              <RefreshCw size={24} />
            </div>
            <h4 className="text-xs font-bold text-white uppercase">ĐỔI SIZE DỄ DÀNG</h4>
            <p className="text-[11px] text-slate-400 mt-1">Hỗ trợ đổi size tận nhà trong vòng 7 ngày</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/20">
              <Award size={24} />
            </div>
            <h4 className="text-xs font-bold text-white uppercase">BẢO HÀNH CHUYÊN NGHIỆP</h4>
            <p className="text-[11px] text-slate-400 mt-1">Bảo hành keo chỉ lên đến 6 tháng sử dụng</p>
          </div>
        </div>
      </div>

      {/* Main Footer Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">

          {/* Col 1: Store Intro */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden bg-slate-950 border-2 border-emerald-500/50 flex items-center justify-center p-0.5 shrink-0 shadow-xl shadow-emerald-500/20">
                <img
                  src={brandLogo}
                  alt="Hoàng Phúc Store Logo"
                  className="w-full h-full object-cover rounded-[12px]"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-lg sm:text-xl font-heading font-black uppercase text-white tracking-tight leading-none">HOÀNG PHÚC STORE</span>
                <span className="text-[10px] sm:text-[11px] font-bold text-emerald-400 uppercase mt-1 tracking-wider">GIÀY BÓNG ĐÁ CHÍNH HÃNG</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Hoàng Phúc Store là hệ thống phân phối giày bóng đá chính hãng uy tín số 1 Việt Nam. Chuyên các dòng giày đinh TF sân cỏ nhân tạo, đinh FG sân tự nhiên từ các thương hiệu hàng đầu thế giới: Nike, Adidas, Puma, Mizuno, Kamito, Zocker, Joma...
            </p>
            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2 text-slate-300">
                <MapPin size={16} className="text-emerald-400 shrink-0" />
                350 Lê Văn Sỹ, Phường 14, Quận 3, TP. Hồ Chí Minh
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <Phone size={16} className="text-emerald-400 shrink-0" />
                Hotline: <span className="font-bold text-emerald-400">0901 234 567</span> (8:30 - 21:30)
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <Mail size={16} className="text-emerald-400 shrink-0" />
                Email: hotro@hoangphucstore.vn
              </p>
            </div>
          </div>

          {/* Col 2: Famous Brands */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-emerald-500 pl-2">THƯƠNG HIỆU LỚN</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/shop?brand=nike" className="hover:text-emerald-400 transition-colors">Giày Bóng Đá Nike</Link></li>
              <li><Link to="/shop?brand=adidas" className="hover:text-emerald-400 transition-colors">Giày Bóng Đá Adidas</Link></li>
              <li><Link to="/shop?brand=puma" className="hover:text-emerald-400 transition-colors">Giày Bóng Đá Puma</Link></li>
              <li><Link to="/shop?brand=mizuno" className="hover:text-emerald-400 transition-colors">Giày Bóng Đá Mizuno</Link></li>
              <li><Link to="/shop?brand=kamito" className="hover:text-emerald-400 transition-colors">Giày Bóng Đá Kamito</Link></li>
              <li><Link to="/shop?brand=zocker" className="hover:text-emerald-400 transition-colors">Giày Bóng Đá Zocker</Link></li>
              <li><Link to="/shop?brand=joma" className="hover:text-emerald-400 transition-colors">Giày Futsal Joma</Link></li>
            </ul>
          </div>

          {/* Col 3: Categories & Guides */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-emerald-500 pl-2">DANH MỤC & TƯ VẤN</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/shop?category=turf-tf" className="hover:text-emerald-400 transition-colors">Đinh Dăm TF (Sân Cỏ Nhân Tạo)</Link></li>
              <li><Link to="/shop?category=firm-ground-fg" className="hover:text-emerald-400 transition-colors">Đinh Cao FG (Sân Cỏ Tự Nhiên)</Link></li>
              <li><Link to="/shop?category=artificial-grass-ag" className="hover:text-emerald-400 transition-colors">Đinh Tròn AG (Sân Cỏ Nhân Tạo)</Link></li>
              <li><Link to="/shop?category=indoor-ic" className="hover:text-emerald-400 transition-colors">Đế Bằng IC (Sàn Futsal / Trong Nhà)</Link></li>
              <li><Link to="/news" className="hover:text-emerald-400 transition-colors">Bài Viết Tư Vẫn Chọn Giày</Link></li>
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-emerald-500 pl-2">NHẬN TƯ VẤN & DEALS</h4>
            <p className="text-xs text-slate-400 mb-3">Đăng ký email để nhận mã giảm giá 100k và thông báo mẫu giày mới nhất.</p>
            <form onSubmit={e => { e.preventDefault(); alert('Cảm ơn bạn đã đăng ký nhận tin!'); }} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Nhập email của bạn..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:border-emerald-500 outline-none"
                />
              </div>
              <button type="submit" className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase rounded-xl transition-all flex items-center justify-center gap-2">
                <Send size={14} />
                Đăng Ký Ngay
              </button>
            </form>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-6 border-t border-slate-800 text-center text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Hoàng Phúc Store - Giày Bóng Đá Chính Hãng. Designed for Football Enthusiasts.</p>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span>Chấp nhận thanh toán:</span>
            <span className="px-2 py-0.5 bg-slate-800 rounded text-slate-300 font-mono text-[10px]">COD</span>
            <span className="px-2 py-0.5 bg-slate-800 rounded text-emerald-400 font-mono text-[10px]">BANK QR</span>
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
    </footer>
  );
};
