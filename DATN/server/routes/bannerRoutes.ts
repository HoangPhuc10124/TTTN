import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// GET /api/banners
router.get('/', (req, res) => {
  const db = initDBStore();
  const banners = db.banners.filter(b => b.isActive);
  banners.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  return res.json({ success: true, data: banners });
});

// GET /api/banners/all (Admin)
router.get('/all', authenticateToken, requireAdmin, (req, res) => {
  const db = initDBStore();
  return res.json({ success: true, data: db.banners });
});

// POST /api/banners (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { title, subtitle, image, link, buttonText, sortOrder } = req.body;
  if (!title || !image) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp tiêu đề và hình ảnh banner' });
  }

  const db = initDBStore();
  const newBanner = {
    id: 'bn-' + Date.now(),
    title,
    subtitle: subtitle || '',
    image,
    link: link || '/shop',
    buttonText: buttonText || 'Khám Phá Ngay',
    isActive: true,
    sortOrder: Number(sortOrder) || 0,
    createdAt: new Date().toISOString()
  };

  db.banners.push(newBanner);
  saveDBStore(db);
  return res.status(201).json({ success: true, message: 'Tạo Banner thành công', banner: newBanner });
});

// PUT /api/banners/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, subtitle, image, link, buttonText, isActive, sortOrder } = req.body;
  const db = initDBStore();

  const idx = db.banners.findIndex(b => b.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy Banner' });
  }

  if (title) db.banners[idx].title = title;
  if (subtitle !== undefined) db.banners[idx].subtitle = subtitle;
  if (image) db.banners[idx].image = image;
  if (link) db.banners[idx].link = link;
  if (buttonText) db.banners[idx].buttonText = buttonText;
  if (isActive !== undefined) db.banners[idx].isActive = isActive;
  if (sortOrder !== undefined) db.banners[idx].sortOrder = Number(sortOrder);

  saveDBStore(db);
  return res.json({ success: true, message: 'Cập nhật Banner thành công', banner: db.banners[idx] });
});

// DELETE /api/banners/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  db.banners = db.banners.filter(b => b.id !== id);
  saveDBStore(db);
  return res.json({ success: true, message: 'Đã xóa Banner' });
});

export default router;
