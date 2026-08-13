import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

// GET /api/cart
router.get('/', authenticateToken, (req: AuthRequest, res) => {
  const db = initDBStore();
  const userId = req.user?.id;

  let userCart = db.cart.find(c => c.userId === userId);
  if (!userCart) {
    userCart = { id: 'cart-' + userId, userId, createdAt: new Date().toISOString() };
    db.cart.push(userCart);
    saveDBStore(db);
  }

  const items = db.cartItems
    .filter(item => item.cartId === userCart?.id)
    .map(item => {
      const prod = db.products.find(p => p.id === item.productId);
      const prodImgs = db.productImages.filter(i => i.productId === item.productId);
      return {
        ...item,
        productName: prod ? prod.name : 'Giày bóng đá',
        productPrice: prod ? (prod.salePrice || prod.price) : 0,
        originalPrice: prod ? prod.price : 0,
        productImage: prodImgs[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'
      };
    });

  return res.json({ success: true, items });
});

// POST /api/cart (Add item)
router.post('/', authenticateToken, (req: AuthRequest, res) => {
  const { productId, size, color, quantity = 1 } = req.body;
  if (!productId) {
    return res.status(400).json({ success: false, message: 'Thiếu thông tin sản phẩm' });
  }

  const db = initDBStore();
  const userId = req.user?.id;

  let userCart = db.cart.find(c => c.userId === userId);
  if (!userCart) {
    userCart = { id: 'cart-' + userId, userId, createdAt: new Date().toISOString() };
    db.cart.push(userCart);
  }

  const existingIndex = db.cartItems.findIndex(
    item => item.cartId === userCart?.id && item.productId === productId && item.size === (size || '40') && item.color === (color || 'Default')
  );

  if (existingIndex !== -1) {
    db.cartItems[existingIndex].quantity += Number(quantity);
  } else {
    db.cartItems.push({
      id: 'ci-' + Date.now(),
      cartId: userCart.id,
      productId,
      size: size || '40',
      color: color || 'Default',
      quantity: Number(quantity),
      createdAt: new Date().toISOString()
    });
  }

  saveDBStore(db);
  return res.json({ success: true, message: 'Thêm sản phẩm vào giỏ hàng thành công' });
});

// DELETE /api/cart/:id (Delete item from cart)
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  db.cartItems = db.cartItems.filter(item => item.id !== id && item.productId !== id);
  saveDBStore(db);
  return res.json({ success: true, message: 'Đã xóa khỏi giỏ hàng' });
});

export default router;
