import { Router } from 'express';
import { upload } from '../middleware/uploadMiddleware';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

// POST /api/upload/single
router.post('/single', authenticateToken, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Chưa chọn file hình ảnh để upload' });
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  return res.json({
    success: true,
    message: 'Tải ảnh lên thành công',
    url: imageUrl
  });
});

// POST /api/upload/multiple
router.post('/multiple', authenticateToken, upload.array('images', 10), (req, res) => {
  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) {
    return res.status(400).json({ success: false, message: 'Chưa chọn hình ảnh để upload' });
  }

  const urls = files.map(file => `/uploads/${file.filename}`);
  return res.json({
    success: true,
    message: 'Tải các hình ảnh lên thành công',
    urls
  });
});

export default router;
