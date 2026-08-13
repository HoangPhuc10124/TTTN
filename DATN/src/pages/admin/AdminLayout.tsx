import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, ShoppingCart, Layers, Award, Ticket,
  Users, Image as ImageIcon, Newspaper, Settings, LogOut, Shield, Menu, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import brandLogo from '../../assets/images/hoang_phuc_logo_1785226782899.jpg';

export const AdminLayout: React.FC = () => {
  const { user, login, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  const handleDemoAdminLogin = async () => {
    setLoggingIn(true);
    try {
      await login({ email: 'admin@fbstore.vn', password: 'password123' });
    } catch (err: any) {
      alert('Không thể đăng nhập Admin: ' + (err.message || 'Lỗi hệ thống'));
    } finally {
      setLoggingIn(false);
    }
  };

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPERADMIN' && user.role !== 'EDITOR')) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 space-y-4 text-center">
        <Shield size={52} className="text-rose-500 animate-pulse" />
        <h1 className="text-2xl font-black uppercase font-mono tracking-tight">TRUY CẬP BỊ TỪ CHỐI</h1>
        <p className="text-xs text-slate-400 max-w-sm">
          {user ? `Tài khoản hiện tại (${user.email}) có quyền ${user.role}. Bạn cần tài khoản Admin để quản trị.` : 'Bạn cần đăng nhập tài khoản Quản Trị Viên (Admin) để tiếp tục.'}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleDemoAdminLogin}
            disabled={loggingIn}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase rounded-xl transition-all shadow-lg shadow-emerald-500/20"
          >
            {loggingIn ? 'Đang Đăng Nhập...' : '⚡ Đăng Nhập Tài Khoản Admin Demo'}
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs uppercase rounded-xl"
          >
            Quay Lại Cửa Hàng
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { label: 'Tổng Quan Admin', path: '/admin', icon: LayoutDashboard },
    { label: 'Quản Lý Sản Phẩm Giày', path: '/admin/products', icon: ShoppingBag },
    { label: 'Quản Lý Đơn Hàng', path: '/admin/orders', icon: ShoppingCart },
    { label: 'Danh Mục Mặt Sân', path: '/admin/categories', icon: Layers },
    { label: 'Thương Hiệu Giày', path: '/admin/brands', icon: Award },
    { label: 'Mã Giảm Giá', path: '/admin/coupons', icon: Ticket },
    { label: 'Khách Hàng & Quyền', path: '/admin/users', icon: Users },
    { label: 'Banner Quảng Cáo', path: '/admin/banners', icon: ImageIcon },
    { label: 'Bài Viết & Tin Tức', path: '/admin/news', icon: Newspaper },
    { label: 'Cấu Hình Cửa Hàng', path: '/admin/settings', icon: Settings },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        {/* Logo */}
        <div className="flex items-center gap-3 px-2">
          <div className="w-11 h-11 rounded-2xl overflow-hidden bg-slate-950 border-2 border-emerald-500/50 flex items-center justify-center p-0.5 shrink-0 shadow-lg shadow-emerald-500/20">
            <img
              src={brandLogo}
              alt="Hoàng Phúc Store Logo"
              className="w-full h-full object-cover rounded-[12px]"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-sm font-heading font-black uppercase text-white tracking-tight leading-none">ADMIN DASHBOARD</span>
            <span className="text-[10px] font-bold text-emerald-400 uppercase mt-1 tracking-wider">HOÀNG PHÚC STORE</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Info Footer */}
      <div className="border-t border-slate-800 pt-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <img src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'} alt={user.name} className="w-8 h-8 rounded-lg object-cover ring-1 ring-emerald-500" />
          <div className="truncate">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[10px] text-emerald-400 uppercase font-mono">{user.role}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800/80 flex-col shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {isMobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex">
          <div className="w-72 bg-slate-900 border-r border-slate-800 h-full flex flex-col">
            <div className="p-2 text-right">
              <button onClick={() => setIsMobileSidebarOpen(false)} className="p-2 text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderSidebarContent()}
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobileSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300"
            >
              {isMobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="text-xs sm:text-sm font-bold uppercase font-mono text-emerald-400">
              HỆ THỐNG QUẢN TRỊ FB STORE
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline text-slate-400">Xin chào, <strong className="text-white">{user.name}</strong></span>
            <button onClick={logout} className="p-2 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20 hover:bg-rose-500/20" title="Đăng xuất">
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
