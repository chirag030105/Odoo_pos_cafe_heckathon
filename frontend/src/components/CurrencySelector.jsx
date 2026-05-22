import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { currencies } from '../utils/currencies';

export default function CurrencySelector() {
  const [isOpen, setIsOpen] = useState(false);
  const { currency, setCurrency, setCountry } = useAuthStore();
  
  const selectedCurrency = currencies.find(c => c.code === currency) || currencies[0];

  const handleSelect = (curr) => {
    setCurrency(curr.code);
    setCountry(curr.country);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600"
      >
        <span className="text-xl">{selectedCurrency.flag}</span>
        <span className="font-medium text-gray-700 dark:text-gray-200">{selectedCurrency.code}</span>
        <ChevronDown className="w-4 h-4 text-gray-500" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg z-50"
          >
            {currencies.map((curr) => (
              <motion.button
                key={curr.code}
                whileHover={{ backgroundColor: 'rgba(124, 58, 237, 0.1)' }}
                onClick={() => handleSelect(curr)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-primary-50 dark:hover:bg-primary-900/20 first:rounded-t-lg last:rounded-b-lg"
              >
                <span className="text-xl">{curr.flag}</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white">{curr.code}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{curr.name}</div>
                </div>
                {curr.code === currency && (
                  <div className="w-2 h-2 bg-primary-600 rounded-full" />
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
