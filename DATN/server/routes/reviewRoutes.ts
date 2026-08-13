import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// GET /api/reviews
router.get('/', (req, res) => {
  const db = initDBStore();
  const { productId } = req.query;

  let reviews = [...db.reviews];
  if (productId) {
    reviews = reviews.filter(r => r.productId === productId);
  }

  return res.json({ success: true, data: reviews });
});

// POST /api/reviews (Client)
router.post('/', authenticateToken, (req: AuthRequest, res) => {
  const { productId, rating, comment } = req.body;
  if (!productId || !comment) {
    return res.status(400).json({ success: false, message: 'Vui lòng chọn sản phẩm và nhập đánh giá' });
  }

  const db = initDBStore();
  const user = db.users.find(u => u.id === req.user?.id);

  const newReview = {
    id: 'rev-' + Date.now(),
    userId: req.user?.id,
    productId,
    rating: Number(rating) || 5,
    comment,
    userName: user ? user.name : 'Khách hàng',
    userAvatar: user ? user.avatar : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    isApproved: true,
    createdAt: new Date().toISOString()
  };

  db.reviews.push(newReview);

  // Recalculate product rating
  const productReviews = db.reviews.filter(r => r.productId === productId && r.isApproved);
  const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / (productReviews.length || 1);
  const prodIdx = db.products.findIndex(p => p.id === productId);
  if (prodIdx !== -1) {
    db.products[prodIdx].rating = Number(avgRating.toFixed(1));
    db.products[prodIdx].reviewCount = productReviews.length;
  }

  saveDBStore(db);
  return res.status(201).json({ success: true, message: 'Cảm ơn bạn đã gửi đánh giá sản phẩm!', review: newReview });
});

// DELETE /api/reviews/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  db.reviews = db.reviews.filter(r => r.id !== id);
  saveDBStore(db);
  return res.json({ success: true, message: 'Đã xóa đánh giá' });
});

export default router;
