import React, { useState } from 'react';
import { ShoppingBag, Menu, X, Search, User, ChevronRight, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../CartContext';
import { useAuth } from '../AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES_BY_SECTION, TOP_NAV, MENU_TABS } from '../constants';

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(MENU_TABS[0]);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  const categories = activeSection ? CATEGORIES_BY_SECTION[activeSection] || [] : [];
  
  const { totalItems } = useCart();
  const { logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setActiveSection(null);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white">
      {/* Main Header */}
      <div className="border-b border-black/5">
        <div className="max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex flex-col gap-1 group p-2 -ml-2"
            >
              <motion.div 
                animate={isMenuOpen ? { rotate: 45, y: 5.5 } : { rotate: 0, y: 0 }}
                className="w-6 h-[1.5px] bg-black transition-all" 
              />
              <motion.div 
                animate={isMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                className="w-4 h-[1.5px] bg-black transition-all" 
              />
              <motion.div 
                animate={isMenuOpen ? { rotate: -45, y: -5.5 } : { rotate: 0, y: 0 }}
                className="w-6 h-[1.5px] bg-black transition-all" 
              />
            </button>
          </div>

          <Link to="/" className="absolute left-1/2 -translate-x-1/2">
            <h1 className="text-sm font-display font-bold tracking-[0.8em] uppercase">POLSEN</h1>
          </Link>

          <div className="flex items-center gap-1">
            {isAdmin && (
              <Link to="/admin" className="hidden sm:block text-[9px] font-bold uppercase tracking-widest border border-black px-2 py-0.5 rounded-full mr-2">
                Админ
              </Link>
            )}
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 hover:bg-black/5 rounded-full transition-colors"
            >
              <Search size={18} strokeWidth={1} />
            </button>
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="p-2 hover:bg-black/5 rounded-full transition-colors"
              >
                <User size={18} strokeWidth={1} className={isAuthenticated ? "text-emerald-600" : ""} />
              </button>
              
              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white border border-black/5 shadow-2xl z-20 py-2 rounded-xl overflow-hidden"
                    >
                      {isAuthenticated ? (
                        <>
                          <div className="px-4 py-2 border-b border-black/5 mb-1 bg-black/[0.02]">
                            <p className="text-[9px] uppercase tracking-widest text-brand-grey">Вы вошли как</p>
                            <p className="text-[11px] font-bold truncate mb-2">ilagrazev5@gmail.com</p>
                            <div className="flex items-center gap-2 bg-black text-white px-2 py-1 rounded-lg w-fit">
                              <Star size={10} className="text-yellow-400 fill-yellow-400" />
                              <span className="text-[9px] font-bold uppercase tracking-widest">1,250 баллов</span>
                            </div>
                          </div>
                          <Link 
                            to="/profile" 
                            onClick={() => setIsProfileOpen(false)}
                            className="block w-full text-left px-4 py-2 text-[11px] uppercase tracking-widest hover:bg-black/5 transition-colors"
                          >
                            Личный кабинет
                          </Link>
                          <button 
                            onClick={() => {
                              handleLogout();
                              setIsProfileOpen(false);
                            }}
                            className="block w-full text-left px-4 py-2 text-[11px] uppercase tracking-widest text-red-500 hover:bg-red-50 transition-colors"
                          >
                            Выйти
                          </button>
                        </>
                      ) : (
                        <>
                          <Link 
                            to="/login" 
                            onClick={() => setIsProfileOpen(false)}
                            className="block w-full text-left px-4 py-2 text-[11px] uppercase tracking-widest hover:bg-black/5 transition-colors"
                          >
                            Войти
                          </Link>
                          <Link 
                            to="/register" 
                            onClick={() => setIsProfileOpen(false)}
                            className="block w-full text-left px-4 py-2 text-[11px] uppercase tracking-widest hover:bg-black/5 transition-colors"
                          >
                            Регистрация
                          </Link>
                        </>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            <Link to="/cart" className="p-2 hover:bg-black/5 rounded-full transition-colors relative">
              <ShoppingBag size={18} strokeWidth={1} />
              {totalItems > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-black text-white text-[7px] w-3 h-3 flex items-center justify-center rounded-full font-bold">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Side Drawer Navigation - The "3 stripes" menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="fixed inset-0 bg-black/20 backdrop-blur-[4px] z-[60]"
            />
            <motion.div 
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-4 left-4 bottom-4 w-[320px] bg-white rounded-3xl z-[70] shadow-2xl overflow-hidden flex flex-col border border-black/5"
            >
              <div className="p-6 flex items-center justify-between border-b border-black/5">
                <h2 className="text-[10px] uppercase tracking-[0.3em] font-bold text-black/30">Меню</h2>
                <button onClick={closeMenu} className="p-2 hover:bg-black/5 rounded-full transition-colors">
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-6">
                <div className="space-y-2">
                  {/* Section Selection (Women, Men) */}
                  {!activeSection ? (
                    <div className="flex flex-col gap-4">
                      {TOP_NAV.map(section => (
                        <button
                          key={section}
                          onClick={() => setActiveSection(section)}
                          className="flex items-center justify-between py-5 px-4 rounded-2xl hover:bg-black/5 transition-all group"
                        >
                          <span className="text-2xl font-display font-bold uppercase tracking-widest">
                            {section}
                          </span>
                          <ChevronRight size={20} className="text-black/10 group-hover:text-black transition-colors" />
                        </button>
                      ))}
                      
                      <div className="grid grid-cols-2 gap-3 mt-8">
                        {MENU_TABS.filter(t => t !== 'каталог').map(tab => (
                          <button key={tab} className="py-4 rounded-xl border border-black/5 text-[9px] uppercase tracking-widest font-bold hover:bg-black hover:text-white transition-all">
                            {tab}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <button 
                        onClick={() => setActiveSection(null)}
                        className="text-[9px] uppercase tracking-widest font-bold text-black/40 hover:text-black flex items-center gap-2 mb-6"
                      >
                        <ChevronRight size={12} className="rotate-180" /> Назад
                      </button>
                      
                      <h3 className="text-3xl font-display font-bold uppercase mb-8 px-2">{activeSection}</h3>
                      
                      <div className="space-y-2">
                        {categories.map(cat => (
                          <Link 
                            key={cat} 
                            to={`/collection/${cat.toLowerCase()}`} 
                            onClick={closeMenu}
                            className="flex items-center justify-between py-4 px-4 rounded-xl hover:bg-black/5 transition-all group"
                          >
                            <span className="text-[12px] uppercase tracking-widest font-bold text-black">
                              {cat}
                            </span>
                            <ChevronRight size={16} className="text-black/10 group-hover:text-black transition-colors" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 border-t border-black/5 bg-black/[0.01]">
                <div className="flex flex-col gap-4">
                  <Link to="/profile" onClick={closeMenu} className="flex items-center justify-between py-3 px-4 rounded-xl border border-black/10 hover:bg-black/5 transition-all">
                    <span className="text-[10px] uppercase tracking-widest font-bold">Личный кабинет</span>
                    <User size={14} />
                  </Link>
                  <Link to="/cart" onClick={closeMenu} className="flex items-center justify-between py-3 px-4 rounded-xl bg-black text-white transition-transform hover:scale-[1.02]">
                    <span className="text-[10px] uppercase tracking-widest font-bold">Корзина</span>
                    <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">{totalItems}</span>
                  </Link>
                  <div className="text-[9px] uppercase tracking-widest font-bold text-brand-grey text-center mt-2">
                    POLSEN STORE © 2026
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Search Bar Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-14 left-0 right-0 bg-white border-b border-black/10 p-4 z-40"
          >
            <div className="max-w-3xl mx-auto relative">
              <input 
                autoFocus
                type="text" 
                placeholder="Поиск по каталогу..." 
                className="w-full bg-black/5 border-none rounded-none px-4 py-3 text-sm focus:ring-0"
              />
              <button 
                onClick={() => setIsSearchOpen(false)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-grey hover:text-black"
              >
                <X size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
