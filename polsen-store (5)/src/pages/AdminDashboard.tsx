import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { Product } from '../types';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ALL_CATEGORIES, TOP_NAV } from '../constants';

const PREDEFINED_SIZES = [
  'ONE SIZE', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL',
  '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46',
  '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'
];

const PREDEFINED_COLORS = [
  'Black', 'White', 'Grey', 'Navy', 'Blue', 'Light Blue', 'Red', 'Pink', 
  'Green', 'Olive', 'Brown', 'Beige', 'Champagne', 'Ivory', 'Yellow', 'Orange', 'Purple', 'Multi'
];

export const AdminDashboard: React.FC = () => {
  const { token, isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [customSize, setCustomSize] = useState('');
  const [customColor, setCustomColor] = useState('');

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const toggleColor = (color: string) => {
    setSelectedColors(prev => prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data);
  };

  if (!isAdmin) {
    return <div className="pt-40 text-center">Access Denied</div>;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const formData = new FormData(e.currentTarget);
      
      const productData = {
        name: formData.get('name'),
        brand: formData.get('brand'),
        section: formData.get('section'),
        category: formData.get('category'),
        price: Number(formData.get('price')),
        image: formData.get('image'),
        description: formData.get('description'),
        stock: Number(formData.get('stock')),
        is_new: formData.get('is_new') === 'on',
        is_sale: formData.get('is_sale') === 'on',
        sizes: selectedSizes,
        colors: selectedColors,
      };

      const url = editingProduct?.id ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
      const method = editingProduct?.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingProduct(null);
        fetchProducts();
      } else {
        const error = await res.json();
        alert(`Ошибка: ${error.error || 'Неизвестная ошибка'}`);
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert('Произошла ошибка при сохранении товара');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async (id: number) => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
      } else {
        const error = await res.json();
        alert(`Ошибка при удалении: ${error.error || 'Неизвестная ошибка'}`);
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Произошла ошибка при удалении товара');
    } finally {
      setIsDeleting(false);
      setProductToDelete(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-32 pb-20">
      <div className="flex justify-between items-center mb-12">
        <h1 className="text-3xl font-display font-bold uppercase">Панель управления</h1>
        <button 
          onClick={() => { 
            setEditingProduct(null); 
            setSelectedSizes([]);
            setSelectedColors([]);
            setCustomSize('');
            setCustomColor('');
            setIsModalOpen(true); 
          }}
          className="bg-black text-white px-6 py-3 rounded-full flex items-center gap-2 hover:bg-black/90 transition-all"
        >
          <Plus size={20} /> Добавить товар
        </button>
      </div>

      <div className="bg-white border border-black/5 rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-black/5 text-[11px] uppercase tracking-widest font-bold">
            <tr>
              <th className="px-6 py-4">Товар</th>
              <th className="px-6 py-4">Бренд</th>
              <th className="px-6 py-4">Цена</th>
              <th className="px-6 py-4">Склад</th>
              <th className="px-6 py-4 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {products.map(product => (
              <tr key={product.id} className="hover:bg-black/[0.02] transition-colors">
                <td className="px-6 py-4 flex items-center gap-4">
                  <img src={product.image} className="w-12 h-12 object-cover rounded" alt="" />
                  <span className="text-sm font-medium">{product.name}</span>
                </td>
                <td className="px-6 py-4 text-sm text-brand-grey">{product.brand}</td>
                <td className="px-6 py-4 text-sm font-medium">{product.price.toLocaleString()} ₽</td>
                <td className="px-6 py-4 text-sm">{product.stock}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button 
                    type="button"
                    onClick={() => { 
                      setEditingProduct(product); 
                      setSelectedSizes(product.sizes || []);
                      setSelectedColors(product.colors || []);
                      setCustomSize('');
                      setCustomColor('');
                      setIsModalOpen(true); 
                    }}
                    className="p-2 hover:bg-black/5 rounded-full transition-colors inline-flex items-center justify-center"
                    title="Редактировать"
                  >
                    <Edit2 size={18} className="text-brand-grey" />
                  </button>
                  <button 
                    type="button"
                    onClick={() => setProductToDelete(product.id)}
                    className="p-2 hover:bg-red-50 rounded-full transition-colors inline-flex items-center justify-center"
                    title="Удалить"
                  >
                    <Trash2 size={18} className="text-red-500" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {productToDelete && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2 uppercase tracking-tight">Удалить товар?</h3>
              <p className="text-brand-grey text-sm mb-8">Это действие нельзя будет отменить. Товар будет навсегда удален из базы данных.</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 py-4 border border-black/10 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-black/5 transition-all"
                >
                  Отмена
                </button>
                <button 
                  disabled={isDeleting}
                  onClick={() => productToDelete && confirmDelete(productToDelete)}
                  className="flex-1 py-4 bg-red-500 text-white rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-red-600 transition-all disabled:opacity-50"
                >
                  {isDeleting ? 'Удаление...' : 'Удалить'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold uppercase">{editingProduct ? 'Редактировать товар' : 'Добавить новый товар'}</h2>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-[11px] uppercase font-bold mb-2">Название</label>
                <input name="name" defaultValue={editingProduct?.name} required className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-bold mb-2">Раздел</label>
                <select 
                  name="section" 
                  defaultValue={editingProduct?.section || 'Женское'} 
                  required 
                  className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none bg-white"
                >
                  {TOP_NAV.map(nav => (
                    <option key={nav} value={nav}>{nav}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase font-bold mb-2">Категория</label>
                <select 
                  name="category" 
                  defaultValue={editingProduct?.category || ALL_CATEGORIES[0]} 
                  required 
                  className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none bg-white"
                >
                  {ALL_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] uppercase font-bold mb-2">Бренд</label>
                <input name="brand" defaultValue={editingProduct?.brand} required className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-bold mb-2">Цена (₽)</label>
                <input name="price" type="number" step="any" defaultValue={editingProduct?.price} required className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-bold mb-2">Склад (кол-во)</label>
                <input name="stock" type="number" step="any" defaultValue={editingProduct?.stock || 10} required className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] uppercase font-bold mb-2">URL изображения</label>
                <input name="image" defaultValue={editingProduct?.image} required className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] uppercase font-bold mb-2">Описание</label>
                <textarea name="description" defaultValue={editingProduct?.description} rows={3} className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] uppercase font-bold mb-3">Размеры</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {PREDEFINED_SIZES.map(size => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border rounded-lg transition-colors ${selectedSizes.includes(size) ? 'bg-black text-white border-black' : 'bg-white text-black border-black/20 hover:border-black'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={customSize} 
                    onChange={e => setCustomSize(e.target.value)}
                    placeholder="Свой размер" 
                    className="border border-black/10 rounded-lg px-3 py-2 text-sm focus:border-black outline-none"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (customSize.trim() && !selectedSizes.includes(customSize.trim())) {
                          toggleSize(customSize.trim());
                          setCustomSize('');
                        }
                      }
                    }}
                  />
                  <button 
                    type="button"
                    onClick={() => {
                      if (customSize.trim() && !selectedSizes.includes(customSize.trim())) {
                        toggleSize(customSize.trim());
                        setCustomSize('');
                      }
                    }}
                    className="bg-black/5 hover:bg-black/10 px-4 rounded-lg text-xs font-bold uppercase"
                  >
                    Добавить
                  </button>
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] uppercase font-bold mb-3">Цвета</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {PREDEFINED_COLORS.map(color => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => toggleColor(color)}
                      className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border rounded-lg transition-colors ${selectedColors.includes(color) ? 'bg-black text-white border-black' : 'bg-white text-black border-black/20 hover:border-black'}`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={customColor} 
                    onChange={e => setCustomColor(e.target.value)}
                    placeholder="Свой цвет" 
                    className="border border-black/10 rounded-lg px-3 py-2 text-sm focus:border-black outline-none"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (customColor.trim() && !selectedColors.includes(customColor.trim())) {
                          toggleColor(customColor.trim());
                          setCustomColor('');
                        }
                      }
                    }}
                  />
                  <button 
                    type="button"
                    onClick={() => {
                      if (customColor.trim() && !selectedColors.includes(customColor.trim())) {
                        toggleColor(customColor.trim());
                        setCustomColor('');
                      }
                    }}
                    className="bg-black/5 hover:bg-black/10 px-4 rounded-lg text-xs font-bold uppercase"
                  >
                    Добавить
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" name="is_new" defaultChecked={editingProduct?.is_new} id="is_new" />
                <label htmlFor="is_new" className="text-[11px] uppercase font-bold">Новинка</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" name="is_sale" defaultChecked={editingProduct?.is_sale} id="is_sale" />
                <label htmlFor="is_sale" className="text-[11px] uppercase font-bold">Распродажа</label>
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="col-span-2 bg-black text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-black/90 transition-all mt-4 disabled:opacity-50"
              >
                {isSubmitting ? 'Сохранение...' : (editingProduct ? 'Обновить товар' : 'Создать товар')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
