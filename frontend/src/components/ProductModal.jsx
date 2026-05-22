import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus } from 'lucide-react';
import { formatCurrency } from '../utils/currencies';

export default function ProductModal({ product, currency, onClose, onAddToCart }) {
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants && product.variants.length > 0 ? product.variants[0] : null
  );
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const toggleAddon = (addon) => {
    if (selectedAddons.find(a => a.name === addon.name)) {
      setSelectedAddons(selectedAddons.filter(a => a.name !== addon.name));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const calculatePrice = () => {
    const variantPrice = selectedVariant ? selectedVariant.price : product.basePrice;
    const addonsPrice = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
    return (variantPrice + addonsPrice) * quantity;
  };

  const handleAddToCart = () => {
    const finalPrice = calculatePrice() / quantity;
    onAddToCart({
      ...product,
      selectedVariant,
      selectedAddons,
      finalPrice
    }, quantity);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="relative">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-64 object-cover rounded-t-xl"
            />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-white/90 dark:bg-gray-800/90 rounded-full hover:bg-white dark:hover:bg-gray-700 transition-colors"
            >
              <X size={20} />
            </button>
            <span className="absolute top-4 left-4 text-sm bg-gray-900/80 text-white px-3 py-1 rounded font-mono">
              {product.itemCode}
            </span>
          </div>

          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {product.name}
                </h2>
                <span className="inline-block text-sm bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 px-3 py-1 rounded">
                  {product.category}
                </span>
              </div>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {formatCurrency(product.basePrice, currency)}
              </p>
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {product.description}
            </p>

            {product.variants && product.variants.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Select Size
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.name}
                      onClick={() => setSelectedVariant(variant)}
                      className={`p-3 rounded-lg border-2 transition-colors ${
                        selectedVariant?.name === variant.name
                          ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                      }`}
                    >
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {variant.name}
                      </div>
                      <div className="text-sm text-purple-600 dark:text-purple-400">
                        {formatCurrency(variant.price, currency)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.addons && product.addons.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Add-ons
                </h3>
                <div className="space-y-2">
                  {product.addons.map((addon) => (
                    <label
                      key={addon.name}
                      className="flex items-center justify-between p-3 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-purple-300 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedAddons.find(a => a.name === addon.name)}
                          onChange={() => toggleAddon(addon)}
                          className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                        />
                        <span className="text-gray-900 dark:text-white">{addon.name}</span>
                      </div>
                      <span className="text-purple-600 dark:text-purple-400 font-semibold">
                        +{formatCurrency(addon.price, currency)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <span className="font-semibold text-gray-900 dark:text-white">Quantity</span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 rounded-lg bg-white dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-500 transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="text-xl font-bold text-gray-900 dark:text-white w-8 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 rounded-lg bg-white dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-500 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-6">
              <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
              <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {formatCurrency(calculatePrice(), currency)}
              </span>
            </div>

            <button
              onClick={handleAddToCart}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
