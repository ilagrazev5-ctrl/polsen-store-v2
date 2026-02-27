import React, { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import { CheckCircle, ShoppingBag } from 'lucide-react';

export const OrderSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { clearCart } = useCart();

  useEffect(() => {
    if (sessionId) {
      clearCart();
    }
  }, [sessionId, clearCart]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-8 px-6 pt-20">
      <div className="w-24 h-24 bg-emerald-50 flex items-center justify-center rounded-full">
        <CheckCircle size={48} className="text-emerald-500" />
      </div>
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold uppercase tracking-tight">Заказ подтвержден</h1>
        <p className="text-brand-grey max-w-md mx-auto">
          Спасибо за покупку. Ваш заказ успешно размещен и находится в обработке.
        </p>
        <p className="text-xs text-brand-grey uppercase tracking-widest font-bold">
          Номер заказа: {sessionId?.slice(-8).toUpperCase()}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 pt-8">
        <Link to="/" className="bg-black text-white px-10 py-5 rounded-full text-xs uppercase tracking-widest font-bold hover:bg-black/90 transition-all flex items-center gap-2">
          <ShoppingBag size={18} />
          Продолжить покупки
        </Link>
      </div>
    </div>
  );
};
