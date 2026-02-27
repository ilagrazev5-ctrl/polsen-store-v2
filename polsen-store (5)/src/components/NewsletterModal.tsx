import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail } from 'lucide-react';

export const NewsletterModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    const hasSeen = localStorage.getItem('polsen_newsletter_seen');
    if (!hasSeen) {
      const timer = setTimeout(() => setIsOpen(true), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('polsen_newsletter_seen', 'true');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      if (res.ok) {
        setStatus('success');
        setTimeout(handleClose, 2000);
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white max-w-md w-full p-8 relative shadow-2xl rounded-2xl overflow-hidden"
          >
            <button 
              onClick={handleClose}
              className="absolute top-4 right-4 p-1 hover:bg-black/5 rounded-full transition-colors"
            >
              <X size={20} />
            </button>

            <div className="text-center space-y-4">
              <div className="mx-auto w-12 h-12 bg-black text-white flex items-center justify-center rounded-full">
                <Mail size={24} />
              </div>
              <h2 className="text-3xl font-display font-bold">Присоединяйтесь</h2>
              <p className="text-brand-grey">
                Подпишитесь на нашу рассылку и получите <span className="text-black font-semibold">СКИДКУ 10%</span> на ваш первый заказ.
              </p>

              {status === 'success' ? (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="py-8 text-emerald-600 font-medium"
                >
                  Добро пожаловать в POLSEN. Ваш промокод уже в пути.
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3 mt-6">
                  <input
                    type="text"
                    placeholder="Ваше имя"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border border-black/10 rounded-lg focus:outline-none focus:border-black transition-colors"
                  />
                  <input
                    type="email"
                    placeholder="Электронная почта"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-black/10 rounded-lg focus:outline-none focus:border-black transition-colors"
                  />
                  <button
                    disabled={status === 'loading'}
                    className="w-full bg-black text-white py-4 rounded-lg font-medium hover:bg-black/90 transition-all disabled:opacity-50"
                  >
                    {status === 'loading' ? 'Подключение...' : 'Получить скидку 10%'}
                  </button>
                  {status === 'error' && (
                    <p className="text-red-500 text-sm">Что-то пошло не так. Пожалуйста, попробуйте еще раз.</p>
                  )}
                </form>
              )}
              
              <p className="text-[10px] text-brand-grey uppercase tracking-widest pt-4">
                Минимализм • Качество • Эксклюзивность
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
