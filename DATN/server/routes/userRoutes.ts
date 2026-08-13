import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// GET /api/users (Admin)
router.get('/', authenticateToken, requireAdmin, (req, res) => {
  const db = initDBStore();
  const safeUsers = db.users.map(({ password, ...u }) => u);
  return res.json({ success: true, data: safeUsers, roles: db.roles });
});

// POST /api/users (Admin - Create User)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { name, email, password, phone, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Tên, email và mật khẩu không được để trống' });
  }

  const db = initDBStore();
  if (db.users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ success: false, message: 'Email đã tồn tại' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const newUser = {
    id: 'usr-' + Date.now(),
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    phone: phone || '',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    roleId: role === 'SUPERADMIN' ? 'role-superadmin' : role === 'ADMIN' ? 'role-admin' : role === 'EDITOR' ? 'role-editor' : 'role-customer',
    role: role || 'CUSTOMER',
    isVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.users.push(newUser);
  saveDBStore(db);

  const { password: _, ...safeUser } = newUser;
  return res.status(201).json({ success: true, message: 'Tạo tài khoản người dùng thành công', user: safeUser });
});

// PUT /api/users/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { name, phone, role, password } = req.body;
  const db = initDBStore();

  const idx = db.users.findIndex(u => u.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
  }

  if (name) db.users[idx].name = name;
  if (phone) db.users[idx].phone = phone;
  if (role) {
    db.users[idx].role = role;
    db.users[idx].roleId = role === 'SUPERADMIN' ? 'role-superadmin' : role === 'ADMIN' ? 'role-admin' : role === 'EDITOR' ? 'role-editor' : 'role-customer';
  }
  if (password) db.users[idx].password = bcrypt.hashSync(password, 10);
  db.users[idx].updatedAt = new Date().toISOString();

  saveDBStore(db);
  const { password: _, ...safeUser } = db.users[idx];
  return res.json({ success: true, message: 'Cập nhật tài khoản thành công', user: safeUser });
});

// DELETE /api/users/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  if (db.users.find(u => u.id === id)?.role === 'SUPERADMIN') {
    return res.status(403).json({ success: false, message: 'Không thể xóa tài khoản Quản Trị Viên Tối Cao' });
  }

  db.users = db.users.filter(u => u.id !== id);
  saveDBStore(db);
  return res.json({ success: true, message: 'Xóa tài khoản thành công' });
});

export default router;
