import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, AuthRequest } from '../middleware/authMiddleware';
import { readStock } from '../services/cartStock';
import { fitCart, cartColor } from '../../shared/cartLimit';

const router = Router();
router.use(authenticateToken);
router.all(['/', '/:id'], async (req: AuthRequest, res) => {
  const verb = req.method;
  if (!['GET','POST','PATCH','DELETE'].includes(verb)) return res.sendStatus(405);
  const userId = req.user!.id;
  const itemId = req.params.id;
  const body = req.body || {};
  if (verb === 'POST' && (!body.productId || !Number.isSafeInteger(body.quantity ?? 1) || (body.quantity ?? 1) <= 0))
    return res.status(400).json({message:'Số lượng thêm không hợp lệ.'});
  if (verb === 'PATCH' && ![1,-1].includes(body.delta))
    return res.status(400).json({message:'Bước điều chỉnh không hợp lệ.'});
  try {
    const start = initDBStore();
    const cartId = start.cart.find(c => c.userId === userId)?.id || 'cart-' + userId;
    const ids = new Set<string>(start.cartItems.filter(i => i.cartId === cartId).map(i => i.productId));
    if (verb === 'POST') ids.add(body.productId);
    const stocks = new Map(await Promise.all([...ids].map(async id => {
      const p = start.products.find(p => p.id === id);
      return [id, p ? await readStock(p) : {stock:0}] as const;
    })));
    // Read again after the asynchronous stock queries: preserve intervening writes.
    const db = initDBStore();
    const old = db.cartItems.filter(i => i.cartId === cartId);
    if (old.some(i => !stocks.has(i.productId))) return res.status(409).json({message:'Giỏ hàng vừa thay đổi. Vui lòng mở lại giỏ.'});
    let rows = fitCart(old, stocks);
    let message = '';
    if (verb === 'DELETE') rows = itemId ? rows.filter(i => i.id !== itemId) : [];
    if (verb === 'PATCH') rows = rows.map(i => i.id === itemId ? {...i,quantity:Math.max(1,Math.min(i.maxStock,i.quantity+body.delta))} : i);
    if (verb === 'POST') {
      const size = String(body.size || '40'), color = cartColor(body.color);
      const before = rows.find(i => i.productId === body.productId && i.size === size && i.color === color)?.quantity || 0;
      rows = fitCart([...rows,{id:'ci-'+randomUUID(),cartId,productId:body.productId,size,color,quantity:body.quantity ?? 1,createdAt:new Date().toISOString()}],stocks);
      const after = rows.find(i => i.productId === body.productId && i.size === size && i.color === color)?.quantity || 0;
      if (after-before < (body.quantity ?? 1)) message = after ? 'Giỏ hàng đã đạt giới hạn tồn kho ('+after+' đôi).' : 'Size này đã hết hàng.';
    }
    if (JSON.stringify(old) !== JSON.stringify(rows)) {
      if (!db.cart.some(c => c.id === cartId)) db.cart.push({id:cartId,userId,createdAt:new Date().toISOString()});
      db.cartItems = [...db.cartItems.filter(i => i.cartId !== cartId),...rows];
      saveDBStore(db);
    }
    const items = rows.map(i => {
      const p = db.products.find(p => p.id === i.productId);
      return {...i,productName:p?.name,productPrice:p?.salePrice || p?.price || 0,originalPrice:p?.price,
        productImage:db.productImages.find(img => img.productId === i.productId)?.url || p?.primaryImage || ''};
    });
    res.set('Cache-Control','no-store').json({success:true,items,message});
  } catch {
    res.status(503).json({message:'Chưa đọc được tồn kho. Vui lòng thử lại.'});
  }
});
export default router;
