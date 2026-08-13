import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-12345';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'super-refresh-secret-key-67890';

// POST /api/auth/social
router.post('/social', (req, res) => {
  const { provider, name, email, avatar, phone } = req.body;
  if (!name || (!email && !phone)) {
    return res.status(400).json({ success: false, message: 'Thiếu thông tin tài khoản mạng xã hội' });
  }

  const db = initDBStore();
  const searchEmail = (email || `${phone || 'social'}@${provider || 'auth'}.com`).toLowerCase();
  let user = db.users.find((u) => u.email.toLowerCase() === searchEmail || (phone && u.phone === phone));

  if (!user) {
    const hashedPassword = bcrypt.hashSync(`social-${Date.now()}`, 10);
    user = {
      id: 'usr-soc-' + Date.now(),
      name,
      email: searchEmail,
      password: hashedPassword,
      phone: phone || '',
      avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      roleId: 'role-customer',
      role: 'CUSTOMER',
      isVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.users.push(user);
    saveDBStore(db);
  }

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role || 'CUSTOMER' }, JWT_SECRET, { expiresIn: '7d' });
  const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, { expiresIn: '30d' });

  const { password: _, ...userWithoutPass } = user;
  return res.json({
    success: true,
    message: `Đăng nhập thành công qua ${provider || 'mạng xã hội'}!`,
    user: userWithoutPass,
    token,
    refreshToken,
  });
});

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ tên, email và mật khẩu' });
  }

  const db = initDBStore();
  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email này đã được sử dụng!' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const newUser = {
    id: 'usr-' + Date.now(),
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    phone: phone || '',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    roleId: 'role-customer',
    role: 'CUSTOMER',
    isVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDBStore(db);

  const token = jwt.sign({ id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
  const refreshToken = jwt.sign({ id: newUser.id }, JWT_REFRESH_SECRET, { expiresIn: '30d' });

  const { password: _, ...userWithoutPass } = newUser;
  return res.json({
    success: true,
    message: 'Đăng ký tài khoản thành công!',
    user: userWithoutPass,
    token,
    refreshToken,
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mật khẩu' });
  }

  const db = initDBStore();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
  }

  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Email hoặc mật khẩu không chính xác' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role || 'CUSTOMER' }, JWT_SECRET, { expiresIn: '7d' });
  const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, { expiresIn: '30d' });

  const { password: _, ...userWithoutPass } = user;
  return res.json({
    success: true,
    message: 'Đăng nhập thành công!',
    user: userWithoutPass,
    token,
    refreshToken,
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  return res.json({ success: true, message: 'Đăng xuất thành công' });
});

// POST /api/auth/refresh
router.post('/refresh', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ success: false, message: 'Thiếu refresh token' });
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as any;
    const db = initDBStore();
    const user = db.users.find((u) => u.id === decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Người dùng không tồn tại' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role || 'CUSTOMER' }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Refresh token không hợp lệ' });
  }
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, (req: AuthRequest, res) => {
  const db = initDBStore();
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy thông tin người dùng' });
  }

  const { password: _, ...userWithoutPass } = user;
  return res.json({ success: true, user: userWithoutPass });
});

// PUT /api/auth/profile
router.put('/profile', authenticateToken, (req: AuthRequest, res) => {
  const db = initDBStore();
  const userIndex = db.users.findIndex((u) => u.id === req.user?.id);
  if (userIndex === -1) {
    return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });
  }

  const { name, phone, avatar } = req.body;
  if (name) db.users[userIndex].name = name;
  if (phone) db.users[userIndex].phone = phone;
  if (avatar) db.users[userIndex].avatar = avatar;
  db.users[userIndex].updatedAt = new Date().toISOString();

  saveDBStore(db);
  const { password: _, ...userWithoutPass } = db.users[userIndex];
  return res.json({ success: true, message: 'Cập nhật hồ sơ thành công!', user: userWithoutPass });
});

export default router;
