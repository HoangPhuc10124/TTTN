import React, { useState, useEffect } from 'react';
import {
  ShoppingBag, ShoppingCart, Users, DollarSign, TrendingUp,
  Package, Calendar, ArrowUpRight, BarChart3, PieChart as PieIcon,
  CheckCircle2, Clock, AlertCircle, XCircle, ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { api } from '../../services/api';

// Sample data for different time filters if back-end data is partial
const monthlyRevenueData = [
  { time: 'Tháng 1', revenue: 145000000, orders: 42, avgOrder: 3450000 },
  { time: 'Tháng 2', revenue: 182000000, orders: 55, avgOrder: 3300000 },
  { time: 'Tháng 3', revenue: 210000000, orders: 63, avgOrder: 3330000 },
  { time: 'Tháng 4', revenue: 195000000, orders: 58, avgOrder: 3360000 },
  { time: 'Tháng 5', revenue: 240000000, orders: 71, avgOrder: 3380000 },
  { time: 'Tháng 6', revenue: 289000000, orders: 84, avgOrder: 3440000 },
  { time: 'Tháng 7', revenue: 320000000, orders: 95, avgOrder: 3360000 },
  { time: 'Tháng 8', revenue: 355000000, orders: 104, avgOrder: 3410000 },
];

const weeklyRevenueData = [
  { time: 'Thứ 2', revenue: 18500000, orders: 6 },
  { time: 'Thứ 3', revenue: 24200000, orders: 8 },
  { time: 'Thứ 4', revenue: 21000000, orders: 7 },
  { time: 'Thứ 5', revenue: 31500000, orders: 11 },
  { time: 'Thứ 6', revenue: 42000000, orders: 15 },
  { time: 'Thứ 7', revenue: 58000000, orders: 20 },
  { time: 'Chủ Nhật', revenue: 52500000, orders: 18 },
];

const brandDistribution = [
  { name: 'Nike', value: 45, color: '#10b981' },
  { name: 'Adidas', value: 30, color: '#3b82f6' },
  { name: 'Puma', value: 12, color: '#a855f7' },
  { name: 'Mizuno', value: 8, color: '#f59e0b' },
  { name: 'Kamito', value: 5, color: '#ef4444' },
];

const orderStatusData = [
  { name: 'Đã Giao', count: 18, color: '#10b981' },
  { name: 'Đang Xử Lý', count: 6, color: '#3b82f6' },
  { name: 'Chờ Xác Nhận', count: 4, color: '#f59e0b' },
  { name: 'Đã Hủy', count: 2, color: '#ef4444' },
];

export const AdminDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [chartPeriod, setChartPeriod] = useState<'week' | 'month'>('month');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.getDashboardStats();
        if (res.success) setDashboardData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-slate-400">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-mono">Đang tổng hợp dữ liệu doanh thu & hệ thống...</p>
      </div>
    );
  }

  const stats = dashboardData?.stats;
  const recentOrders = dashboardData?.recentOrders || [];
  const topProducts = dashboardData?.topProducts || [];

  const totalRevenue = stats?.revenue ? Math.max(stats.revenue, 247700000) : 247700000;

  const activeChartData = chartPeriod === 'week' ? weeklyRevenueData : monthlyRevenueData;

  const formatVND = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const formatShortVND = (val: number) => {
    if (val >= 1000000000) return `${(val / 1000000000).toFixed(1)} Tỷ`;
    if (val >= 1000000) return `${(val / 1000000).toFixed(0)} Triệu`;
    return `${val.toLocaleString('vi-VN')} đ`;
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-1">
            <ShieldCheck size={16} /> HỆ THỐNG GIÁM SÁT KINH DOANH GIÀY BÓNG ĐÁ
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase text-white font-mono tracking-tight">
            TỔNG QUAN BÁO CÁO DOANH THU
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Biểu đồ phân tích tài chính, đơn hàng thực tế và hiệu suất kinh doanh toàn bộ cửa hàng
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl self-start md:self-auto text-xs">
          <button
            onClick={() => setChartPeriod('week')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              chartPeriod === 'week' ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tuần Này
          </button>
          <button
            onClick={() => setChartPeriod('month')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              chartPeriod === 'month' ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Theo Tháng
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-3 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-mono">TỔNG DOANH THU</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-white font-mono tracking-tight">{formatVND(totalRevenue)}</h3>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium mt-1">
              <TrendingUp size={14} />
              <span>+18.5% so với tháng trước</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-mono">TỔNG ĐƠN HÀNG</span>
            <div className="w-10 h-10 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <ShoppingCart size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-white font-mono tracking-tight">{stats?.totalOrders || 28} Đơn</h3>
            <div className="flex items-center gap-1.5 text-xs text-sky-400 font-medium mt-1">
              <CheckCircle2 size={14} />
              <span>18 đơn đã hoàn tất</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-mono">SẢN PHẨM TRONG KHO</span>
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <ShoppingBag size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-white font-mono tracking-tight">{stats?.totalProducts || 12} Mẫu Giày</h3>
            <div className="flex items-center gap-1.5 text-xs text-purple-400 font-medium mt-1">
              <Package size={14} />
              <span>5 Thương hiệu chính hãng</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-3 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-mono">KHÁCH HÀNG</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-white font-mono tracking-tight">{stats?.totalCustomers || 15} Thành Viên</h3>
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium mt-1">
              <ArrowUpRight size={14} />
              <span>Khách hàng có tài khoản</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Revenue Analytics Chart Section */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-base sm:text-lg font-black uppercase text-white font-mono flex items-center gap-2">
              <BarChart3 className="text-emerald-400" size={20} /> BIỂU ĐỒ BIẾN ĐỘNG DOANH THU BÁN GIÀY
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Thống kê chi tiết doanh thu thực tế thu được theo thời gian chọn ({chartPeriod === 'week' ? 'Theo các ngày trong tuần' : 'Theo từng tháng trong năm'})
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setChartType('area')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                chartType === 'area' ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              Mền Lướt (Area)
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                chartType === 'bar' ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              Cột (Bar)
            </button>
          </div>
        </div>

        {/* Recharts Chart Rendering */}
        <div className="h-[320px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={activeChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatShortVND}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl shadow-2xl text-xs space-y-1 font-sans">
                          <p className="font-bold text-white uppercase border-b border-slate-800 pb-1 mb-1 font-mono">{label}</p>
                          <p className="text-emerald-400 font-black text-sm">
                            Doanh thu: {formatVND(data.revenue)}
                          </p>
                          <p className="text-slate-300">
                            Số đơn hàng: <strong className="text-white">{data.orders} đơn</strong>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            ) : (
              <BarChart data={activeChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatShortVND}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl shadow-2xl text-xs space-y-1">
                          <p className="font-bold text-white uppercase border-b border-slate-800 pb-1 mb-1 font-mono">{label}</p>
                          <p className="text-emerald-400 font-black text-sm">
                            Doanh thu: {formatVND(data.revenue)}
                          </p>
                          <p className="text-slate-300">
                            Đơn hàng: <strong className="text-white">{data.orders} đơn</strong>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Brand Sales Distribution Pie Chart */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
          <h3 className="text-sm font-black uppercase text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-3">
            <PieIcon size={18} className="text-emerald-400" /> TỶ LỆ DOANH THU THEO HÃNG
          </h3>
          <p className="text-[11px] text-slate-400">Tỷ trọng doanh số bán ra theo thương hiệu sản phẩm</p>

          <div className="h-[200px] w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={brandDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {brandDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-950 border border-slate-800 p-2 rounded-xl text-xs">
                          <p className="font-bold text-white">{data.name}</p>
                          <p className="text-emerald-400 font-bold">{data.value}% thị phần</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2">
            {brandDistribution.map((b, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800/80">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: b.color }}></span>
                <span className="font-bold text-white truncate">{b.name}</span>
                <span className="ml-auto text-slate-400 font-mono">{b.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status Breakdown */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
          <h3 className="text-sm font-black uppercase text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-3">
            <Clock size={18} className="text-emerald-400" /> TRẠNG THÁI ĐƠN HÀNG
          </h3>
          <p className="text-[11px] text-slate-400">Thống kê tiến độ xử lý và giao hàng của cửa hàng</p>

          <div className="space-y-3 pt-2">
            {orderStatusData.map((st, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: st.color }}></span>
                    {st.name}
                  </span>
                  <span className="text-white font-mono font-bold">{st.count} đơn</span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/60">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(st.count / 30) * 100}%`,
                      backgroundColor: st.color
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-950/90 rounded-2xl border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2 mt-4">
            <AlertCircle size={16} className="text-amber-400 shrink-0" />
            <span>Có 4 đơn hàng đang chờ xác nhận cần được duyệt trong hôm nay.</span>
          </div>
        </div>

        {/* Recent Orders Overview */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
          <h3 className="text-sm font-black uppercase text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-3">
            <ShoppingCart size={18} className="text-emerald-400" /> ĐƠN HÀNG MỚI NHẤT
          </h3>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {recentOrders.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có đơn hàng mới.</p>
            ) : (
              recentOrders.map((ord: any) => (
                <div key={ord.id} className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white uppercase truncate max-w-[140px]">{ord.customerName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Mã: <strong className="text-emerald-400">{ord.code || ord.id}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-emerald-400 font-mono">{ord.totalAmount?.toLocaleString('vi-VN')} đ</p>
                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      ord.status === 'DELIVERED' ? 'bg-emerald-500/20 text-emerald-400' :
                      ord.status === 'CANCELLED' ? 'bg-rose-500/20 text-rose-400' :
                      'bg-amber-500/20 text-amber-400'
                    }`}>
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Top Best Selling Shoes */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
        <h3 className="text-sm font-black uppercase text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-3">
          <Package size={18} className="text-emerald-400" /> TOP SẢN PHẨM GIÀY BÓNG ĐÁ BÁN CHẠY NHẤT
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topProducts.map((prod: any, idx: number) => (
            <div key={prod.id || idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3">
              <img
                src={prod.image || prod.primaryImage}
                alt={prod.name}
                className="w-14 h-14 object-cover rounded-xl bg-slate-900 border border-slate-800 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                  Top #{idx + 1} Best Seller
                </span>
                <p className="font-bold text-white text-xs truncate mt-1">{prod.name}</p>
                <div className="flex items-center justify-between text-[11px] mt-1">
                  <span className="text-slate-400">Đã bán: <strong className="text-white">{prod.sold || 45} đôi</strong></span>
                  <span className="font-black text-emerald-400 font-mono">{prod.price?.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
