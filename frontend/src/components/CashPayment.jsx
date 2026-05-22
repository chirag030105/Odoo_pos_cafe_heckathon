import { useState } from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/currencies';
import Button from './Button';

export default function CashPayment({ total, currency, onConfirm, onCancel }) {
  const [cashReceived, setCashReceived] = useState('');
  
  const cashAmount = parseFloat(cashReceived) || 0;
  const change = cashAmount - total;
  const isValid = cashAmount >= total;

  const quickAmounts = [
    Math.ceil(total),
    Math.ceil(total / 10) * 10,
    Math.ceil(total / 50) * 50,
    Math.ceil(total / 100) * 100
  ].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);

  const handleConfirm = () => {
    if (!isValid) {
      return;
    }
    onConfirm(cashAmount, change);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Total Amount
          </label>
          <div className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-2xl font-bold text-gray-900 dark:text-white text-center">
            {formatCurrency(total, currency)}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Cash Received
          </label>
          <input
            type="number"
            value={cashReceived}
            onChange={(e) => setCashReceived(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white text-lg"
            min="0"
            step="0.01"
            autoFocus
          />
        </div>

        {quickAmounts.length > 0 && (
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Quick amounts:</p>
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map((amount) => (
                <motion.button
                  key={amount}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCashReceived(amount.toString())}
                  className="px-3 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
                >
                  {formatCurrency(amount, currency)}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg ${
            cashAmount === 0
              ? 'bg-gray-100 dark:bg-gray-700'
              : isValid
              ? 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500'
              : 'bg-red-100 dark:bg-red-900/30 border-2 border-red-500'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Change to Return
            </span>
            <span className={`text-2xl font-bold ${
              cashAmount === 0
                ? 'text-gray-500'
                : isValid
                ? 'text-green-700 dark:text-green-400'
                : 'text-red-700 dark:text-red-400'
            }`}>
              {formatCurrency(Math.max(0, change), currency)}
            </span>
          </div>
          
          {!isValid && cashAmount > 0 && (
            <p className="text-sm text-red-600 dark:text-red-400 mt-2">
              Insufficient amount. Need {formatCurrency(total - cashAmount, currency)} more.
            </p>
          )}
        </motion.div>
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button 
          onClick={handleConfirm} 
          disabled={!isValid || cashAmount === 0}
          className="flex-1"
        >
          Confirm Payment
        </Button>
      </div>
    </div>
  );
}
