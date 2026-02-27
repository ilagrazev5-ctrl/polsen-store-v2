import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'motion/react';
import { Product } from '../types';
import { useCart } from '../CartContext';
import { SizeCalculator } from '../components/SizeCalculator';
import { Ruler, ChevronLeft, ShoppingBag, Check } from 'lucide-react';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [isSizeCalcOpen, setIsSizeCalcOpen] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data) {
          setProduct(data);
          setSelectedColor(data.colors[0]);
          if (data.sizes?.length > 0) setSelectedSize(data.sizes[0]);
        }
      });
  }, [id]);

  if (!product) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    addItem(product, selectedSize, selectedColor);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <Helmet>
        <title>{`${product.name} | ${product.brand} | POLSEN`}</title>
        <meta name="description" content={product.description} />
      </Helmet>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[3/4] overflow-hidden bg-[#F5F5F5]">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] overflow-hidden bg-[#F5F5F5]">
              <img src={`https://picsum.photos/seed/${product.id}alt1/600/800`} alt="Alt" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="aspect-[3/4] overflow-hidden bg-[#F5F5F5]">
              <img src={`https://picsum.photos/seed/${product.id}alt2/600/800`} alt="Alt" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-16">
          <div className="space-y-6">
            <div className="flex flex-col gap-1 mb-8">
              <div className="w-10 h-[1px] bg-black" />
              <div className="w-6 h-[1px] bg-black" />
              <div className="w-8 h-[1px] bg-black" />
            </div>
            <div className="space-y-2">
              <h2 className="text-[10px] font-bold tracking-[0.3em] text-black uppercase">{product.brand}</h2>
              <h1 className="text-3xl font-display font-medium tracking-tight text-brand-grey lowercase">{product.name}</h1>
            </div>
            <p className="text-xl font-display font-semibold">{product.price.toLocaleString()} ₽</p>
          </div>

          <div className="space-y-12">
            {/* Size Selection */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase tracking-widest font-bold">Размер</label>
                <button 
                  onClick={() => setIsSizeCalcOpen(true)}
                  className="text-[10px] uppercase tracking-widest font-bold border-b border-black pb-0.5"
                >
                  Гид по размерам
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-4 text-[10px] font-bold uppercase tracking-widest border transition-all ${
                      selectedSize === size ? 'bg-black text-white border-black' : 'border-black/5 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Add to Cart */}
            <button
              onClick={handleAddToCart}
              disabled={isAdded}
              className={`w-full py-6 flex items-center justify-center gap-3 font-bold uppercase tracking-[0.2em] text-[10px] transition-all ${
                isAdded ? 'bg-emerald-500 text-white' : 'bg-black text-white hover:opacity-90'
              }`}
            >
              {isAdded ? 'Добавлено' : 'В корзину'}
            </button>
          </div>

          <div className="space-y-8 pt-12 border-t border-black/5">
            <p className="text-xs text-brand-grey leading-relaxed">
              {product.description}
            </p>
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <h4 className="text-[9px] uppercase tracking-widest font-bold">Доставка</h4>
                <p className="text-[10px] text-brand-grey">Бесплатная экспресс-доставка по всей России.</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-[9px] uppercase tracking-widest font-bold">Возврат</h4>
                <p className="text-[10px] text-brand-grey">14 дней на возврат товара в идеальном состоянии.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SizeCalculator 
        isOpen={isSizeCalcOpen} 
        onClose={() => setIsSizeCalcOpen(false)} 
        category={product.category}
        onSizeSelect={(size) => setSelectedSize(size)}
      />
    </div>
  );
};
