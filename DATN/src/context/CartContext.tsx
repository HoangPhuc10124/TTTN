import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  appliedCoupon: { code: string; discount: number } | null;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType>({
  items: [],
  itemCount: 0,
  subtotal: 0,
  isCartOpen: false,
  setIsCartOpen: () => {},
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  appliedCoupon: null,
  applyCoupon: async () => {},
  removeCoupon: () => {},
});

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('fb_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);

  useEffect(() => {
    localStorage.setItem('fb_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (user) {
      api.getCart().then(res => {
        if (res.success && res.items) {
          setItems(res.items);
        }
      }).catch(err => console.log('Cart fetch error:', err));
    }
  }, [user]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.productPrice * i.quantity, 0);

  const addToCart = async (product: Product, size: string, color: string, quantity = 1) => {
    const price = product.salePrice || product.price;
    const maxStock = product.stock !== undefined ? product.stock : 20;

    let addedQty = 0;

    setItems(prev => {
      const idx = prev.findIndex(i => i.productId === product.id && i.size === size && i.color === color);
      if (idx !== -1) {
        const currentQty = prev[idx].quantity;
        const availableToAdd = Math.max(0, maxStock - currentQty);
        if (availableToAdd <= 0) {
          alert(`Sản phẩm này trong giỏ hàng đã đạt giới hạn tồn kho tối đa (${maxStock} đôi)!`);
          return prev;
        }
        const qtyToAdd = Math.min(quantity, availableToAdd);
        addedQty = qtyToAdd;
        const updated = [...prev];
        updated[idx].quantity += qtyToAdd;
        updated[idx].maxStock = maxStock;
        return updated;
      }

      const qtyToAdd = Math.min(quantity, maxStock);
      addedQty = qtyToAdd;
      return [...prev, {
        id: 'ci-' + Date.now(),
        productId: product.id,
        productName: product.name,
        productPrice: price,
        originalPrice: product.price,
        productImage: product.primaryImage,
        size,
        color,
        quantity: qtyToAdd,
        maxStock
      }];
    });

    if (user && addedQty > 0) {
      try {
        await api.addToCart({ productId: product.id, size, color, quantity: addedQty });
      } catch (e) {
        console.error(e);
      }
    }

    setIsCartOpen(true);
  };

  const removeFromCart = async (itemId: string) => {
    setItems(prev => prev.filter(i => i.id !== itemId && i.productId !== itemId));
    if (user) {
      try {
        await api.removeFromCart(itemId);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setItems(prev => prev.map(i => {
      if (i.id === itemId || i.productId === itemId) {
        const stockLimit = i.maxStock !== undefined ? i.maxStock : 20;
        if (i.quantity + delta > stockLimit) {
          alert(`Rất tiếc, sản phẩm này chỉ còn tối đa ${stockLimit} đôi trong kho!`);
        }
        const newQty = Math.max(1, Math.min(stockLimit, i.quantity + delta));
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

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
      itemCount,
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
