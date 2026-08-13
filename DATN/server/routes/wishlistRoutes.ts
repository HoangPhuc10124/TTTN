import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// GET /api/wishlist
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  const db = initDBStore();
  const userId = req.user?.id;

  const userWishlist = db.wishlists
    .filter(w => w.userId === userId)
    .map(w => {
      const prod = db.products.find(p => p.id === w.productId);
      const prodImgs = db.productImages.filter(i => i.productId === w.productId);
      return {
        ...w,
        product: prod ? {
          ...prod,
          primaryImage: prodImgs[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'
        } : null
      };
    })
    .filter(w => w.product !== null);

  return res.json({ success: true, data: userWishlist });
});

// POST /api/wishlist/toggle
router.post('/toggle', authenticateToken, (req: AuthRequest, res) => {
  const { productId } = req.body;
  if (!productId) {
    return res.status(400).json({ success: false, message: 'Thiếu mã sản phẩm' });
  }

  const db = initDBStore();
  const userId = req.user?.id;

  const existingIdx = db.wishlists.findIndex(w => w.userId === userId && w.productId === productId);
  let isAdded = false;

  if (existingIdx !== -1) {
    db.wishlists.splice(existingIdx, 1);
    isAdded = false;
  } else {
    db.wishlists.push({
      id: 'w-' + Date.now(),
      userId,
      productId,
      createdAt: new Date().toISOString()
    });
    isAdded = true;
  }

  saveDBStore(db);
  return res.json({
    success: true,
    isAdded,
    message: isAdded ? 'Đã thêm sản phẩm vào Yêu Thích!' : 'Đã xóa khỏi Yêu Thích!'
  });
});

export default router;
