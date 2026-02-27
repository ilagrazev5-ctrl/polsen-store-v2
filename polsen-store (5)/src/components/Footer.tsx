import React from 'react';
import { BRAND_INFO } from '../constants';
import { Instagram, Twitter, Facebook } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-black/5 pt-24 pb-12">
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between gap-16 mb-24">
          <div className="space-y-8">
            <h2 className="text-xl font-display font-bold tracking-[0.5em] uppercase">POLSEN</h2>
            <p className="text-brand-grey text-[11px] uppercase tracking-widest leading-relaxed max-w-xs">
              {BRAND_INFO.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-12 lg:gap-24">
            <div className="space-y-6">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold">Помощь</h3>
              <ul className="space-y-3 text-[10px] uppercase tracking-widest text-brand-grey">
                <li><a href="#" className="hover:text-black transition-colors">Доставка</a></li>
                <li><a href="#" className="hover:text-black transition-colors">Возврат</a></li>
                <li><a href="#" className="hover:text-black transition-colors">Контакты</a></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold">Соцсети</h3>
              <ul className="space-y-3 text-[10px] uppercase tracking-widest text-brand-grey">
                <li><a href="#" className="hover:text-black transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-black transition-colors">Telegram</a></li>
                <li><a href="#" className="hover:text-black transition-colors">VK</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-12 border-t border-black/5">
          <p className="text-[9px] text-brand-grey uppercase tracking-[0.3em]">
            © 2026 POLSEN STORE. ВСЕ ПРАВА ЗАЩИЩЕНЫ.
          </p>
          <div className="flex gap-8 text-[9px] text-brand-grey uppercase tracking-[0.3em]">
            <a href="#" className="hover:text-black">Условия</a>
            <a href="#" className="hover:text-black">Приватность</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
