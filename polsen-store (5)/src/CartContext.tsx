import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product } from './types';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, size: string, color: string) => void;
  removeItem: (id: number, size: string, color: string) => void;
  updateQuantity: (id: number, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('polsen_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (token) {
      fetch('/api/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(serverItems => {
        setItems(prev => {
          const merged = [...serverItems];
          prev.forEach(localItem => {
            const existing = merged.find(i => i.id === localItem.id && i.selectedSize === localItem.selectedSize && i.selectedColor === localItem.selectedColor);
            if (!existing) {
              merged.push(localItem);
            }
          });
          return merged;
        });
        setIsInitialized(true);
      })
      .catch(err => {
        console.error('Failed to fetch cart:', err);
        setIsInitialized(true);
      });
    } else {
      // If user logs out, clear the cart to prevent showing another user's items
      if (isInitialized) {
        setItems([]);
      }
      setIsInitialized(true);
    }
  }, [token]);

  useEffect(() => {
    localStorage.setItem('polsen_cart', JSON.stringify(items));
    
    if (token && isInitialized) {
      fetch('/api/cart/sync', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ items })
      }).catch(err => console.error('Failed to sync cart:', err));
    }
  }, [items, token, isInitialized]);

  const addItem = (product: Product, size: string, color: string) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === product.id && i.selectedSize === size && i.selectedColor === color);
      if (existing) {
        return prev.map(i => 
          (i.id === product.id && i.selectedSize === size && i.selectedColor === color)
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { ...product, quantity: 1, selectedSize: size, selectedColor: color }];
    });
  };

  const removeItem = (id: number, size: string, color: string) => {
    setItems(prev => prev.filter(i => !(i.id === id && i.selectedSize === size && i.selectedColor === color)));
  };

  const updateQuantity = (id: number, size: string, color: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id, size, color);
      return;
    }
    setItems(prev => prev.map(i => 
      (i.id === id && i.selectedSize === size && i.selectedColor === color)
        ? { ...i, quantity }
        : i
    ));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
