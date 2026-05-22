import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import { formatCurrency } from '../utils/currencies';
import Button from './Button';

export default function UPIPayment({ amount, currency, onConfirm, onCancel }) {
  const canvasRef = useRef(null);
  const upiId = 'odooposcafe@upi';
  
  // Generate UPI payment string
  const upiString = `upi://pay?pa=${upiId}&pn=Odoo POS Cafe&am=${amount.toFixed(2)}&cu=${currency}`;

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, upiString, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      }, (error) => {
        if (error) console.error('QR Code generation error:', error);
      });
    }
  }, [upiString]);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Amount to Pay</p>
        <p className="text-3xl font-bold text-primary-600 mb-6">
          {formatCurrency(amount, currency)}
        </p>
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gradient-to-br from-primary-50 to-purple-50 dark:from-gray-700 dark:to-gray-800 p-6 rounded-2xl mb-4"
        >
          <div className="bg-white p-4 rounded-xl inline-block shadow-lg mb-4">
            <canvas ref={canvasRef} />
          </div>
          
          <div className="bg-white dark:bg-gray-800 px-4 py-3 rounded-lg shadow-sm">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">UPI ID</p>
            <p className="font-mono font-bold text-gray-900 dark:text-white text-sm">{upiId}</p>
          </div>
        </motion.div>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            📱 Scan QR code with any UPI app or use the UPI ID above
          </p>
        </div>
      </div>
      
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button onClick={onConfirm} className="flex-1">
          Payment Confirmed
        </Button>
      </div>
    </div>
  );
}
