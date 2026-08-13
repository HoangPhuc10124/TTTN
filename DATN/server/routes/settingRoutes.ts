import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// GET /api/settings
router.get('/', (req, res) => {
  const db = initDBStore();
  return res.json({ success: true, settings: db.settings });
});

// PUT /api/settings (Admin)
router.put('/', authenticateToken, requireAdmin, (req, res) => {
  const db = initDBStore();
  const newSettings = {
    ...db.settings,
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  db.settings = newSettings;
  saveDBStore(db);

  return res.json({ success: true, message: 'Cập nhật cấu hình website thành công!', settings: newSettings });
});

export default router;
