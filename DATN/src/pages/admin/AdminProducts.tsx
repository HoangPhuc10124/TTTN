import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Upload, X, Check, ShoppingBag, Eye } from 'lucide-react';
import { api } from '../../services/api';
import { Product, Category, Brand } from '../../types';
import { ImageUploader } from '../../components/ImageUploader';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    brandId: '',
    categoryId: '',
    price: 0,
    salePrice: 0,
    stock: 20,
    images: [] as string[],
    primaryImage: '',
    description: '',
    specifications: '',
    isNew: true,
    isBest: false,
    isSale: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        api.getProducts({ limit: '100' }),
        api.getCategories(),
        api.getBrands()
      ]);
      if (prodRes.success) setProducts(prodRes.data);
      if (catRes.success) setCategories(catRes.data);
      if (brandRes.success) setBrands(brandRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (prod?: Product) => {
    if (prod) {
      setEditingId(prod.id);
      const initialImages = prod.images && prod.images.length > 0
        ? prod.images
        : [prod.primaryImage || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'];

      setForm({
        name: prod.name,
        sku: prod.sku,
        brandId: prod.brandId,
        categoryId: prod.categoryId,
        price: prod.price,
        salePrice: prod.salePrice || 0,
        stock: prod.stock,
        images: initialImages,
        primaryImage: initialImages[0] || prod.primaryImage || '',
        description: prod.description,
        specifications: typeof prod.specifications === 'string' ? prod.specifications : JSON.stringify(prod.specifications),
        isNew: prod.isNew || false,
        isBest: prod.isBest || false,
        isSale: prod.isSale || false,
      });
    } else {
      setEditingId(null);
      const defaultImg = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80';
      setForm({
        name: '',
        sku: 'SKU-' + Date.now().toString().slice(-6),
        brandId: brands[0]?.id || '',
        categoryId: categories[0]?.id || '',
        price: 2500000,
        salePrice: 0,
        stock: 30,
        images: [defaultImg, '', ''],
        primaryImage: defaultImg,
        description: 'Mẫu giày bóng đá đinh cao cấp chính hãng.',
        specifications: 'Đế đinh: TF / FG\nChất liệu: Da tổng hợp / Flyknit\nForm chân: Bè & Thon',
        isNew: true,
        isBest: false,
        isSale: false,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const validImages = form.images.filter(img => img.trim() !== '');
      const finalImages = validImages.length > 0 ? validImages : ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'];

      const payload = {
        ...form,
        primaryImage: finalImages[0],
        images: finalImages
      };
      if (editingId) {
        await api.updateProduct(editingId, payload);
      } else {
        await api.createProduct(payload);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Chưa thể lưu thông tin sản phẩm');
    }
  };

  const confirmDelete = async () => {
    if (!deletingProduct) return;
    try {
      await api.deleteProduct(deletingProduct.id);
      setDeletingProduct(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Không thể xóa sản phẩm');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
            QUẢN LÝ KHO GIÀY BÓNG ĐÁ ({products.length})
          </h1>
          <p className="text-xs text-slate-400">Thêm, sửa, xóa các mẫu giày đinh Nike, Adidas, Mizuno, Kamito...</p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase rounded-2xl flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <Plus size={16} /> Thêm Giày Mới
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <input
          type="text"
          placeholder="Tìm tên mẫu giày hoặc SKU..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
        />
        <Search size={16} className="absolute left-3 top-3 text-slate-500" />
      </div>

      {/* Products Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-4">Mẫu Giày</th>
                <th className="p-4">Mã SKU</th>
                <th className="p-4">Thương Hiệu</th>
                <th className="p-4">Mặt Sân</th>
                <th className="p-4">Giá Niêm Yết</th>
                <th className="p-4">Tồn Kho</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.map(p => (
                <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <img src={p.primaryImage} alt={p.name} className="w-12 h-12 object-cover rounded-xl bg-slate-950 border border-slate-800" />
                    <div>
                      <p className="font-bold text-white uppercase line-clamp-1">{p.name}</p>
                      <div className="flex gap-1 mt-0.5">
                        {p.isNew && <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-bold">NEW</span>}
                        {p.isBest && <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.2 rounded font-bold">HOT</span>}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono font-bold text-slate-300">{p.sku}</td>
                  <td className="p-4 text-emerald-400 font-bold uppercase">{p.brandName || 'Chính hãng'}</td>
                  <td className="p-4 text-slate-300">{p.categoryName || 'Tất cả'}</td>
                  <td className="p-4 font-black text-white">{p.price.toLocaleString('vi-VN')} đ</td>
                  <td className="p-4 font-bold text-emerald-400">{p.stock} đôi</td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => handleOpenModal(p)} className="p-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => setDeletingProduct(p)} className="p-2 bg-slate-800 hover:bg-rose-500/20 text-rose-400 rounded-lg">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Edit / Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white space-y-4 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X size={20} />
            </button>

            <h3 className="text-lg font-black uppercase text-white font-mono">
              {editingId ? 'CẬP NHẬT MẪU GIÀY' : 'THÊM MẪU GIÀY BÓNG ĐÁ MỚI'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Tên Giày *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Mã SKU *</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={e => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Thương Hiệu</label>
                  <select
                    value={form.brandId}
                    onChange={e => setForm({ ...form, brandId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  >
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Mặt Sân (Danh mục)</label>
                  <select
                    value={form.categoryId}
                    onChange={e => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Giá Bán Niêm Yết (VND) *</label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Giá Khuyến Mãi (Nếu có)</label>
                  <input
                    type="number"
                    value={form.salePrice}
                    onChange={e => setForm({ ...form, salePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Số Lượng Tồn Kho</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={e => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                  />
                </div>

              {/* Gallery & Multiple Images Section */}
              <div className="col-span-2 border-t border-b border-slate-800/80 py-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold uppercase text-emerald-400 font-mono tracking-wider flex items-center gap-1.5">
                      Bộ Sưu Tập Hình Ảnh Sản Phẩm ({form.images.length} ảnh)
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Ảnh đầu tiên (#1) dùng làm ảnh đại diện. Thêm các ảnh #2, #3 để khách hàng tham khảo thêm góc nhìn.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, images: [...form.images, ''] })}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-xl font-bold text-xs flex items-center gap-1 border border-slate-700/60 self-start sm:self-center"
                  >
                    <Plus size={14} /> Thêm Ảnh Phụ
                  </button>
                </div>

                <div className="space-y-3">
                  {form.images.map((imgUrl, index) => (
                    <div key={index} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shrink-0 flex items-center justify-center">
                        {imgUrl ? (
                          <img src={imgUrl} alt={`Ảnh ${index + 1}`} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-slate-500 font-mono">Chưa có ảnh</span>
                        )}
                        <span className="absolute top-1 left-1 bg-emerald-500 text-slate-950 font-black text-[9px] px-1 rounded">
                          #{index + 1}
                        </span>
                      </div>

                      <div className="flex-1 w-full">
                        <ImageUploader
                          label={index === 0 ? "Ảnh #1 - Ảnh Đại Diện Chính *" : `Ảnh Phụ #${index + 1} (Góc nhìn ${index + 1})`}
                          value={imgUrl}
                          onChange={url => {
                            const updated = [...form.images];
                            updated[index] = url;
                            setForm({
                              ...form,
                              images: updated,
                              primaryImage: updated[0] || url,
                            });
                          }}
                        />
                      </div>

                      {form.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = form.images.filter((_, i) => i !== index);
                            setForm({
                              ...form,
                              images: updated,
                              primaryImage: updated[0] || '',
                            });
                          }}
                          className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl transition-all self-end sm:self-center shrink-0"
                          title="Xóa ảnh này"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Mô Tả Sản Phẩm</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isNew} onChange={e => setForm({ ...form, isNew: e.target.checked })} />
                  <span>Hàng Mới Về</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isBest} onChange={e => setForm({ ...form, isBest: e.target.checked })} />
                  <span>Hot Bestseller</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase rounded-xl transition-all"
              >
                Lưu Sản Phẩm Vào Hệ Thống
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-sm w-full space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
              <Trash2 size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase font-mono">Xóa Mẫu Giày này?</h3>
              <p className="text-xs text-slate-400 mt-1">Xóa sản phẩm <span className="text-emerald-400 font-bold">{deletingProduct.name}</span>?</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setDeletingProduct(null)} className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold uppercase">Hủy</button>
              <button onClick={confirmDelete} className="flex-1 py-2 bg-rose-500 text-white rounded-xl text-xs font-black uppercase">Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
