import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Plus, Minus, Check, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function CustomerOrder() {
  const { qrCode } = useParams();
  const navigate = useNavigate();
  
  const [table, setTable] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);

  const categories = ['All', 'Pizza', 'Burger', 'Coffee', 'Pasta', 'Snacks', 'Water'];

  useEffect(() => {
    fetchData();
  }, [qrCode]);

  const fetchData = async () => {
    try {
      const [tableRes, productsRes] = await Promise.all([
        axios.get(`${API_URL}/customer/table/${qrCode}`),
        axios.get(`${API_URL}/customer/products`)
      ]);
      setTable(tableRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      toast.error('Invalid QR code or table not found');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  const addToCart = (product) => {
    const existing = cart.find(item => item._id === product._id);
    if (existing) {
      setCart(cart.map(item =>
        item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    toast.success(`${product.name} added`);
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity === 0) {
      setCart(cart.filter(item => item._id !== productId));
    } else {
      setCart(cart.map(item =>
        item._id === productId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const getItemQuantity = (productId) => {
    const item = cart.find(i => i._id === productId);
    return item ? item.quantity : 0;
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.basePrice * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setShowCheckout(true);
  };

  const handleProceedToPayment = () => {
    if (!customerName.trim()) {
      toast.error('Please enter your name');
      return;
    }
    setShowCheckout(false);
    setShowPayment(true);
  };

  const handlePlaceOrder = async () => {
    if (!paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    try {
      const orderData = {
        tableId: table._id,
        items: cart.map(item => ({
          product: item._id,
          name: item.name,
          quantity: item.quantity,
          price: item.basePrice,
          status: 'to-cook'
        })),
        total,
        paymentMethod,
        customerName,
        customerPhone
      };

      await axios.post(`${API_URL}/customer/order`, orderData);
      
      setOrderSuccess(true);
      setCart([]);
      
      setTimeout(() => {
        setShowPayment(false);
        setOrderSuccess(false);
        toast.success('Order placed successfully!');
      }, 3000);
    } catch (error) {
      toast.error('Failed to place order');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!table) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
        <X className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Invalid QR Code</h1>
        <p className="text-gray-600">Please scan a valid table QR code</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-purple-600 text-white p-4 sticky top-0 z-40 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Odoo POS Cafe</h1>
            <p className="text-sm text-purple-100">{table.name}</p>
          </div>
          <button
            onClick={() => setShowCart(true)}
            className="relative bg-white text-purple-600 p-3 rounded-full"
          >
            <ShoppingCart size={24} />
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white p-4 sticky top-16 z-30 shadow-sm overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="p-4 grid grid-cols-2 gap-4">
        {filteredProducts.map(product => {
          const quantity = getItemQuantity(product._id);
          
          return (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-32 object-cover"
              />
              <div className="p-3">
                <h3 className="font-semibold text-sm text-gray-900 mb-1">{product.name}</h3>
                <p className="text-purple-600 font-bold mb-2">₹{product.basePrice}</p>
                
                {quantity === 0 ? (
                  <button
                    onClick={() => addToCart(product)}
                    className="w-full bg-purple-600 text-white py-2 rounded-lg text-sm font-medium"
                  >
                    Add
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-purple-600 text-white rounded-lg p-2">
                    <button
                      onClick={() => updateQuantity(product._id, quantity - 1)}
                      className="p-1"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="font-bold">{quantity}</span>
                    <button
                      onClick={() => updateQuantity(product._id, quantity + 1)}
                      className="p-1"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Floating Checkout Button */}
      {cart.length > 0 && !showCart && (
        <motion.button
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          onClick={handleCheckout}
          className="fixed bottom-4 left-4 right-4 bg-purple-600 text-white py-4 rounded-xl shadow-2xl font-bold text-lg z-50"
        >
          Checkout • ₹{total.toFixed(2)}
        </motion.button>
      )}

      {/* Cart Modal */}
      <AnimatePresence>
        {showCart && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-0 bg-white z-50 overflow-y-auto"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Your Cart</h2>
                <button onClick={() => setShowCart(false)} className="p-2">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                {cart.map(item => (
                  <div key={item._id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                    <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-purple-600 font-bold">₹{item.basePrice}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="p-1 bg-gray-200 rounded"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="font-bold w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-1 bg-gray-200 rounded"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2 mb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (10%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold text-lg"
              >
                Proceed to Checkout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-xl p-6 max-w-md w-full"
            >
              <h2 className="text-2xl font-bold mb-4">Your Details</h2>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Name *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone (Optional)</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="Enter your phone"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCheckout(false)}
                  className="flex-1 py-3 border border-gray-300 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleProceedToPayment}
                  className="flex-1 py-3 bg-purple-600 text-white rounded-lg font-medium"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPayment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-xl p-6 max-w-md w-full"
            >
              {orderSuccess ? (
                <div className="text-center py-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <Check className="w-10 h-10 text-green-600" />
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2">Order Placed!</h2>
                  <p className="text-gray-600">Your order has been sent to the kitchen</p>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold mb-4">Payment Method</h2>
                  <p className="text-xl font-bold text-purple-600 mb-6">Total: ₹{total.toFixed(2)}</p>
                  
                  <div className="space-y-3 mb-6">
                    <button
                      onClick={() => setPaymentMethod('upi')}
                      className={`w-full p-4 border-2 rounded-lg text-left ${
                        paymentMethod === 'upi' ? 'border-purple-600 bg-purple-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="font-semibold">UPI Payment</div>
                      <div className="text-sm text-gray-600">Pay via UPI QR Code</div>
                    </button>
                    
                    <button
                      onClick={() => setPaymentMethod('cash')}
                      className={`w-full p-4 border-2 rounded-lg text-left ${
                        paymentMethod === 'cash' ? 'border-purple-600 bg-purple-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="font-semibold">Cash</div>
                      <div className="text-sm text-gray-600">Pay at counter</div>
                    </button>
                    
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`w-full p-4 border-2 rounded-lg text-left ${
                        paymentMethod === 'card' ? 'border-purple-600 bg-purple-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="font-semibold">Card</div>
                      <div className="text-sm text-gray-600">Pay at counter</div>
                    </button>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowPayment(false)}
                      className="flex-1 py-3 border border-gray-300 rounded-lg font-medium"
                    >
                      Back
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={!paymentMethod}
                      className="flex-1 py-3 bg-purple-600 text-white rounded-lg font-medium disabled:opacity-50"
                    >
                      Place Order
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
