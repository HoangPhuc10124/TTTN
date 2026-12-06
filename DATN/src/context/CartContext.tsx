import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { fitCart, cartColor } from '../../shared/cartLimit';
import { api, getAuthToken } from '../services/api';

interface CartContextType {
  stockReady: boolean;
  stockError: string;
  refreshCart: () => void;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number, open?: boolean) => Promise<boolean>;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  appliedCoupon: { code: string; discount: number } | null;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType>({
  stockReady: false, stockError: '', refreshCart: () => {},
  items: [],
  itemCount: 0,
  subtotal: 0,
  isCartOpen: false,
  setIsCartOpen: () => {},
  addToCart: async () => false,
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  appliedCoupon: null,
  applyCoupon: async () => {},
  removeCoupon: () => {},
});

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  return <React.Fragment key={user?.id || 'guest'}><CartSession signedIn={!!user} children={children} /></React.Fragment>;
};

type Change = {kind:'read'} | {kind:'add'; line:CartItem} | {kind:'step'; id:string; delta:number} | {kind:'remove';id:string} | {kind:'clear'};
async function guestCart(change: Change) {
  const stored: CartItem[] = JSON.parse(localStorage.getItem('fb_cart') || '[]');
  let lines = Array.isArray(stored) ? stored : [];
  if (change.kind === 'clear') lines = [];
  if (change.kind === 'remove') lines = lines.filter(i => i.id !== change.id);
  const ids = new Set(lines.map(i => i.productId));
  if (change.kind === 'add') ids.add(change.line.productId);
  const stocks = new Map(await Promise.all([...ids].map(async id => {
    const r = await fetch('/api/products/'+encodeURIComponent(id)+'/stock',{cache:'no-store'});
    if (r.status === 404) return [id,{stock:0}] as const;
    if (!r.ok) throw new Error('Chưa đọc được tồn kho.');
    return [id,await r.json()] as const;
  })));
  let items = fitCart(lines,stocks);
  let message = '';
  if (change.kind === 'add') {
    const line = change.line;
    const match = (i:CartItem) => i.productId === line.productId && i.size === line.size && i.color === cartColor(line.color);
    const before = items.find(match)?.quantity || 0;
    items = fitCart([...items,line],stocks);
    const after = items.find(match)?.quantity || 0;
    if (after-before < line.quantity) message = after ? 'Giỏ hàng đã đạt giới hạn tồn kho ('+after+' đôi).' : 'Size này đã hết hàng.';
  }
  if (change.kind === 'step') items = items.map(i => i.id !== change.id ? i : {...i,quantity:Math.max(1,Math.min(i.maxStock!,i.quantity+change.delta))});
  return {items,message};
}

function CartSession({signedIn,children}:{signedIn:boolean;children:React.ReactNode}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, openDrawer] = useState(false);
  const [stockReady, ready] = useState(false);
  const [stockError, setError] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code:string; discount:number } | null>(null);
  const queue = useRef(Promise.resolve());
  const pending = useRef(0);
  const active = useRef(true);
  const run = useCallback((change:Change) => {
    pending.current++;
    ready(false);
    let ok = false;
    const job = queue.current.then(async () => {
      if (!active.current) return;
      try {
        let result;
        if (!signedIn) result = await guestCart(change);
        else if (change.kind === 'read') result = await api.getCart();
        else if (change.kind === 'remove') result = await api.removeFromCart(change.id);
        else if (change.kind === 'add') result = await api.addToCart(change.line);
        else {
          const clear = change.kind === 'clear';
          const r = await fetch('/api/cart'+(clear ? '' : '/'+encodeURIComponent(change.id)), {
            method:clear ? 'DELETE' : 'PATCH',
            headers:{'Content-Type':'application/json',Authorization:'Bearer '+getAuthToken()},
            body:clear ? undefined : JSON.stringify({delta:change.delta})
          });
          result = await r.json();
          if (!r.ok) throw new Error(result.message);
        }
        if (!active.current) return;
        if (!Array.isArray(result.items)) throw new Error('Không đọc được giỏ hàng.');
        if (!signedIn) localStorage.setItem('fb_cart',JSON.stringify(result.items));
        setItems(result.items);
        setError('');
        if (result.message) window.alert(result.message);
        ok = !result.message;
        if (pending.current === 1) ready(true);
      } catch (e) {
        if (active.current) setError(e instanceof Error ? e.message : 'Chưa đọc được tồn kho.');
      } finally { pending.current--; }
    });
    queue.current = job;
    return job.then(() => ok);
  },[signedIn]);
  const refreshCart = useCallback(() => {void run({kind:'read'});},[run]);
  useEffect(() => {
    active.current = true;
    refreshCart();
    window.addEventListener('focus',refreshCart);
    return () => {active.current = false; window.removeEventListener('focus',refreshCart);};
  },[refreshCart]);
  const setIsCartOpen = (open:boolean) => {if (open) refreshCart(); openDrawer(open);};
  const itemCount = items.reduce((sum,i) => sum+i.quantity,0);
  const subtotal = items.reduce((sum,i) => sum+i.productPrice*i.quantity,0);
  const addToCart = async (p:Product,size:string,color:string,quantity=1,open=true) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return false;
    const ok = await run({kind:'add',line:{id:'ci-'+Date.now(),productId:p.id,productName:p.name,
      productImage:p.primaryImage,productPrice:p.salePrice || p.price,originalPrice:p.price,size,color,quantity}});
    if (active.current && (open || !ok)) openDrawer(true);
    return ok;
  };
  const updateQuantity = (id:string,delta:number) => {if (stockReady && (delta===1 || delta===-1)) void run({kind:'step',id,delta});};
  const removeFromCart = (id:string) => {void run({kind:'remove',id});};
  const clearCart = () => {setItems([]); setAppliedCoupon(null); void run({kind:'clear'});};

  const applyCoupon = async (code: string) => {
    const res = await api.applyCoupon(code, subtotal);
    if (res.success) {
      setAppliedCoupon({
        code: res.coupon.code,
        discount: res.coupon.calculatedDiscount
      });
    } else {
      throw new Error(res.message);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  return (
    <CartContext.Provider value={{
      items,
      stockReady, stockError, refreshCart, itemCount,
      subtotal,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      appliedCoupon,
      applyCoupon,
      removeCoupon
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
