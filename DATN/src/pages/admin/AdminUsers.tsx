import React, { useState, useEffect } from 'react';
import { Users, Shield, Trash2, Edit2 } from 'lucide-react';
import { api } from '../../services/api';
import { User } from '../../types';

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.getUsers();
      if (res.success) setUsers(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await api.updateUser(userId, { role: newRole });
      loadUsers();
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xóa tài khoản này?')) return;
    try {
      await api.deleteUser(id);
      loadUsers();
    } catch (err: any) { alert(err.message); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
          QUẢN LÝ TÀI KHOẢN KHÁCH HÀNG & PHÂN QUYỀN ADMIN ({users.length})
        </h1>
        <p className="text-xs text-slate-400">Xem danh sách người dùng đăng ký, cập nhật vai trò (ADMIN / CUSTOMER)</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
            <tr>
              <th className="p-4">Thành Viên</th>
              <th className="p-4">Email</th>
              <th className="p-4">Số Điện Thoại</th>
              <th className="p-4">Vai Trò (Role)</th>
              <th className="p-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-800/40">
                <td className="p-4 font-bold text-white flex items-center gap-3">
                  <img src={u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'} alt={u.name} className="w-8 h-8 rounded-lg object-cover" />
                  <span>{u.name}</span>
                </td>
                <td className="p-4 text-slate-300">{u.email}</td>
                <td className="p-4 text-emerald-400 font-mono">{u.phone || 'Chưa cập nhật'}</td>
                <td className="p-4">
                  <select
                    value={u.role}
                    onChange={e => handleRoleChange(u.id, e.target.value)}
                    className="bg-slate-950 text-emerald-400 font-bold text-[10px] px-2 py-1 rounded-xl border border-slate-800 outline-none uppercase"
                  >
                    <option value="CUSTOMER">CUSTOMER (KHÁCH HÀNG)</option>
                    <option value="ADMIN">ADMIN (QUẢN TRỊ VIÊN)</option>
                    <option value="SUPERADMIN">SUPERADMIN</option>
                  </select>
                </td>
                <td className="p-4 text-right">
                  <button onClick={() => handleDelete(u.id)} className="p-2 bg-slate-800 text-rose-400 rounded-lg"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
