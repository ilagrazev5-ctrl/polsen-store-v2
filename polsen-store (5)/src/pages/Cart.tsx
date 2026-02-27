import React, { useState } from 'react';
import { useCart } from '../CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export const Cart: React.FC = () => {
  const { items, updateQuantity, removeItem, totalPrice, totalItems } = useCart();
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setIsCheckingOut(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ items })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Checkout failed');
      }
    } catch (e) {
      console.error(e);
      alert('An error occurred during checkout');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-8 px-6">
        <div className="w-20 h-20 bg-black/5 flex items-center justify-center rounded-full">
          <ShoppingBag size={32} className="text-brand-grey" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-display font-bold">Ваша корзина пуста</h2>
          <p className="text-brand-grey">Откройте для себя наши последние новинки и найдите свой идеальный образ.</p>
        </div>
        <Link to="/" className="bg-black text-white px-10 py-5 rounded-full text-xs uppercase tracking-widest font-bold hover:bg-black/90 transition-all">
          Начать покупки
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <h1 className="text-5xl font-display font-bold tracking-tight mb-16">Корзина ({totalItems})</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-20">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-8">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex gap-6 pb-8 border-b border-black/5"
              >
                <div className="w-32 h-40 bg-brand-grey/5 rounded-sm overflow-hidden shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="text-lg font-display font-bold">{item.name}</h3>
                      <p className="text-xs text-brand-grey uppercase tracking-widest">
                        Размер: {item.selectedSize} • Цвет: {item.selectedColor}
                      </p>
                    </div>
                    <p className="font-display font-semibold">{item.price.toLocaleString()} ₽</p>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center border border-black/10 rounded-full px-4 py-2 gap-6">
                      <button 
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                        className="hover:text-brand-grey transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                        className="hover:text-brand-grey transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeItem(item.id, item.selectedSize, item.selectedColor)}
                      className="text-brand-grey hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-black/5 p-8 rounded-2xl space-y-8 sticky top-32">
            <h2 className="text-xl font-display font-bold uppercase tracking-widest">Итог заказа</h2>
            
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-brand-grey">Подытог</span>
                <span className="font-semibold">{totalPrice.toLocaleString()} ₽</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-grey">Доставка</span>
                <span className="text-emerald-600 font-medium">Бесплатно</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-grey">Налог</span>
                <span className="font-semibold">0 ₽</span>
              </div>
            </div>

            <div className="pt-8 border-t border-black/10 flex justify-between items-end">
              <span className="text-xs uppercase tracking-widest font-bold">Итого</span>
              <span className="text-3xl font-display font-bold">{totalPrice.toLocaleString()} ₽</span>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-widest font-bold text-black/40">Промокод или сертификат</p>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Введите код"
                  className="flex-1 bg-white border border-black/10 rounded-xl px-4 py-3 text-[11px] outline-none focus:border-black transition-colors"
                />
                <button className="px-4 py-3 bg-black text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-80 transition-opacity">
                  Применить
                </button>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className="w-full bg-black text-white py-5 rounded-full font-bold uppercase tracking-widest hover:bg-black/90 transition-all flex items-center justify-center gap-3 group disabled:opacity-50"
            >
              {isCheckingOut ? 'Обработка...' : 'Оформить заказ'}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="space-y-4 pt-4">
              <p className="text-[10px] text-brand-grey uppercase tracking-widest text-center">Безопасные платежи</p>
              <div className="flex justify-center gap-4 opacity-30 grayscale">
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-4" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="Paypal" className="h-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
