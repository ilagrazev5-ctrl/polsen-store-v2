import React from 'react';
import { Product } from '../types';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="group"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-[3/4] mb-4 bg-[#F5F5F5] overflow-hidden">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          {product.is_new && !product.is_sale && (
            <span className="absolute top-4 left-4 text-[9px] uppercase tracking-[0.2em] font-bold text-black bg-white/80 backdrop-blur-sm px-2 py-1">
              New
            </span>
          )}
          {product.is_sale && (
            <span className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#82c99d] text-white flex flex-col items-center justify-center text-[9px] font-bold leading-tight shadow-sm">
              <span>50%</span>
              <span>sale</span>
            </span>
          )}
        </div>
        <div className="space-y-1 text-center mt-4">
          <h3 className="text-[12px] uppercase tracking-widest font-bold text-[#0a0a0a]">{product.brand}</h3>
          <p className="text-[11px] text-[#4a4a4a] truncate">{product.name}</p>
          <div className="flex justify-center items-center gap-2 mt-1">
            {product.is_sale && (
              <span className="text-[11px] text-[#9e9e9e] line-through">
                {(product.price * 2).toLocaleString()} ₽
              </span>
            )}
            <span className="text-[12px] font-medium text-[#0a0a0a]">
              {product.price.toLocaleString()} ₽
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
