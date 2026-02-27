import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types';
import { SEARCH_SUGGESTIONS, ALL_CATEGORIES, TOP_NAV } from '../constants';
import { Search, ChevronRight, SlidersHorizontal, ChevronDown, Star } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export const Home: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [sortBy, setSortBy] = useState('по популярности');
  const [isSortOpen, setIsSortOpen] = useState(false);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data));
  }, []);

  const sortOptions = [
    'по популярности',
    'по величине скидки',
    'сначала дешевле',
    'сначала дороже',
    'по рейтингу',
    'по новизне'
  ];

  if (!category || category === 'all') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-20">
        <Helmet>
          <title>POLSEN | Выберите раздел</title>
        </Helmet>
        
        <div className="max-w-4xl w-full">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-20"
          >
            <h2 className="text-[10px] uppercase tracking-[0.5em] font-bold text-black/30 mb-6">Добро пожаловать в POLSEN</h2>
            <h1 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-tighter">Выберите свой стиль</h1>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {TOP_NAV.map((section, idx) => (
              <motion.div
                key={section}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link 
                  to={`/collection/${section === 'Женское' ? 'одежда' : section === 'Мужское' ? 'одежда' : 'одежда'}`}
                  className="group block relative aspect-[3/4] overflow-hidden bg-black/5 rounded-2xl"
                >
                  <img 
                    src={section === 'Женское' 
                      ? "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?q=80&w=800&auto=format&fit=crop" 
                      : "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=800&auto=format&fit=crop"
                    } 
                    alt={section}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 group-hover:bg-transparent transition-colors">
                    <span className="text-white text-3xl font-display font-bold uppercase tracking-widest drop-shadow-lg">
                      {section}
                    </span>
                    <div className="mt-4 overflow-hidden">
                      <div className="h-[2px] w-0 bg-white group-hover:w-full transition-all duration-500" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const currentCategory = category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Все товары';
  
  const filteredProducts = products.filter(p => 
    (p.category?.toLowerCase() || '').includes(category.toLowerCase()) || 
    (p.brand?.toLowerCase() || '').includes(category.toLowerCase())
  );

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'сначала дешевле') return a.price - b.price;
    if (sortBy === 'сначала дороже') return b.price - a.price;
    if (sortBy === 'по новизне') return b.id - a.id;
    return 0;
  });

  return (
    <div className="max-w-[1600px] mx-auto px-6 pt-24 pb-32">
      <Helmet>
        <title>{`${currentCategory} | POLSEN`}</title>
        <meta name="description" content={`Shop the latest ${currentCategory} at POLSEN. Curated minimalism for the modern individual.`} />
      </Helmet>

      {/* Minimal Header */}
      <div className="mb-16">
        <div className="flex items-end justify-between">
          <h1 className="text-2xl font-display font-medium tracking-tight uppercase">
            {currentCategory}
          </h1>
          
          <div className="flex items-center gap-8 relative">
            <button className="text-[10px] uppercase tracking-[0.2em] font-bold hover:opacity-50 transition-opacity">
              Фильтры
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] font-bold hover:opacity-50 transition-opacity"
              >
                <div className="flex flex-col gap-[2px]">
                  <div className="w-3 h-[1px] bg-black" />
                  <div className="w-2 h-[1px] bg-black" />
                  <div className="w-2.5 h-[1px] bg-black" />
                </div>
                {sortBy}
                <ChevronDown size={12} className={`transition-transform duration-300 ${isSortOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isSortOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsSortOpen(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-4 w-64 bg-white border border-black/5 shadow-2xl z-20 py-4"
                    >
                      {sortOptions.map(option => (
                        <button
                          key={option}
                          onClick={() => {
                            setSortBy(option);
                            setIsSortOpen(false);
                          }}
                          className={`w-full text-left px-6 py-3 text-[11px] uppercase tracking-widest transition-colors ${
                            sortBy === option ? 'font-bold text-black' : 'text-brand-grey hover:bg-black/5'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Full Width Grid */}
      <main>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-16">
          {sortedProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="py-32 text-center space-y-4">
            <p className="text-brand-grey text-sm">В данной категории пока нет товаров.</p>
            <Link to="/" className="inline-block text-[10px] font-bold uppercase tracking-widest border-b border-black pb-1">
              Вернуться на главную
            </Link>
          </div>
        )}
      </main>

      {/* Loyalty Program Banner */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-black text-white rounded-[3rem] p-12 lg:p-20 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-12"
          >
            <div className="relative z-10 max-w-xl text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
                <Star className="text-yellow-400 fill-yellow-400" size={24} />
                <span className="text-[12px] uppercase tracking-[0.4em] font-bold">POLSEN PRIVILEGE</span>
              </div>
              <h2 className="text-4xl lg:text-6xl font-display font-bold uppercase tracking-tight mb-8 leading-[0.9]">
                Присоединяйтесь к клубу привилегий
              </h2>
              <p className="text-lg text-white/60 mb-10 leading-relaxed">
                Получайте 5% кэшбэк баллами с каждой покупки, доступ к закрытым распродажам и персональные подарки.
              </p>
              <Link to="/register" className="inline-block bg-white text-black px-12 py-6 rounded-full text-[12px] font-bold uppercase tracking-widest hover:bg-white/90 transition-all">
                Стать участником
              </Link>
            </div>
            
            <div className="relative z-10 flex flex-col items-center lg:items-end gap-4">
              <div className="text-8xl lg:text-[12rem] font-display font-bold leading-none opacity-20">5%</div>
              <div className="text-[14px] uppercase tracking-[0.3em] font-bold text-white/40 text-right">CASHBACK POINTS</div>
            </div>

            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full -mr-64 -mt-64 blur-[120px]" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-white/5 rounded-full -ml-32 -mb-32 blur-[80px]" />
          </motion.div>
        </div>
      </section>
    </div>
  );
};
