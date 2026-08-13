import React from 'react';
import { Link } from 'react-router-dom';
import { Category } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { handleImageError, DEFAULT_NEWS_IMAGE } from '../../utils/imageUtils';

interface CategoryGridProps {
  categories: Category[];
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ categories }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const displayCats = categories.length > 0 ? categories : [
    { id: 'cat-tf', name: 'Turf (TF)', slug: 'turf-tf', description: 'Đinh dăm TF chuyên dành cho sân cỏ nhân tạo Việt Nam', image: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=600&auto=format&fit=crop&q=80' },
    { id: 'cat-fg', name: 'Firm Ground (FG)', slug: 'firm-ground-fg', description: 'Đinh FG chuẩn sân cỏ tự nhiên cao cấp', image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=600&auto=format&fit=crop&q=80' },
    { id: 'cat-ag', name: 'Artificial Grass (AG)', slug: 'artificial-grass-ag', description: 'Đinh tròn AG bám sân cỏ nhân tạo dày', image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=600&auto=format&fit=crop&q=80' },
    { id: 'cat-ic', name: 'Indoor (IC)', slug: 'indoor-ic', description: 'Đế bằng IC cho thi đấu Futsal & sàn phẳng', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80' },
    { id: 'cat-kids', name: 'Giày Trẻ Em (Kids)', slug: 'kids', description: 'Giày bóng đá chính hãng size trẻ em', image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=600&auto=format&fit=crop&q=80' },
    { id: 'cat-pro', name: 'Chuyên Nghiệp (Pro)', slug: 'professional', description: 'Phiên bản Elite & Pro cao cấp nhất', image: 'https://images.unsplash.com/photo-1520591799316-6b30425429aa?w=600&auto=format&fit=crop&q=80' },
  ];

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className={`text-2xl font-black uppercase tracking-tight font-mono ${
          isDark ? 'text-white' : 'text-slate-900'
        }`}>
          PHÂN LOẠI GIÀY THEO <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>MẶT SÂN THI ĐẤU</span>
        </h2>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Lựa chọn loại đinh giày phù hợp nhất với điều kiện mặt sân của bạn</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {displayCats.map((cat) => (
          <Link
            key={cat.id}
            to={`/shop?category=${cat.slug || cat.id}`}
            className={`group relative rounded-2xl overflow-hidden aspect-[4/5] border transition-all duration-300 shadow-md hover:shadow-xl flex flex-col justify-end p-4 ${
              isDark
                ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/60'
                : 'bg-white border-slate-200 hover:border-emerald-500/80 hover:shadow-emerald-500/10'
            }`}
          >
            <img
              src={cat.image || DEFAULT_NEWS_IMAGE}
              alt={cat.name}
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, DEFAULT_NEWS_IMAGE)}
              className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-110 group-hover:opacity-90 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

            <div className="relative z-10 space-y-1">
              <h3 className="text-xs font-black uppercase text-white group-hover:text-emerald-300 transition-colors">
                {cat.name}
              </h3>
              <p className="text-[10px] text-slate-300 line-clamp-1">{cat.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
