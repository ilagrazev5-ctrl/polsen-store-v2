import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Ruler, Info } from 'lucide-react';

interface SizeCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  category: string;
  onSizeSelect: (size: string) => void;
}

export const SizeCalculator: React.FC<SizeCalculatorProps> = ({ isOpen, onClose, category, onSizeSelect }) => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bodyType, setBodyType] = useState('average');
  const [result, setResult] = useState<string | null>(null);

  const calculateSize = () => {
    const h = parseInt(height);
    const w = parseInt(weight);
    
    if (!h || !w) return;

    let size = '';
    if (category.includes('Footwear')) {
      // Simple mock logic for footwear
      if (h < 160) size = '38';
      else if (h < 170) size = '40';
      else if (h < 180) size = '42';
      else size = '44';
    } else {
      // Simple mock logic for clothing
      const bmi = w / ((h / 100) ** 2);
      if (bmi < 18.5) size = 'XS';
      else if (bmi < 22) size = 'S';
      else if (bmi < 25) size = 'M';
      else if (bmi < 30) size = 'L';
      else size = 'XL';
    }

    setResult(size);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-white max-w-lg w-full p-8 relative shadow-2xl rounded-2xl"
          >
            <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-black/5 rounded-full">
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-black text-white rounded-lg">
                <Ruler size={24} />
              </div>
              <h2 className="text-2xl font-display font-bold">Smart Size Finder</h2>
            </div>

            <p className="text-brand-grey text-sm mb-8">
              Enter your details and our algorithm will recommend the perfect fit for this {category.toLowerCase()} item.
            </p>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold">Height (cm)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="e.g. 180"
                    className="w-full px-4 py-3 border border-black/10 rounded-lg focus:outline-none focus:border-black"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold">Weight (kg)</label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="e.g. 75"
                    className="w-full px-4 py-3 border border-black/10 rounded-lg focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold">Body Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Slim', 'Average', 'Athletic'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setBodyType(type.toLowerCase())}
                      className={`py-3 text-xs uppercase tracking-widest border rounded-lg transition-all ${
                        bodyType === type.toLowerCase() ? 'bg-black text-white border-black' : 'border-black/10 hover:border-black'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={calculateSize}
                className="w-full bg-black text-white py-4 rounded-lg font-medium hover:bg-black/90 transition-all"
              >
                Calculate My Size
              </button>

              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 bg-black/5 rounded-xl text-center space-y-4"
                >
                  <p className="text-sm text-brand-grey uppercase tracking-widest">Recommended Size</p>
                  <h3 className="text-5xl font-display font-bold">{result}</h3>
                  <button
                    onClick={() => {
                      onSizeSelect(result);
                      onClose();
                    }}
                    className="text-xs font-bold uppercase tracking-[0.2em] underline underline-offset-8 hover:text-brand-grey transition-colors"
                  >
                    Select this size
                  </button>
                </motion.div>
              )}
            </div>

            <div className="mt-8 flex items-start gap-3 p-4 bg-blue-50 rounded-lg text-blue-700">
              <Info size={16} className="mt-0.5 shrink-0" />
              <p className="text-[10px] leading-relaxed">
                Our recommendation is based on standard industry measurements and customer feedback. For a more tailored fit, consider your personal preference for tight or loose clothing.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
