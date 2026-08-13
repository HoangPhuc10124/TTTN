import React, { useState } from 'react';
import { X, Ruler, Footprints, CheckCircle, HelpCircle, ShieldAlert, Sparkles, ChevronRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBrand?: string;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose, defaultBrand = 'Nike' }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [activeBrand, setActiveBrand] = useState<string>(defaultBrand);
  const [footLength, setFootLength] = useState<string>('25.5');
  const [footWidthType, setFootWidthType] = useState<'normal' | 'wide'>('wide');

  if (!isOpen) return null;

  // Size chart data per brand
  const sizeCharts: Record<string, Array<{ cm: string; eur: string; us: string; uk: string; note: string }>> = {
    Nike: [
      { cm: '23.5 cm', eur: '38', us: '5.5', uk: '5.0', note: 'Phù hợp chân 22.5 - 23.0cm' },
      { cm: '24.0 cm', eur: '38.5 / 39', us: '6.0 / 6.5', uk: '5.5 / 6.0', note: 'Phù hợp chân 23.0 - 23.5cm' },
      { cm: '24.5 cm', eur: '39', us: '6.5', uk: '6.0', note: 'Phù hợp chân 23.5 - 24.0cm' },
      { cm: '25.0 cm', eur: '40', us: '7.0', uk: '6.0', note: 'Phù hợp chân 24.0 - 24.5cm' },
      { cm: '25.5 cm', eur: '40.5 / 41', us: '7.5 / 8.0', uk: '6.5 / 7.0', note: 'Phù hợp chân 24.5 - 25.0cm' },
      { cm: '26.0 cm', eur: '41', us: '8.0', uk: '7.0', note: 'Phù hợp chân 25.0 - 25.5cm' },
      { cm: '26.5 cm', eur: '42', us: '8.5', uk: '7.5', note: 'Phù hợp chân 25.5 - 26.0cm' },
      { cm: '27.0 cm', eur: '42.5 / 43', us: '9.0 / 9.5', uk: '8.0 / 8.5', note: 'Phù hợp chân 26.0 - 26.5cm' },
      { cm: '27.5 cm', eur: '43', us: '9.5', uk: '8.5', note: 'Phù hợp chân 26.5 - 27.0cm' },
      { cm: '28.0 cm', eur: '44', us: '10.0', uk: '9.0', note: 'Phù hợp chân 27.0 - 27.5cm' },
    ],
    Adidas: [
      { cm: '23.5 cm', eur: '38 2/3', us: '5.5', uk: '5.0', note: 'Chuẩn size Adidas' },
      { cm: '24.0 cm', eur: '39 1/3', us: '6.0', uk: '5.5', note: 'Chuẩn size Adidas' },
      { cm: '24.5 cm', eur: '40', us: '6.5', uk: '6.0', note: 'Chuẩn size Adidas' },
      { cm: '25.0 cm', eur: '40 2/3', us: '7.0', uk: '6.5', note: 'Chuẩn size Adidas' },
      { cm: '25.5 cm', eur: '41 1/3', us: '7.5', uk: '7.0', note: 'Chuẩn size Adidas' },
      { cm: '26.0 cm', eur: '42', us: '8.0', uk: '7.5', note: 'Chuẩn size Adidas' },
      { cm: '26.5 cm', eur: '42 2/3', us: '8.5', uk: '8.0', note: 'Chuẩn size Adidas' },
      { cm: '27.0 cm', eur: '43 1/3', us: '9.0', uk: '8.5', note: 'Chuẩn size Adidas' },
      { cm: '27.5 cm', eur: '44', us: '9.5', uk: '9.0', note: 'Chuẩn size Adidas' },
      { cm: '28.0 cm', eur: '44 2/3', us: '10.0', uk: '9.5', note: 'Chuẩn size Adidas' },
    ],
    Mizuno: [
      { cm: '24.0 cm', eur: '38.5', us: '6.0', uk: '5.0', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '24.5 cm', eur: '39', us: '6.5', uk: '5.5', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '25.0 cm', eur: '39.5 / 40', us: '7.0', uk: '6.0', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '25.5 cm', eur: '40', us: '7.5', uk: '6.5', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '26.0 cm', eur: '40.5 / 41', us: '8.0', uk: '7.0', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '26.5 cm', eur: '41', us: '8.5', uk: '7.5', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '27.0 cm', eur: '42', us: '9.0', uk: '8.0', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '27.5 cm', eur: '42.5 / 43', us: '9.5', uk: '8.5', note: 'Form rộng bè đặc trị chân Việt' },
      { cm: '28.0 cm', eur: '43 / 44', us: '10.0', uk: '9.0', note: 'Form rộng bè đặc trị chân Việt' },
    ],
    Kamito: [
      { cm: '23.5 cm', eur: '38', us: '5.5', uk: '5.0', note: 'Da KA-Fiber Ultra ôm phom cực êm' },
      { cm: '24.0 cm', eur: '39', us: '6.0', uk: '5.5', note: 'Da KA-Fiber Ultra ôm phom cực êm' },
      { cm: '24.5 cm', eur: '40', us: '6.5', uk: '6.0', note: 'Da KA-Fiber Ultra ôm phom cực êm' },
      { cm: '25.0 cm', eur: '41', us: '7.0', uk: '6.5', note: 'Da KA-Fiber Ultra ôm phom cực êm' },
      { cm: '25.5 cm', eur: '42', us: '7.5', uk: '7.0', note: 'Da KA-Fiber Ultra ôm phom cực êm' },
      { cm: '26.0 cm', eur: '43', us: '8.0', uk: '7.5', note: 'Da KA-Fiber Ultra ôm phom cực êm' },
      { cm: '26.5 cm', eur: '44', us: '8.5', uk: '8.0', note: 'Da KA-Fiber Ultra ôm phom cực êm' },
    ],
    Puma: [
      { cm: '24.0 cm', eur: '38.5', us: '6.5', uk: '5.5', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '24.5 cm', eur: '39', us: '7.0', uk: '6.0', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '25.0 cm', eur: '40', us: '7.5', uk: '6.5', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '25.5 cm', eur: '40.5 / 41', us: '8.0', uk: '7.0', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '26.0 cm', eur: '41', us: '8.5', uk: '7.5', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '26.5 cm', eur: '42', us: '9.0', uk: '8.0', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '27.0 cm', eur: '42.5 / 43', us: '9.5', uk: '8.5', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '27.5 cm', eur: '43', us: '10.0', uk: '9.0', note: 'Form linh hoạt (Future/Ultra)' },
      { cm: '28.0 cm', eur: '44', us: '10.5', uk: '9.5', note: 'Form linh hoạt (Future/Ultra)' },
    ]
  };

  // Calculator logic
  const calculateSuggestedSize = () => {
    const cm = parseFloat(footLength);
    if (isNaN(cm) || cm < 18 || cm > 33) {
      return { sizeEur: '--', recommendation: 'Vui lòng nhập chiều dài bàn chân hợp lệ (từ 20 đến 32 cm).' };
    }

    // Add buffer: +0.5cm for normal, +1.0cm for wide feet
    const targetCm = cm + (footWidthType === 'wide' ? 1.0 : 0.5);

    let eur = '40';
    if (targetCm <= 23.8) eur = '38';
    else if (targetCm <= 24.3) eur = '39';
    else if (targetCm <= 24.8) eur = '39.5 / 40';
    else if (targetCm <= 25.3) eur = '40';
    else if (targetCm <= 25.8) eur = '40.5 / 41';
    else if (targetCm <= 26.3) eur = '41';
    else if (targetCm <= 26.8) eur = '42';
    else if (targetCm <= 27.3) eur = '42.5 / 43';
    else if (targetCm <= 27.8) eur = '43';
    else if (targetCm <= 28.5) eur = '44';
    else eur = '45';

    let recText = '';
    if (footWidthType === 'wide') {
      recText = `Bàn chân BÈ / MU DÀY: Đã cộng dư 1.0cm (tổng chiều dài tính size: ${targetCm.toFixed(1)} cm). Khuyên dùng phom rộng như Mizuno Morelia, Kamito TA11 hoặc Puma Future.`;
    } else {
      recText = `Bàn chân THON / TIÊU CHUẨN: Đã cộng dư 0.5cm hãm đà (tổng chiều dài tính size: ${targetCm.toFixed(1)} cm). Phù hợp với mọi dòng Nike Mercurial, Adidas F50, Puma Ultra.`;
    }

    return { sizeEur: eur, recommendation: recText };
  };

  const calcResult = calculateSuggestedSize();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className={`relative w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden my-auto ${
        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        {/* Header Modal */}
        <div className={`p-5 sm:p-6 border-b flex items-center justify-between ${
          isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl">
              <Ruler size={22} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight font-mono flex items-center gap-2">
                BẢNG CHỌN SIZE GIÀY BÓNG ĐÁ CHUẨN XÁC
              </h2>
              <p className="text-xs text-slate-400">Đo chân chuẩn nhà - Chọn đúng size 100% không lo đổi trả</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content Scrollable Area */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">

          {/* Interactive Calculator Section */}
          <div className={`p-5 rounded-3xl border ${
            isDark ? 'bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-emerald-500/30' : 'bg-emerald-50/60 border-emerald-200'
          }`}>
            <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-400 mb-3 tracking-wider">
              <Sparkles size={16} />
              <span>CÔNG CỤ TÍNH SIZE THÔNG MINH TỰ ĐỘNG</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Inputs */}
              <div className="sm:col-span-7 space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">1. Nhập chiều dài bàn chân của bạn (CM):</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="18"
                      max="33"
                      value={footLength}
                      onChange={e => setFootLength(e.target.value)}
                      className={`w-full pl-3.5 pr-12 py-2.5 rounded-xl font-mono text-sm font-bold border outline-none ${
                        isDark ? 'bg-slate-900 border-slate-700 focus:border-emerald-500 text-white' : 'bg-white border-slate-300 focus:border-emerald-500 text-slate-900'
                      }`}
                    />
                    <span className="absolute right-3.5 top-2.5 font-bold text-xs text-slate-400">CM</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">2. Đặc điểm phom bàn chân:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFootWidthType('normal')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-left flex items-center justify-between ${
                        footWidthType === 'normal'
                          ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-black shadow-md'
                          : (isDark ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-white border-slate-200 text-slate-800')
                      }`}
                    >
                      <span>Chân Thon / Bình Thường</span>
                      {footWidthType === 'normal' && <CheckCircle size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setFootWidthType('wide')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-left flex items-center justify-between ${
                        footWidthType === 'wide'
                          ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-black shadow-md'
                          : (isDark ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-white border-slate-200 text-slate-800')
                      }`}
                    >
                      <span>Chân Bè / Mu Bàn Chân Dày</span>
                      {footWidthType === 'wide' && <CheckCircle size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Output Result Card */}
              <div className={`sm:col-span-5 p-4 rounded-2xl border text-center space-y-2 ${
                isDark ? 'bg-slate-950 border-emerald-500/40' : 'bg-white border-emerald-300 shadow-md'
              }`}>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">SIZE GỢI Ý CHUẨN ĐÁ PHỦI</span>
                <div className="text-3xl font-black font-mono text-emerald-400 tracking-tight">
                  EUR {calcResult.sizeEur}
                </div>
                <p className="text-[11px] text-slate-400 leading-snug px-1">
                  {calcResult.recommendation}
                </p>
              </div>
            </div>
          </div>

          {/* Brand Tabs Size Charts */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black uppercase text-slate-300 font-mono flex items-center gap-2">
                <Footprints size={16} className="text-emerald-400" />
                BẢNG QUY ĐỔI SIZE THEO THƯƠNG HIỆU
              </h3>
            </div>

            {/* Brand Tab Selector */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {['Nike', 'Adidas', 'Mizuno', 'Kamito', 'Puma'].map(b => (
                <button
                  key={b}
                  onClick={() => setActiveBrand(b)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all border ${
                    activeBrand === b
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg scale-105'
                      : (isDark ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200')
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

            {/* Table */}
            <div className={`mt-3 rounded-2xl border overflow-hidden ${
              isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-white'
            }`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`text-[10px] uppercase font-bold tracking-wider border-b ${
                    isDark ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}>
                    <tr>
                      <th className="py-3 px-4">Chiều Dài Chân</th>
                      <th className="py-3 px-4 font-black text-emerald-400">Size EUR (VN)</th>
                      <th className="py-3 px-4">Size US</th>
                      <th className="py-3 px-4">Size UK</th>
                      <th className="py-3 px-4">Đánh Giá Phom</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y font-mono ${
                    isDark ? 'divide-slate-800/60 text-slate-300' : 'divide-slate-100 text-slate-800'
                  }`}>
                    {(sizeCharts[activeBrand] || sizeCharts.Nike).map((row, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? (isDark ? 'bg-slate-900/40' : 'bg-slate-50/50') : ''}>
                        <td className="py-2.5 px-4 font-bold">{row.cm}</td>
                        <td className="py-2.5 px-4 font-black text-emerald-400 text-sm">{row.eur}</td>
                        <td className="py-2.5 px-4 text-slate-400">{row.us}</td>
                        <td className="py-2.5 px-4 text-slate-400">{row.uk}</td>
                        <td className="py-2.5 px-4 font-sans text-[11px] text-slate-400">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 3 Step Measurement Guide */}
          <div className={`p-5 rounded-3xl border space-y-3 ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <h4 className="text-xs font-black uppercase text-emerald-400 font-mono flex items-center gap-2">
              <Ruler size={16} />
              HƯỚNG DẪN 3 BƯỚC ĐO CHÂN CHUẨN TẠI NHÀ
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className={`p-3.5 rounded-2xl border space-y-1.5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center">1</span>
                <h5 className="font-bold text-white">Bước 1: Chuẩn bị & Đo</h5>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Đặt 1 tờ giấy A4 lên sàn sát chân tường. Xỏ tất thi đấu, đặt gót chân chạm nhẹ vào tường và đứng thẳng.
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border space-y-1.5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center">2</span>
                <h5 className="font-bold text-white">Bước 2: Đánh dấu điểm dài nhất</h5>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Dùng bút vạch 1 đường vuông góc tại điểm ngón chân dài nhất (thường là ngón cái hoặc trỏ). Dùng thước đo chính xác đến mm (CM).
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border space-y-1.5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center">3</span>
                <h5 className="font-bold text-white">Bước 3: Tính cộng hãm đà</h5>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  • <strong>Chân thon:</strong> Chiều dài đo + 0.5cm<br />
                  • <strong>Chân bè / Mu dày:</strong> Chiều dài đo + 1.0cm để tránh thốn ngón và đau mạn bàn chân.
                </p>
              </div>
            </div>
          </div>

          {/* Guarantees & Hotline */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-emerald-400">
              <ShieldAlert size={18} className="shrink-0" />
              <span><strong>ĐỔI SIZE MIỄN PHÍ TRONG 7 NGÀY:</strong> Nếu xỏ thử tại nhà không vừa, Hoàng Phúc Store hỗ trợ đổi size tận nơi!</span>
            </div>
            <a
              href="tel:0988888888"
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl shrink-0 whitespace-nowrap shadow-lg shadow-emerald-500/20"
            >
              📞 Hotline Tư Vấn: 0988.888.888
            </a>
          </div>

        </div>
      </div>
    </div>
  );
};
