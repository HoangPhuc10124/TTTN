import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// GET /api/categories
router.get('/', (req, res) => {
  const db = initDBStore();
  return res.json({ success: true, data: db.categories });
});

// POST /api/categories (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { name, description, image, slug: customSlug } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Tên danh mục không được để trống' });
  }

  const db = initDBStore();
  const slug = customSlug ? customSlug.trim() : name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  const newCat = {
    id: 'cat-' + Date.now(),
    name,
    slug,
    description: description || '',
    image: image || 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=600&auto=format&fit=crop&q=80',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.categories.push(newCat);
  saveDBStore(db);
  return res.status(201).json({ success: true, message: 'Thêm danh mục thành công', category: newCat });
});

// PUT /api/categories/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { name, description, image, isActive, slug: customSlug } = req.body;
  const db = initDBStore();

  const idx = db.categories.findIndex(c => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
  }

  if (name) {
    db.categories[idx].name = name;
    db.categories[idx].slug = customSlug ? customSlug.trim() : name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  } else if (customSlug) {
    db.categories[idx].slug = customSlug.trim();
  }
  if (description !== undefined) db.categories[idx].description = description;
  if (image !== undefined) db.categories[idx].image = image;
  if (isActive !== undefined) db.categories[idx].isActive = isActive;
  db.categories[idx].updatedAt = new Date().toISOString();

  saveDBStore(db);
  return res.json({ success: true, message: 'Cập nhật danh mục thành công', category: db.categories[idx] });
});

// DELETE /api/categories/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  db.categories = db.categories.filter(c => c.id !== id);
  saveDBStore(db);
  return res.json({ success: true, message: 'Xóa danh mục thành công' });
});

export default router;
