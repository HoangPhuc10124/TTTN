import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Phone, ShieldCheck, ArrowLeft, CheckCircle2, Smartphone, History, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SocialProvider = 'google' | 'facebook' | 'apple' | 'zalo' | null;

interface SavedAccount {
  email: string;
  name: string;
  provider?: string;
  lastUsed: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { login, register, socialLogin } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [socialProvider, setSocialProvider] = useState<SocialProvider>(null);
  const [selectedSocialUser, setSelectedSocialUser] = useState<'preset1' | 'preset2' | 'custom'>('preset1');
  const [customSocialName, setCustomSocialName] = useState('');
  const [customSocialEmail, setCustomSocialEmail] = useState('');

  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);
  const [showEmailDropdown, setShowEmailDropdown] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  useEffect(() => {
    if (isOpen) {
      loadSavedAccounts();
    }
  }, [isOpen]);

  const loadSavedAccounts = () => {
    try {
      const data = localStorage.getItem('fb_saved_accounts');
      if (data) {
        setSavedAccounts(JSON.parse(data));
      }
    } catch (e) {
      // ignore
    }
  };

  const saveToRecentAccounts = (acc: { email: string; name: string; provider?: string }) => {
    try {
      const data = localStorage.getItem('fb_saved_accounts');
      let list: SavedAccount[] = data ? JSON.parse(data) : [];
      list = list.filter(a => a.email.toLowerCase() !== acc.email.toLowerCase());
      list.unshift({
        email: acc.email,
        name: acc.name || acc.email.split('@')[0],
        provider: acc.provider || 'email',
        lastUsed: new Date().toLocaleDateString('vi-VN'),
      });
      if (list.length > 5) list = list.slice(0, 5);
      localStorage.setItem('fb_saved_accounts', JSON.stringify(list));
      setSavedAccounts(list);
    } catch (e) {
      // ignore
    }
  };

  const removeSavedAccount = (email: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const list = savedAccounts.filter(a => a.email.toLowerCase() !== email.toLowerCase());
      localStorage.setItem('fb_saved_accounts', JSON.stringify(list));
      setSavedAccounts(list);
    } catch (err) {
      // ignore
    }
  };

  if (!isOpen) return null;

  const handleClose = () => {
    setSocialProvider(null);
    setShowEmailDropdown(false);
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegisterMode) {
        await register(formData);
        saveToRecentAccounts({ email: formData.email, name: formData.name });
      } else {
        const account = await login({ email: formData.email, password: formData.password });
        saveToRecentAccounts({ email: formData.email, name: account.name });
        if (['ADMIN', 'SUPERADMIN', 'EDITOR'].includes(account.role)) {
          handleClose();
          navigate('/admin', { replace: true });
          return;
        }
      }
      handleClose();
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSocialLogin = async () => {
    if (!socialProvider) return;
    setError('');
    setLoading(true);

    try {
      let name = '';
      let email = '';
      let phone = '';

      if (selectedSocialUser === 'preset1') {
        name = 'Hoàng Phúc';
        email = `hoangphuc.${socialProvider}@gmail.com`;
      } else if (selectedSocialUser === 'preset2') {
        name = 'Trần Nam (Khách Hàng)';
        email = `namtran.${socialProvider}@footballboots.vn`;
      } else {
        if (!customSocialName.trim()) {
          throw new Error('Vui lòng nhập tên của bạn');
        }
        name = customSocialName.trim();
        if (socialProvider === 'zalo') {
          phone = customSocialEmail.trim();
          email = `${phone || 'zalo_user'}@zalo.vn`;
        } else {
          if (!customSocialEmail.trim()) {
            throw new Error('Vui lòng nhập Email hoặc ID tài khoản');
          }
          email = customSocialEmail.trim();
        }
      }

      await socialLogin({
        provider: socialProvider,
        name,
        email,
        phone,
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80`,
      });

      saveToRecentAccounts({ email, name, provider: socialProvider });
      handleClose();
    } catch (err: any) {
      setError(err.message || 'Đăng nhập qua mạng xã hội thất bại');
    } finally {
      setLoading(false);
    }
  };

  const providerInfo = {
    google: { name: 'Google', color: 'bg-slate-800 text-white', border: 'border-slate-700' },
    facebook: { name: 'Facebook', color: 'bg-[#1877F2]/10 text-[#1877F2]', border: 'border-[#1877F2]/30' },
    apple: { name: 'Apple ID', color: 'bg-white text-slate-950', border: 'border-white' },
    zalo: { name: 'Zalo', color: 'bg-[#0068FF]/10 text-[#0068FF]', border: 'border-[#0068FF]/30' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-500/30 p-6 sm:p-8 text-white shadow-2xl shadow-emerald-950/50 max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        {/* SOCIAL AUTH SELECTION STEP */}
        {socialProvider ? (
          <div>
            <button
              onClick={() => { setSocialProvider(null); setError(''); }}
              className="flex items-center gap-1.5 text-xs text-emerald-400 hover:underline mb-4 font-semibold"
            >
              <ArrowLeft size={16} />
              <span>Quay lại các hình thức đăng nhập</span>
            </button>

            <div className="text-center mb-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 mb-3 text-emerald-400">
                {socialProvider === 'google' && (
                  <svg className="w-6 h-6" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.1 9 5 12 5z" />
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z" />
                    <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12.3s.7 2.6 1.9 5l3.7-2.5z" />
                    <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.1-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z" />
                  </svg>
                )}
                {socialProvider === 'facebook' && (
                  <svg className="w-6 h-6 fill-[#1877F2]" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                )}
                {socialProvider === 'apple' && (
                  <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.67-.82 1.13-1.96.99-3.11-1 .04-2.22.67-2.93 1.5-.63.73-1.18 1.9-1.03 3.03 1.12.09 2.28-.58 2.97-1.42z" />
                  </svg>
                )}
                {socialProvider === 'zalo' && (
                  <span className="font-extrabold text-sm text-[#0068FF] tracking-tight">Zalo</span>
                )}
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white">
                Ủy quyền Đăng Nhập {providerInfo[socialProvider].name}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Chọn hoặc nhập tài khoản của bạn để kết nối với hệ thống HB STORE:
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium text-center">
                {error}
              </div>
            )}

            <div className="space-y-3 mb-5">
              {/* Preset Account 1 */}
              <div
                onClick={() => setSelectedSocialUser('preset1')}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  selectedSocialUser === 'preset1'
                    ? 'bg-emerald-500/10 border-emerald-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-xs">
                    HP
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Hoàng Phúc</p>
                    <p className="text-[11px] text-slate-400">hoangphuc.{socialProvider}@gmail.com</p>
                  </div>
                </div>
                {selectedSocialUser === 'preset1' && <CheckCircle2 size={18} className="text-emerald-400" />}
              </div>

              {/* Preset Account 2 */}
              <div
                onClick={() => setSelectedSocialUser('preset2')}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  selectedSocialUser === 'preset2'
                    ? 'bg-emerald-500/10 border-emerald-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs">
                    TN
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Trần Nam</p>
                    <p className="text-[11px] text-slate-400">namtran.{socialProvider}@footballboots.vn</p>
                  </div>
                </div>
                {selectedSocialUser === 'preset2' && <CheckCircle2 size={18} className="text-emerald-400" />}
              </div>

              {/* Custom Input */}
              <div
                onClick={() => setSelectedSocialUser('custom')}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedSocialUser === 'custom'
                    ? 'bg-emerald-500/10 border-emerald-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white">Nhập tài khoản {providerInfo[socialProvider].name} mới:</span>
                  {selectedSocialUser === 'custom' && <CheckCircle2 size={18} className="text-emerald-400" />}
                </div>

                {selectedSocialUser === 'custom' && (
                  <div className="space-y-2 pt-1" onClick={e => e.stopPropagation()}>
                    <input
                      type="text"
                      placeholder="Họ & Tên của bạn"
                      value={customSocialName}
                      onChange={e => setCustomSocialName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg text-xs text-white placeholder-slate-500 outline-none"
                    />
                    <input
                      type={socialProvider === 'zalo' ? 'tel' : 'email'}
                      placeholder={socialProvider === 'zalo' ? 'Số điện thoại Zalo' : 'Email hoặc ID tài khoản'}
                      value={customSocialEmail}
                      onChange={e => setCustomSocialEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg text-xs text-white placeholder-slate-500 outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            <p className="text-[11px] text-slate-400 text-center mb-4 italic">
              * Hệ thống sẽ tự động liên kết và bảo mật thông tin tài khoản của bạn.
            </p>

            <button
              type="button"
              onClick={handleConfirmSocialLogin}
              disabled={loading}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Đang Kết Nối...' : `Xác Nhận Đăng Nhập (${providerInfo[socialProvider].name})`}
            </button>
          </div>
        ) : (
          /* STANDARD LOGIN & REGISTER FORM */
          <div>
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
                <ShieldCheck size={28} />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                {isRegisterMode ? 'Đăng Ký Tài Khoản' : 'Đăng Nhập HB STORE'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isRegisterMode ? 'Tạo tài khoản để nhận ưu đãi giày bóng đá chính hãng' : 'Đăng nhập để quản lý đơn hàng & tích điểm'}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="on">
              {isRegisterMode && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-300 mb-1">Họ & Tên *</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-3 text-slate-500" />
                    <input
                      id="auth-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Nguyễn Văn A"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-300 mb-1">Email *</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-3 text-slate-500 z-10" />
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onFocus={() => setShowEmailDropdown(true)}
                    onClick={() => setShowEmailDropdown(true)}
                    onChange={e => {
                      setFormData({ ...formData, email: e.target.value });
                      setShowEmailDropdown(true);
                    }}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
                  />

                  {/* Dropdown Suggestions attached directly to Email Input */}
                  {!isRegisterMode && showEmailDropdown && savedAccounts.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 rounded-xl shadow-2xl p-2 max-h-48 overflow-y-auto animate-fadeIn">
                      <div className="flex items-center justify-between px-2 py-1 mb-1 border-b border-slate-800 text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-1 text-emerald-400">
                          <History size={11} /> Tài khoản đã lưu:
                        </span>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setShowEmailDropdown(false);
                          }}
                          className="text-slate-500 hover:text-white"
                        >
                          Đóng ✕
                        </button>
                      </div>
                      {savedAccounts.map((acc, idx) => (
                        <div
                          key={idx}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setFormData(prev => ({ ...prev, email: acc.email }));
                            setShowEmailDropdown(false);
                          }}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 cursor-pointer transition-all group"
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            <div className="w-6 h-6 rounded-full bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 flex items-center justify-center text-[10px] font-bold shrink-0">
                              {acc.name ? acc.name.substring(0, 2).toUpperCase() : 'US'}
                            </div>
                            <div className="truncate">
                              <p className="text-[11px] font-semibold text-white truncate group-hover:text-emerald-400">{acc.name || acc.email}</p>
                              <p className="text-[10px] text-slate-400 truncate">{acc.email}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              removeSavedAccount(acc.email, e);
                            }}
                            className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                            title="Xóa tài khoản này"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-300 mb-1">Mật khẩu *</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-3 text-slate-500" />
                  <input
                    id="auth-password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
                  />
                </div>
              </div>

              {isRegisterMode && (
                <div>
                  <label htmlFor="auth-phone" className="block text-xs font-semibold text-slate-300 mb-1">Số điện thoại</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-3 text-slate-500" />
                    <input
                      id="auth-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="0901234567"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 focus:border-emerald-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50 mt-2"
              >
                {loading ? 'Đang Xử Lý...' : isRegisterMode ? 'Tạo Tài Khoản Ngay' : 'Đăng Nhập'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
                <span className="bg-slate-900 px-3 text-slate-400 font-semibold">Hoặc đăng nhập nhanh bằng</span>
              </div>
            </div>

            {/* 4 Social Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Google */}
              <button
                type="button"
                onClick={() => { setError(''); setSocialProvider('google'); }}
                disabled={loading}
                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 transition-all hover:border-slate-600 active:scale-95 disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.1 9 5 12 5z" />
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z" />
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12.3s.7 2.6 1.9 5l3.7-2.5z" />
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.1-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z" />
                </svg>
                <span>Google</span>
              </button>

              {/* Facebook */}
              <button
                type="button"
                onClick={() => { setError(''); setSocialProvider('facebook'); }}
                disabled={loading}
                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 border border-[#1877F2]/30 rounded-xl text-xs font-semibold text-[#1877F2] transition-all hover:border-[#1877F2]/50 active:scale-95 disabled:opacity-50"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span>Facebook</span>
              </button>

              {/* Apple ID */}
              <button
                type="button"
                onClick={() => { setError(''); setSocialProvider('apple'); }}
                disabled={loading}
                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-semibold text-white transition-all hover:border-white/40 active:scale-95 disabled:opacity-50"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.67-.82 1.13-1.96.99-3.11-1 .04-2.22.67-2.93 1.5-.63.73-1.18 1.9-1.03 3.03 1.12.09 2.28-.58 2.97-1.42z" />
                </svg>
                <span>Apple ID</span>
              </button>

              {/* Zalo */}
              <button
                type="button"
                onClick={() => { setError(''); setSocialProvider('zalo'); }}
                disabled={loading}
                className="flex items-center justify-center gap-2 py-2.5 px-3 bg-[#0068FF]/10 hover:bg-[#0068FF]/20 border border-[#0068FF]/30 rounded-xl text-xs font-semibold text-[#0068FF] transition-all hover:border-[#0068FF]/50 active:scale-95 disabled:opacity-50"
              >
                <Smartphone className="w-4 h-4 shrink-0 text-[#0068FF]" />
                <span className="font-extrabold tracking-tight">Zalo</span>
              </button>
            </div>

            <div className="mt-6 text-center text-xs text-slate-400 border-t border-slate-800 pt-4">
              {isRegisterMode ? (
                <p>
                  Đã có tài khoản?{' '}
                  <button
                    onClick={() => { setIsRegisterMode(false); setError(''); }}
                    className="text-emerald-400 font-semibold hover:underline"
                  >
                    Đăng nhập ngay
                  </button>
                </p>
              ) : (
                <p>
                  Chưa có tài khoản?{' '}
                  <button
                    onClick={() => { setIsRegisterMode(true); setError(''); }}
                    className="text-emerald-400 font-semibold hover:underline"
                  >
                    Đăng ký tài khoản
                  </button>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

