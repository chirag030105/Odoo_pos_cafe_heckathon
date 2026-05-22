import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Banknote, Check, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersAPI, emailAPI } from '../services/api';
import { formatCurrency } from '../utils/currencies';
import Button from './Button';
import UPIPayment from './UPIPayment';
import CashPayment from './CashPayment';

export default function PaymentModal({ total, currency, country, tableId, tableName, items, onClose, onSuccess }) {
  const [step, setStep] = useState('method');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [cashReceived, setCashReceived] = useState(0);
  const [changeReturned, setChangeReturned] = useState(0);

  // Always show all three payment methods
  const paymentMethods = [
    { id: 'cash', label: 'Cash', icon: Banknote },
    { id: 'card', label: 'Card', icon: CreditCard },
    { id: 'upi', label: 'UPI / QR', icon: QrCode }
  ];

  const handleMethodSelect = (methodId) => {
    setPaymentMethod(methodId);
    if (methodId === 'cash') {
      setStep('cash');
    } else if (methodId === 'upi') {
      setStep('upi');
    } else {
      setStep('email');
    }
  };

  const handleCashConfirm = (received, change) => {
    setCashReceived(received);
    setChangeReturned(change);
    setStep('email');
  };

  const handleUPIConfirm = async () => {
    setLoading(true);
    try {
      const orderType = tableId ? 'table' : 'online';
      const orderData = {
        orderType,
        table: tableId || null,
        tableNumber: tableName || null,
        items: items.map(item => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.price,
          status: 'to-cook'
        })),
        currency,
        paymentMethod: 'upi',
        paymentStatus: 'paid',
        status: 'confirmed',
        customerEmail: email || 'customer@example.com'
      };

      await ordersAPI.create(orderData);
      
      setStep('success');
      
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (error) {
      toast.error('Payment failed');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async () => {
    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      const orderType = tableId ? 'table' : 'online';
      const orderData = {
        orderType,
        table: tableId || null,
        tableNumber: tableName || null,
        items: items.map(item => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.price,
          status: 'to-cook'
        })),
        currency,
        paymentMethod,
        paymentStatus: 'paid',
        status: 'confirmed',
        customerEmail: email,
        cashReceived: paymentMethod === 'cash' ? cashReceived : 0,
        changeReturned: paymentMethod === 'cash' ? changeReturned : 0
      };

      const { data: order } = await ordersAPI.create(orderData);

      // Send email receipt
      try {
        await emailAPI.sendReceipt({
          to: email,
          orderNumber: order.orderNumber,
          items: order.items,
          total: order.total,
          currency
        });
      } catch (emailError) {
        console.log('Email send failed, but order created');
      }

      setStep('success');
      
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (error) {
      toast.error('Payment failed');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    onSuccess();
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {step === 'method' && 'Select Payment Method'}
              {step === 'cash' && 'Cash Payment'}
              {step === 'upi' && 'UPI Payment'}
              {step === 'email' && 'Enter Email'}
              {step === 'success' && 'Payment Successful'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {step === 'method' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Amount</p>
                <p className="text-4xl font-bold text-primary-600">
                  {formatCurrency(total, currency)}
                </p>
              </div>
              
              <div className="space-y-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <motion.button
                      key={method.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleMethodSelect(method.id)}
                      className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 dark:hover:border-primary-600 transition-all group"
                    >
                      <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center group-hover:bg-primary-600 transition-colors">
                        <Icon className="w-6 h-6 text-primary-600 group-hover:text-white transition-colors" />
                      </div>
                      <div className="flex-1 text-left">
                        <span className="text-lg font-semibold text-gray-900 dark:text-white block">
                          {method.label}
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {method.id === 'cash' && 'Pay with cash at counter'}
                          {method.id === 'card' && 'Credit or Debit card'}
                          {method.id === 'upi' && 'Scan QR code to pay'}
                        </span>
                      </div>
                      <div className="w-8 h-8 rounded-full border-2 border-gray-300 dark:border-gray-600 group-hover:border-primary-600 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-transparent group-hover:bg-primary-600"></div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'cash' && (
            <CashPayment
              total={total}
              currency={currency}
              onConfirm={handleCashConfirm}
              onCancel={onClose}
            />
          )}

          {step === 'upi' && (
            <UPIPayment
              amount={total}
              currency={currency}
              onConfirm={handleUPIConfirm}
              onCancel={onClose}
            />
          )}

          {step === 'email' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email for receipt
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="you@example.com"
                />
              </div>
              
              <div className="flex gap-3">
                <Button variant="secondary" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleEmailSubmit} disabled={loading} className="flex-1">
                  {loading ? 'Processing...' : 'Confirm Payment'}
                </Button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.5 }}
                className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto"
              >
                <Check className="w-10 h-10 text-green-600" />
              </motion.div>
              
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Payment Successful!
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Receipt sent to {email}
                </p>
              </div>
              
              <p className="text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                We assume that you have received your order. You can share your valuable feedback.
              </p>
              
              <Button onClick={handleContinue} className="w-full">
                Continue
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
