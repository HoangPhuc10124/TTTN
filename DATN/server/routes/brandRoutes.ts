import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// GET /api/brands
router.get('/', (req, res) => {
  const db = initDBStore();
  return res.json({ success: true, data: db.brands });
});

// POST /api/brands (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { name, logo, description, country } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Tên thương hiệu không được để trống' });
  }

  const db = initDBStore();
  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  const newBrand = {
    id: 'b-' + Date.now(),
    name,
    slug,
    logo: logo || '',
    description: description || '',
    country: country || 'Mỹ',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.brands.push(newBrand);
  saveDBStore(db);
  return res.status(201).json({ success: true, message: 'Thêm thương hiệu thành công', brand: newBrand });
});

// PUT /api/brands/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { name, logo, description, country, isActive } = req.body;
  const db = initDBStore();

  const idx = db.brands.findIndex(b => b.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy thương hiệu' });
  }

  if (name) {
    db.brands[idx].name = name;
    db.brands[idx].slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  }
  if (logo !== undefined) db.brands[idx].logo = logo;
  if (description !== undefined) db.brands[idx].description = description;
  if (country !== undefined) db.brands[idx].country = country;
  if (isActive !== undefined) db.brands[idx].isActive = isActive;
  db.brands[idx].updatedAt = new Date().toISOString();

  saveDBStore(db);
  return res.json({ success: true, message: 'Cập nhật thương hiệu thành công', brand: db.brands[idx] });
});

// DELETE /api/brands/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  db.brands = db.brands.filter(b => b.id !== id);
  saveDBStore(db);
  return res.json({ success: true, message: 'Xóa thương hiệu thành công' });
});

export default router;
