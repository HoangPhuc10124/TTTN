import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  User, Package, Heart, LogOut, MapPin, Phone, Mail, ShieldCheck,
  Search, CheckCircle2, Clock, Truck, XCircle, Printer, RefreshCw,
  Tag, Eye, Copy, Check, ChevronRight, AlertCircle, Sparkles, Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import { Order, Product, Coupon } from '../../types';
import { ProductCard } from '../../components/client/ProductCard';
import { VIETNAM_PROVINCES } from '../../data/vietnamLocations';

export const AccountPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout, updateProfile, login, register } = useAuth();
  const { wishlistIds } = useWishlist();
  const { addToCart } = useCart();
  const { theme } = useTheme();

  const isDark = theme === 'dark';

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  // Status Filter for Orders
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');

  // Order Details Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Cancel Order Modal & Processing State
  const [cancelConfirmOrder, setCancelConfirmOrder] = useState<Order | null>(null);
  const [cancelingOrder, setCancelingOrder] = useState(false);
  const [cancelToast, setCancelToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Guest Order Tracking State
  const [trackQuery, setTrackQuery] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackedOrders, setTrackedOrders] = useState<Order[] | null>(null);
  const [trackError, setTrackError] = useState('');

  // Guest Auth Tab State
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Profile Form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    avatar: user?.avatar || ''
  });
  const [profileCity, setProfileCity] = useState<string>('TP. Hồ Chí Minh');
  const [profileDistrict, setProfileDistrict] = useState<string>('Quận 1');
  const [profileDetailAddress, setProfileDetailAddress] = useState<string>('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (user && (user.role === 'ADMIN' || user.role === 'SUPERADMIN' || user.role === 'EDITOR')) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        avatar: user.avatar || ''
      });

      if (user.address) {
        const matchProv = VIETNAM_PROVINCES.find(p => user.address.toLowerCase().includes(p.name.toLowerCase()));
        if (matchProv) {
          setProfileCity(matchProv.name);
          const matchDist = matchProv.districts.find(d => user.address.toLowerCase().includes(d.toLowerCase()));
          if (matchDist) {
            setProfileDistrict(matchDist);
          } else {
            setProfileDistrict(matchProv.districts[0] || '');
          }
          const parts = user.address.split(',').map(s => s.trim());
          const remaining = parts.filter(p => p !== matchProv.name && p !== (matchDist || ''));
          setProfileDetailAddress(remaining.join(', '));
        } else {
          setProfileDetailAddress(user.address);
        }
      }
    }
  }, [user]);

  useEffect(() => {
    async function loadUserData() {
      setLoading(true);
      try {
        const [ordersRes, prodsRes, couponsRes] = await Promise.all([
          user ? api.getOrders() : Promise.resolve({ success: false, data: [] }),
          api.getProducts({ limit: '100' }),
          api.getCoupons()
        ]);

        if (ordersRes.success) setOrders(ordersRes.data || []);
        if (prodsRes.success) {
          const wishProds = (prodsRes.data || []).filter((p: Product) => wishlistIds.includes(p.id));
          setWishlistProducts(wishProds);
        }
        if (couponsRes.success) {
          setCoupons((couponsRes.data || []).filter((c: Coupon) => c.isActive));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadUserData();
  }, [user, wishlistIds]);

  // Guest Track Order Handler
  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    setTrackLoading(true);
    setTrackError('');
    setTrackedOrders(null);
    try {
      const res = await api.trackOrder(trackQuery.trim());
      if (res.success && res.orders && res.orders.length > 0) {
        setTrackedOrders(res.orders);
      } else {
        setTrackError('Không tìm thấy đơn hàng nào trùng khớp với mã hoặc số điện thoại này.');
      }
    } catch (err: any) {
      setTrackError(err.message || 'Không tìm thấy thông tin đơn hàng');
    } finally {
      setTrackLoading(false);
    }
  };

  // Guest Auth Submit Handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      if (authMode === 'LOGIN') {
        await login(authForm.email, authForm.password);
      } else {
        if (!authForm.name) throw new Error('Vui lòng nhập họ và tên');
        await register(authForm.name, authForm.email, authForm.password, authForm.phone);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Thao tác thất bại');
    } finally {
      setAuthLoading(false);
    }
  };

  // Profile Save Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const fullAddr = [profileDetailAddress.trim(), profileDistrict, profileCity].filter(Boolean).join(', ');
      await updateProfile({
        name: profileForm.name,
        phone: profileForm.phone,
        address: fullAddr,
        avatar: profileForm.avatar
      });
      alert('Cập nhật thông tin tài khoản thành công!');
    } catch (err: any) {
      alert(err.message || 'Lỗi khi cập nhật thông tin');
    } finally {
      setSavingProfile(false);
    }
  };

  // Cancel Order Handlers
  const handleCancelOrder = (order: Order) => {
    setCancelConfirmOrder(order);
  };

  const executeCancelOrder = async () => {
    if (!cancelConfirmOrder) return;
    setCancelingOrder(true);
    setCancelToast(null);

    const orderId = cancelConfirmOrder.id;
    const orderNum = cancelConfirmOrder.orderNumber;

    try {
      const res = await api.cancelOrder(orderId, {
        email: cancelConfirmOrder.customerEmail,
        phone: cancelConfirmOrder.customerPhone
      });

      if (res.success) {
        setCancelToast({ type: 'success', message: `Đã hủy đơn hàng #${orderNum || orderId} thành công!` });

        setOrders(prev => prev.map(o => (o.id === orderId || o.orderNumber === orderNum) ? { ...o, status: 'CANCELLED' } : o));
        setTrackedOrders(prev => prev ? prev.map(o => (o.id === orderId || o.orderNumber === orderNum) ? { ...o, status: 'CANCELLED' } : o) : null);
        setSelectedOrder(prev => (prev && (prev.id === orderId || prev.orderNumber === orderNum)) ? { ...prev, status: 'CANCELLED' } : prev);

        if (user) {
          const ordersRes = await api.getOrders();
          if (ordersRes.success) setOrders(ordersRes.data || []);
        }
      } else {
        setCancelToast({ type: 'error', message: res.message || 'Không thể hủy đơn hàng' });
      }
    } catch (err: any) {
      setCancelToast({ type: 'error', message: err.message || 'Không thể hủy đơn hàng' });
    } finally {
      setCancelingOrder(false);
      setCancelConfirmOrder(null);
    }
  };

  // Re-order Handler
  const handleReorder = (order: Order) => {
    if (!order.items || order.items.length === 0) return;
    order.items.forEach(item => {
      addToCart({
        id: item.productId,
        name: item.productName,
        price: item.price,
        primaryImage: item.productImage,
        size: item.size,
        color: item.color,
        quantity: item.quantity
      } as any);
    });
    alert('Đã thêm tất cả sản phẩm trong đơn hàng vào giỏ hàng của bạn!');
    navigate('/cart');
  };

  const copyCouponCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Status Badge Helper
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold text-[11px] rounded-full uppercase">
            <Clock size={12} /> Chờ Xác Nhận
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-500/10 border border-sky-500/30 text-sky-400 font-bold text-[11px] rounded-full uppercase">
            <RefreshCw size={12} className="animate-spin" /> Đang Chuẩn Bị Hang
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-bold text-[11px] rounded-full uppercase">
            <Truck size={12} /> Đang Giao Hàng
          </span>
        );
      case 'DELIVERED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-[11px] rounded-full uppercase">
            <CheckCircle2 size={12} /> Giao Thành Công
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold text-[11px] rounded-full uppercase">
            <XCircle size={12} /> Đã Hủy
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800 text-slate-300 font-bold text-[11px] rounded-full uppercase">
            {status}
          </span>
        );
    }
  };

  // Payment Status Badge Helper
  const renderPaymentBadge = (status: string, method: string) => {
    const isPaid = status === 'PAID';
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold text-[10px] uppercase border ${
        isPaid
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
      }`}>
        {method}: {isPaid ? 'ĐÃ THANH TOÁN' : 'CHƯA THANH TOÁN'}
      </span>
    );
  };

  // Timeline Progress Bar
  const renderTimeline = (status: string) => {
    if (status === 'CANCELLED') {
      return (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-2 text-rose-400 text-xs font-semibold">
          <XCircle size={16} /> Đơn hàng này đã bị hủy.
        </div>
      );
    }

    const steps = [
      { key: 'PENDING', label: 'Đặt Hàng' },
      { key: 'PROCESSING', label: 'Duyệt Đơn' },
      { key: 'SHIPPED', label: 'Đang Giao' },
      { key: 'DELIVERED', label: 'Hoàn Thành' }
    ];

    const currentIdx = steps.findIndex(s => s.key === status);
    const activeIndex = currentIdx >= 0 ? currentIdx : 0;

    return (
      <div className="py-2">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-500"
            style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((step, idx) => {
            const isCompleted = idx <= activeIndex;
            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center gap-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] transition-all ${
                  isCompleted
                    ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30'
                    : 'bg-slate-900 border border-slate-700 text-slate-500'
                }`}>
                  {isCompleted ? <Check size={14} /> : idx + 1}
                </div>
                <span className={`text-[10px] font-bold uppercase ${
                  isCompleted ? 'text-emerald-400' : 'text-slate-500'
                }`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Filtered Orders Calculation
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    const query = orderSearchQuery.toLowerCase().trim();
    const matchesQuery = !query ||
      (order.orderNumber && order.orderNumber.toLowerCase().includes(query)) ||
      (order.id && order.id.toLowerCase().includes(query)) ||
      (order.items && order.items.some(i => i.productName.toLowerCase().includes(query)));
    return matchesStatus && matchesQuery;
  });

  // Calculate stats for logged in user
  const totalSpent = orders
    .filter(o => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  /* =========================================================
     GUEST / UNAUTHENTICATED VIEW (LOGIN/REGISTER + TRACKING)
     ========================================================= */
  if (!user) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="text-center space-y-3">
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono font-bold text-xs rounded-full uppercase tracking-wider">
            KHÁCH HÀNG & ĐƠN HÀNG
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight font-mono">
            TÀI KHOẢN & TRA CỨU ĐƠN HÀNG
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Đăng nhập để xem lịch sử mua hàng, hoặc tra cứu ngay tiến độ giao hàng bằng mã đơn hàng / số điện thoại.
          </p>
        </div>

        {/* Guest Action Card Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Quick Order Lookup (No login required) */}
          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Search size={22} />
              </div>
              <div>
                <h2 className="text-base font-black uppercase text-white font-mono">TRA CỨU ĐƠN HÀNG NHANH</h2>
                <p className="text-xs text-slate-400">Không cần đăng nhập • Kiểm tra ngay trạng thái vận chuyển</p>
              </div>
            </div>

            <form onSubmit={handleTrackOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Mã đơn hàng / Số điện thoại / Email đặt hàng
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: FBS-20260729-9821 hoặc 0901234567"
                    value={trackQuery}
                    onChange={e => setTrackQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                  />
                  <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={trackLoading}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
              >
                {trackLoading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" /> Đang Tra Cứu...
                  </>
                ) : (
                  <>
                    <Search size={16} /> Kiểm Tra Tiến Độ Đơn Hàng
                  </>
                )}
              </button>
            </form>

            {/* Error message */}
            {trackError && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{trackError}</span>
              </div>
            )}

            {/* Tracked Results */}
            {trackedOrders && trackedOrders.length > 0 && (
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1.5 font-mono">
                  <CheckCircle2 size={16} /> KẾT QUẢ TÌM KIẾM ({trackedOrders.length} ĐƠN HÀNG)
                </h3>

                {trackedOrders.map(order => (
                  <div key={order.id} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <span className="font-mono font-black text-sm text-emerald-400">#{order.orderNumber || order.id}</span>
                        <p className="text-[10px] text-slate-400">Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                      </div>
                      {renderStatusBadge(order.status)}
                    </div>

                    {renderTimeline(order.status)}

                    <div className="space-y-2 pt-1">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/60">
                          <img src={item.productImage} alt={item.productName} className="w-12 h-12 rounded-lg object-cover border border-slate-800 shrink-0" />
                          <div className="flex-1 min-w-0 text-xs">
                            <p className="font-bold text-white uppercase truncate">{item.productName}</p>
                            <p className="text-[10px] text-slate-400">Size {item.size} • Số lượng: {item.quantity}</p>
                          </div>
                          <span className="text-xs font-bold text-emerald-400 shrink-0">{item.total.toLocaleString('vi-VN')} đ</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-slate-800 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="text-slate-400 text-[11px]">
                        <p><strong className="text-slate-300">Người nhận:</strong> {order.customerName} ({order.customerPhone})</p>
                        <p><strong className="text-slate-300">Địa chỉ:</strong> {order.shippingAddress}</p>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase">Tổng tiền</span>
                          <span className="text-base font-black text-emerald-400 font-mono">{order.totalAmount.toLocaleString('vi-VN')} đ</span>
                        </div>
                        {(order.status === 'PENDING' || order.status === 'PROCESSING') && (
                          <button
                            onClick={() => handleCancelOrder(order)}
                            className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 font-bold text-xs rounded-xl flex items-center gap-1 transition-all"
                          >
                            <XCircle size={14} /> Hủy Đơn
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Inline Login/Register */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-2">
                <User size={20} className="text-emerald-400" />
                <h2 className="text-base font-black uppercase text-white font-mono">
                  {authMode === 'LOGIN' ? 'ĐĂNG NHẬP TÀI KHOẢN' : 'ĐĂNG KÝ THÀNH VIÊN'}
                </h2>
              </div>
              <button
                onClick={() => {
                  setAuthMode(authMode === 'LOGIN' ? 'REGISTER' : 'LOGIN');
                  setAuthError('');
                }}
                className="text-[11px] font-bold text-emerald-400 hover:underline uppercase"
              >
                {authMode === 'LOGIN' ? 'Đăng ký mới' : 'Đã có tài khoản'}
              </button>
            </div>

            {authError && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'REGISTER' && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Họ & Tên</label>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={authForm.name}
                    onChange={e => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={authForm.email}
                  onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Mật khẩu</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={e => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                />
              </div>

              {authMode === 'REGISTER' && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Số điện thoại (tùy chọn)</label>
                  <input
                    type="tel"
                    placeholder="0901234567"
                    value={authForm.phone}
                    onChange={e => setAuthForm({ ...authForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all"
              >
                {authLoading ? 'Đang xử lý...' : (authMode === 'LOGIN' ? 'Đăng Nhập Ngay' : 'Tạo Tài Khoản')}
              </button>
            </form>
          </div>

        </div>
      </div>
    );
  }

  /* =========================================================
     AUTHENTICATED USER DASHBOARD VIEW
     ========================================================= */
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner / User Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -z-0 pointer-events-none" />

        <div className="flex items-center gap-5 relative z-10">
          <img
            src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
            alt={user.name}
            className="w-20 h-20 rounded-2xl object-cover ring-2 ring-emerald-500 shadow-lg shadow-emerald-500/20"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black uppercase text-white font-mono">{user.name}</h1>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] rounded uppercase">
                {user.role} MEMBER
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <Mail size={13} className="text-slate-500" /> {user.email}
              {user.phone && (
                <>
                  <span className="text-slate-700">•</span>
                  <Phone size={13} className="text-slate-500" /> {user.phone}
                </>
              )}
            </p>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <MapPin size={12} /> {user.address || 'Chưa cập nhật địa chỉ mặc định'}
            </p>
          </div>
        </div>

        {/* Stats summary badges */}
        <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 relative z-10 w-full md:w-auto justify-around md:justify-end">
          <div className="text-center">
            <span className="text-xl font-black text-emerald-400 font-mono block">{orders.length}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Đơn Hàng</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-800" />
          <div className="text-center">
            <span className="text-xl font-black text-rose-400 font-mono block">{wishlistProducts.length}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Yêu Thích</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-800" />
          <div className="text-center">
            <span className="text-xl font-black text-amber-400 font-mono block">
              {totalSpent.toLocaleString('vi-VN')} đ
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Đã Chi Tiêu</span>
          </div>
        </div>

        <button
          onClick={logout}
          className="relative z-10 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-rose-500/50 text-rose-400 font-bold text-xs uppercase rounded-xl flex items-center gap-2 transition-all shrink-0"
        >
          <LogOut size={16} /> Đăng Xuất
        </button>
      </div>

      {/* Main Tabs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2 bg-slate-900/80 p-3 rounded-3xl border border-slate-800 shadow-xl sticky top-24">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full text-left px-4 py-3 rounded-2xl font-bold text-xs uppercase flex items-center justify-between transition-all ${
              activeTab === 'orders'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <span className="flex items-center gap-3">
              <Package size={18} /> Đơn Hàng Của Tôi
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              activeTab === 'orders' ? 'bg-slate-950 text-emerald-400' : 'bg-slate-800 text-slate-300'
            }`}>
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`w-full text-left px-4 py-3 rounded-2xl font-bold text-xs uppercase flex items-center justify-between transition-all ${
              activeTab === 'wishlist'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <span className="flex items-center gap-3">
              <Heart size={18} /> Giày Yêu Thích
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              activeTab === 'wishlist' ? 'bg-slate-950 text-emerald-400' : 'bg-slate-800 text-slate-300'
            }`}>
              {wishlistProducts.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('vouchers')}
            className={`w-full text-left px-4 py-3 rounded-2xl font-bold text-xs uppercase flex items-center justify-between transition-all ${
              activeTab === 'vouchers'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <span className="flex items-center gap-3">
              <Tag size={18} /> Kho Voucher
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              activeTab === 'vouchers' ? 'bg-slate-950 text-emerald-400' : 'bg-slate-800 text-slate-300'
            }`}>
              {coupons.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-3 rounded-2xl font-bold text-xs uppercase flex items-center justify-between transition-all ${
              activeTab === 'profile'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <span className="flex items-center gap-3">
              <User size={18} /> Hồ Sơ Cá Nhân
            </span>
            <ChevronRight size={14} className="text-slate-600" />
          </button>
        </aside>

        {/* Content Panel */}
        <main className="lg:col-span-9 space-y-6">

          {/* ==================== TAB 1: ORDERS ==================== */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Header & Filters */}
              <div className="bg-slate-900/90 p-5 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <h2 className="text-base font-black uppercase text-white font-mono flex items-center gap-2">
                    <Package className="text-emerald-400" size={20} /> LỊCH SỬ & TRẠNG THÁI ĐƠN HÀNG
                  </h2>
                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Tìm mã đơn hoặc tên giày..."
                      value={orderSearchQuery}
                      onChange={e => setOrderSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
                    />
                    <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
                  </div>
                </div>

                {/* Filter Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs font-bold">
                  {[
                    { key: 'ALL', label: 'Tất Cả' },
                    { key: 'PENDING', label: 'Chờ Xác Nhận' },
                    { key: 'PROCESSING', label: 'Đang Chuẩn Bị' },
                    { key: 'SHIPPED', label: 'Đang Giao' },
                    { key: 'DELIVERED', label: 'Hoàn Thành' },
                    { key: 'CANCELLED', label: 'Đã Hủy' }
                  ].map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all uppercase ${
                        statusFilter === tab.key
                          ? 'bg-emerald-500 text-slate-950 font-black shadow-md shadow-emerald-500/20'
                          : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Order Cards List */}
              {loading ? (
                <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800 text-slate-400 text-xs">
                  <RefreshCw className="animate-spin mx-auto mb-2" size={24} /> Đang tải danh sách đơn hàng...
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800 text-slate-400 space-y-3">
                  <Package size={36} className="mx-auto text-slate-600" />
                  <p className="font-bold text-sm text-slate-300">Không tìm thấy đơn hàng nào!</p>
                  <p className="text-xs text-slate-500">Thử thay đổi bộ lọc hoặc mua sắm giày mới ngay bây giờ.</p>
                  <button
                    onClick={() => navigate('/shop')}
                    className="mt-2 px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl uppercase hover:bg-emerald-400 transition-all"
                  >
                    Khám Phá Cửa Hàng
                  </button>
                </div>
              ) : (
                filteredOrders.map(order => (
                  <div key={order.id} className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-xl hover:border-slate-700 transition-all">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-emerald-400 font-mono text-sm">#{order.orderNumber || order.id}</span>
                          {renderPaymentBadge(order.paymentStatus, order.paymentMethod)}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {renderStatusBadge(order.status)}
                      </div>
                    </div>

                    {/* Timeline */}
                    {renderTimeline(order.status)}

                    {/* Order Items */}
                    <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/60">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-4">
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-14 h-14 rounded-xl object-cover bg-slate-900 border border-slate-800 shrink-0"
                          />
                          <div className="flex-1 min-w-0 text-xs">
                            <p className="font-bold text-white uppercase truncate">{item.productName}</p>
                            <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-0.5">
                              <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-mono">
                                Size: {item.size}
                              </span>
                              <span>Số lượng: {item.quantity}</span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-emerald-400 block">{item.price.toLocaleString('vi-VN')} đ</span>
                            <span className="text-[10px] text-slate-500 font-mono">Thành tiền: {item.total.toLocaleString('vi-VN')} đ</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer Actions & Total */}
                    <div className="border-t border-slate-800 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                      <div>
                        <span className="text-slate-400">Giao tới: </span>
                        <strong className="text-slate-200">{order.customerName}</strong> ({order.customerPhone})
                        <p className="text-[11px] text-slate-500">{order.shippingAddress}</p>
                      </div>

                      <div className="flex flex-col sm:items-end w-full sm:w-auto gap-3">
                        <div className="flex items-center justify-between sm:justify-end gap-3 w-full">
                          <span className="text-slate-400 font-bold uppercase text-[11px]">Tổng đơn hàng:</span>
                          <span className="text-lg font-black text-emerald-400 font-mono">{order.totalAmount.toLocaleString('vi-VN')} đ</span>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="px-3.5 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                          >
                            <Eye size={14} /> Chi Tiết & Hóa Đơn
                          </button>

                          {(order.status === 'PENDING' || order.status === 'PROCESSING') && (
                            <button
                              onClick={() => handleCancelOrder(order)}
                              className="px-3.5 py-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                            >
                              <XCircle size={14} /> Hủy Đơn
                            </button>
                          )}

                          <button
                            onClick={() => handleReorder(order)}
                            className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                          >
                            <RefreshCw size={14} /> Đặt Lại Đơn
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ==================== TAB 2: WISHLIST ==================== */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <div className="bg-slate-900/90 p-5 rounded-3xl border border-slate-800 flex items-center justify-between shadow-xl">
                <h2 className="text-base font-black uppercase text-white font-mono flex items-center gap-2">
                  <Heart className="text-rose-500" size={20} /> GIÀY YÊU THÍCH ĐÃ LƯU
                </h2>
                <span className="text-xs text-slate-400 font-bold">{wishlistProducts.length} sản phẩm</span>
              </div>

              {wishlistProducts.length === 0 ? (
                <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800 text-slate-400 space-y-3">
                  <Heart size={36} className="mx-auto text-slate-600" />
                  <p className="font-bold text-sm text-slate-300">Danh sách yêu thích đang trống!</p>
                  <p className="text-xs text-slate-500">Bấm nút thả tim ở các đôi giày bạn yêu thích để lưu lại đây.</p>
                  <button
                    onClick={() => navigate('/shop')}
                    className="mt-2 px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl uppercase hover:bg-emerald-400 transition-all"
                  >
                    Xem Tất Cả Sản Phẩm
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {wishlistProducts.map(p => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 3: VOUCHERS ==================== */}
          {activeTab === 'vouchers' && (
            <div className="space-y-6">
              <div className="bg-slate-900/90 p-5 rounded-3xl border border-slate-800 flex items-center justify-between shadow-xl">
                <h2 className="text-base font-black uppercase text-white font-mono flex items-center gap-2">
                  <Tag className="text-amber-400" size={20} /> KHO VOUCHER UY TÍN
                </h2>
                <span className="text-xs text-slate-400 font-bold">Sao chép mã để dùng khi thanh toán</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {coupons.length === 0 ? (
                  <div className="col-span-2 p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800 text-slate-400 text-xs">
                    Hiện chưa có mã giảm giá khả dụng. Vui lòng quay lại sau!
                  </div>
                ) : (
                  coupons.map(coupon => (
                    <div key={coupon.id} className="p-5 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl flex items-center justify-between gap-4 shadow-lg hover:border-emerald-500/40 transition-all">
                      <div className="space-y-1">
                        <span className="px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono font-black text-[10px] rounded uppercase">
                          {coupon.discountType === 'PERCENT' ? `GIẢM ${coupon.discountValue}%` : `GIẢM ${coupon.discountValue.toLocaleString('vi-VN')}đ`}
                        </span>
                        <h4 className="font-mono font-black text-white text-base tracking-wider">{coupon.code}</h4>
                        <p className="text-[11px] text-slate-400">
                          Đơn tối thiểu: {coupon.minOrderAmount ? `${coupon.minOrderAmount.toLocaleString('vi-VN')} đ` : 'Không giới hạn'}
                        </p>
                      </div>

                      <button
                        onClick={() => copyCouponCode(coupon.code)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 transition-all shrink-0 ${
                          copiedCode === coupon.code
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {copiedCode === coupon.code ? (
                          <>
                            <Check size={14} /> Đã Sao Chép
                          </>
                        ) : (
                          <>
                            <Copy size={14} /> Sao Chép
                          </>
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 4: PROFILE ==================== */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-6 shadow-xl max-w-2xl">
                <div className="border-b border-slate-800 pb-4">
                  <h2 className="text-base font-black uppercase text-white font-mono flex items-center gap-2">
                    <User className="text-emerald-400" size={20} /> THÔNG TIN HỒ SƠ CÁ NHÂN
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Cập nhật họ tên, địa chỉ nhận hàng mặc định và ảnh đại diện.</p>
                </div>

                {/* Avatar Preview */}
                <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <img
                    src={profileForm.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
                    alt="Avatar Preview"
                    className="w-16 h-16 rounded-xl object-cover ring-2 ring-emerald-500 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-bold text-slate-300 mb-1">URL Ảnh Đại Diện (Avatar)</label>
                    <input
                      type="url"
                      placeholder="https://example.com/avatar.jpg"
                      value={profileForm.avatar}
                      onChange={e => setProfileForm({ ...profileForm, avatar: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Họ & Tên *</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Số Điện Thoại</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Location Selectors: Tỉnh / Thành phố & Quận / Huyện */}
                <div className="space-y-4 pt-2 border-t border-slate-800/80">
                  <span className="text-xs font-bold text-slate-300 font-mono uppercase block text-emerald-400">
                    ĐỊA CHỈ GIAO HÀNG MẶC ĐỊNH
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Tỉnh / Thành Phố Select */}
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Tỉnh / Thành Phố *</label>
                      <select
                        value={profileCity}
                        onChange={e => {
                          const newCity = e.target.value;
                          const prov = VIETNAM_PROVINCES.find(p => p.name === newCity);
                          const firstDist = prov?.districts[0] || '';
                          setProfileCity(newCity);
                          setProfileDistrict(firstDist);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500 cursor-pointer"
                      >
                        {VIETNAM_PROVINCES.map(p => (
                          <option key={p.name} value={p.name} className="bg-slate-900 text-white">
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quận / Huyện Select */}
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Quận / Huyện *</label>
                      <select
                        value={profileDistrict}
                        onChange={e => setProfileDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500 cursor-pointer"
                      >
                        {(() => {
                          const prov = VIETNAM_PROVINCES.find(p => p.name === profileCity) || VIETNAM_PROVINCES[0];
                          return (prov ? prov.districts : []).map(dist => (
                            <option key={dist} value={dist} className="bg-slate-900 text-white">
                              {dist}
                            </option>
                          ));
                        })()}
                      </select>
                    </div>
                  </div>

                  {/* Detailed Street Address */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Số Nhà, Tên Đường, Phường / Xã</label>
                    <input
                      type="text"
                      value={profileDetailAddress}
                      onChange={e => setProfileDetailAddress(e.target.value)}
                      placeholder="Ví dụ: 123 Lê Lợi, Phường Bến Nghé"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Address Preview */}
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-[11px] flex items-start gap-2 text-slate-400">
                    <MapPin size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-300 block">Xem trước địa chỉ sẽ lưu:</span>
                      <span className="text-emerald-400 font-mono font-medium">
                        {[profileDetailAddress.trim(), profileDistrict, profileCity].filter(Boolean).join(', ') || 'Chưa nhập địa chỉ'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase rounded-xl shadow-lg transition-all"
                >
                  {savingProfile ? 'Đang Lưu...' : 'Cập Nhật Hồ Sơ'}
                </button>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* =========================================================
         DETAILED PRINTABLE ORDER RECEIPT MODAL
         ========================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-emerald-400 font-mono font-black text-sm block">
                  HÓA ĐƠN ĐƠN HÀNG #{selectedOrder.orderNumber || selectedOrder.id}
                </span>
                <span className="text-[10px] text-slate-400">
                  Thời gian tạo: {new Date(selectedOrder.createdAt).toLocaleString('vi-VN')}
                </span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-all text-xs font-bold"
              >
                ✕ Đóng
              </button>
            </div>

            {/* Printable Content Section */}
            <div id="printable-order-receipt" className="space-y-6 bg-slate-950 p-6 rounded-2xl border border-slate-800">
              
              {/* Store Branding */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="font-mono font-black text-white text-base">HOÀNG PHÚC STORE</h3>
                  <p className="text-[10px] text-emerald-400 font-bold uppercase">Giày Bóng Đá Chính Hãng</p>
                </div>
                {renderStatusBadge(selectedOrder.status)}
              </div>

              {/* Customer Info & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Thông tin khách hàng</span>
                  <p className="font-bold text-white">{selectedOrder.customerName}</p>
                  <p className="text-slate-300"><Phone size={12} className="inline mr-1 text-emerald-400" /> {selectedOrder.customerPhone}</p>
                  <p className="text-slate-300"><Mail size={12} className="inline mr-1 text-emerald-400" /> {selectedOrder.customerEmail}</p>
                </div>

                <div className="space-y-1 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Địa chỉ & Thanh toán</span>
                  <p className="text-slate-300"><MapPin size={12} className="inline mr-1 text-emerald-400" /> {selectedOrder.shippingAddress}</p>
                  <p className="text-slate-300 mt-1">
                    <strong className="text-slate-400">Phương thức:</strong> {selectedOrder.paymentMethod}
                  </p>
                  <p className="text-slate-300">
                    <strong className="text-slate-400">Trạng thái:</strong> {selectedOrder.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                  </p>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-300 font-mono">DANH SÁCH SẢN PHẨM</h4>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-slate-900/40 p-3 rounded-xl border border-slate-800/50">
                      <img src={item.productImage} alt={item.productName} className="w-12 h-12 rounded-lg object-cover bg-slate-950 border border-slate-800 shrink-0" />
                      <div className="flex-1 min-w-0 text-xs">
                        <p className="font-bold text-white uppercase truncate">{item.productName}</p>
                        <p className="text-[10px] text-slate-400">Size: {item.size} • Số lượng: {item.quantity}</p>
                      </div>
                      <div className="text-right text-xs shrink-0">
                        <span className="font-bold text-emerald-400">{item.total.toLocaleString('vi-VN')} đ</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Calculation */}
              <div className="border-t border-slate-800 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Tạm tính sản phẩm:</span>
                  <span>{(selectedOrder.subtotal || selectedOrder.totalAmount).toLocaleString('vi-VN')} đ</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>Giảm giá (Voucher):</span>
                    <span>-{selectedOrder.discountAmount.toLocaleString('vi-VN')} đ</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>Phí vận chuyển:</span>
                  <span>{selectedOrder.shippingFee === 0 ? 'MIỄN PHÍ' : `${selectedOrder.shippingFee?.toLocaleString('vi-VN')} đ`}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-emerald-400 border-t border-slate-800 pt-2 font-mono">
                  <span>TỔNG THANH TOÁN:</span>
                  <span className="text-base">{selectedOrder.totalAmount.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              {(selectedOrder.status === 'PENDING' || selectedOrder.status === 'PROCESSING') && (
                <button
                  onClick={() => handleCancelOrder(selectedOrder)}
                  className="px-4 py-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 font-bold text-xs uppercase rounded-xl flex items-center gap-1.5 transition-all"
                >
                  <XCircle size={16} /> Hủy Đơn Hàng
                </button>
              )}
              <button
                onClick={() => window.print()}
                className="px-4 py-2.5 bg-emerald-500 text-slate-950 hover:bg-emerald-400 font-bold text-xs uppercase rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
              >
                <Printer size={16} /> In Hóa Đơn
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Toast Notification */}
      {cancelToast && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-2xl border flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-200 ${
          cancelToast.type === 'success' ? 'bg-slate-900 border-emerald-500/50 text-emerald-400' : 'bg-slate-900 border-rose-500/50 text-rose-400'
        }`}>
          {cancelToast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="text-xs font-bold">{cancelToast.message}</span>
          <button onClick={() => setCancelToast(null)} className="ml-2 text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Confirmation Modal for Order Cancellation */}
      {cancelConfirmOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20">
                <XCircle size={24} />
              </div>
              <div>
                <h3 className="font-black text-white uppercase text-sm font-mono">Xác Nhận Hủy Đơn Hàng</h3>
                <p className="text-xs text-slate-400 font-mono">Mã đơn: #{cancelConfirmOrder.orderNumber || cancelConfirmOrder.id}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
              Bạn có chắc chắn muốn hủy đơn hàng này không? Việc hủy đơn hàng sẽ dừng quá trình xử lý và giao hàng. Thao tác này không thể hoàn tác.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setCancelConfirmOrder(null)}
                disabled={cancelingOrder}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase rounded-xl transition-all"
              >
                Bỏ Qua
              </button>
              <button
                onClick={executeCancelOrder}
                disabled={cancelingOrder}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-rose-600/30 disabled:opacity-50"
              >
                {cancelingOrder ? <RefreshCw className="animate-spin" size={16} /> : <XCircle size={16} />}
                {cancelingOrder ? 'Đang Hủy...' : 'Xác Nhận Hủy Đơn'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

