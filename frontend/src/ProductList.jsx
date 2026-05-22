import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Plus, Minus, Trash2, X, ArrowLeft, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { productsAPI, ordersAPI } from './services/api';
import { useAuthStore } from './store/authStore';
import { formatCurrency } from './utils/currencies';
import toast from 'react-hot-toast';
import ProductModal from './components/ProductModal';
import PaymentModal from './components/PaymentModal';

const ProductList = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const tableId = location.state?.tableId;
  const tableName = location.state?.tableName;
  
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState([]);
  const [tableOrders, setTableOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const { currency, country } = useAuthStore();

  useEffect(() => {
    fetchProducts();
    if (tableId) {
      fetchTableOrders();
    }
  }, [tableId]);

  const fetchProducts = async () => {
    try {
      const { data } = await productsAPI.getAll();
      setProducts(data);
    } catch (error) {
      toast.error('Failed to load products');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTableOrders = async () => {
    try {
      const { data } = await ordersAPI.getAll();
      const orders = data.filter(order => 
        order.table?._id === tableId && 
        order.status !== 'cancelled' &&
        order.paymentStatus !== 'paid'
      );
      setTableOrders(orders);
    } catch (error) {
      console.error('Failed to load table orders:', error);
    }
  };

  const getItemQuantity = (productId) => {
    const item = cart.find(i => i.id === productId);
    return item ? item.quantity : 0;
  };

  const addToCart = (product, quantity = 1) => {
    const existingItem = cart.find(i => i.id === product._id);
    const price = product.finalPrice || product.basePrice || product.price || 0;
    
    if (existingItem) {
      setCart(cart.map(i => 
        i.id === product._id ? { ...i, quantity: i.quantity + quantity } : i
      ));
    } else {
      setCart([...cart, { 
        id: product._id,
        name: product.name,
        price: price,
        image: product.image,
        itemCode: product.itemCode,
        quantity: quantity 
      }]);
    }
  };

  const decreaseQuantity = (productId) => {
    const item = cart.find(i => i.id === productId);
    if (item.quantity === 1) {
      setCart(cart.filter(i => i.id !== productId));
    } else {
      setCart(cart.map(i => 
        i.id === productId ? { ...i, quantity: i.quantity - 1 } : i
      ));
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(i => i.id !== productId));
  };

  const handleQuickAdd = (product) => {
    // If product has variants or addons, show modal
    if ((product.variants && product.variants.length > 0) || 
        (product.addons && product.addons.length > 0)) {
      setSelectedProduct(product);
    } else {
      // Quick add without modal
      addToCart(product);
      toast.success(`${product.name} added to cart`);
    }
  };

  const handleAddFromModal = (product, quantity) => {
    addToCart(product, quantity);
    toast.success(`${product.name} added to cart`);
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleSendToKitchen = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setLoading(true);
    try {
      const orderType = tableId ? 'table' : 'online';
      const orderData = {
        orderType,
        table: tableId || null,
        tableNumber: tableName || null,
        items: cartItems.map(item => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.price,
          status: 'to-cook'
        })),
        currency,
        paymentMethod: 'pending',
        paymentStatus: 'pending',
        status: 'to-cook',
        customerEmail: 'customer@example.com'
      };

      await ordersAPI.create(orderData);
      toast.success('Order sent to kitchen!');
      setCart([]);
      
      if (tableId) {
        fetchTableOrders(); // Refresh table orders
        // Don't navigate away, stay on page
      }
    } catch (error) {
      toast.error('Failed to send order');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setShowPayment(true);
  };

  const handlePaymentSuccess = () => {
    setCart([]);
    toast.success('Order placed successfully!');
    if (tableId) {
      navigate(`/table-orders/${tableId}`);
    }
  };

  // Convert cart to items format for PaymentModal
  const cartItems = cart.map(item => ({
    product: {
      _id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      itemCode: item.itemCode
    },
    quantity: item.quantity,
    price: item.price
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {tableId && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/floor')}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </motion.button>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Products</h1>
              {tableName && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ordering for {tableName}
                </p>
              )}
            </div>
          </div>
          <div className="lg:hidden flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg">
            <ShoppingCart size={20} />
            <span className="font-semibold">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </div>
        </div>

        {/* Table Orders Section */}
        {tableId && tableOrders.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              Active Orders for {tableName}
            </h2>
            
            <div className="space-y-3">
              {tableOrders.map((order) => (
                <div 
                  key={order._id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-3"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      order.status === 'to-cook' 
                        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        : order.status === 'preparing'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      {order.status === 'to-cook' ? 'To Cook' : 
                       order.status === 'preparing' ? 'Preparing' : 
                       order.status === 'completed' ? 'Ready' : order.status}
                    </span>
                  </div>
                  
                  <div className="space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-700 dark:text-gray-300">
                          {item.name} x{item.quantity}
                        </span>
                        <span className="text-gray-600 dark:text-gray-400">
                          {formatCurrency(item.price * item.quantity, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      Total: {formatCurrency(order.total, currency)}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      order.paymentStatus === 'paid'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                    }`}>
                      {order.paymentStatus === 'paid' ? 'Paid' : 'Pending Payment'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => {
            const quantity = getItemQuantity(product._id);
            
            return (
              <motion.div 
                key={product._id} 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden"
              >
                <div 
                  className="relative cursor-pointer"
                  onClick={() => setSelectedProduct(product)}
                >
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-48 object-cover hover:opacity-90 transition-opacity"
                  />
                  <span className="absolute top-2 right-2 text-xs bg-gray-900/80 text-white px-2 py-1 rounded font-mono">
                    {product.itemCode}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 
                      className="font-semibold text-gray-800 dark:text-white cursor-pointer hover:text-purple-600"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.name}
                    </h3>
                    <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 px-2 py-1 rounded">
                      {product.category}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{product.description}</p>
                  <p className="text-lg font-bold text-purple-600 dark:text-purple-400 mb-3">
                    {formatCurrency(product.basePrice, currency)}
                  </p>
                  
                  {quantity === 0 ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleQuickAdd(product)}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg transition-colors"
                    >
                      Add
                    </motion.button>
                  ) : (
                    <div className="flex items-center justify-between bg-purple-600 text-white rounded-lg p-2">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => decreaseQuantity(product._id)}
                        className="hover:bg-purple-700 p-1 rounded transition-colors"
                      >
                        <Minus size={18} />
                      </motion.button>
                      <span className="font-semibold">{quantity}</span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => addToCart(product)}
                        className="hover:bg-purple-700 p-1 rounded transition-colors"
                      >
                        <Plus size={18} />
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sticky top-6">
          <div className="flex items-center gap-2 mb-6">
            <ShoppingCart className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Cart</h2>
            <span className="ml-auto bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </div>

          {tableId && tableName && (
            <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm font-medium text-green-800 dark:text-green-300">
                🍽️ {tableName}
              </p>
            </div>
          )}

          {!tableId && (
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                🏠 Online Order
              </p>
            </div>
          )}

          <div className="space-y-4 max-h-96 overflow-y-auto mb-6">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 dark:text-white truncate">{item.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatCurrency(item.price, currency)} × {item.quantity}
                    </p>
                    <p className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                      {formatCurrency(item.price * item.quantity, currency)}
                    </p>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-1">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => decreaseQuantity(item.id)}
                        className="p-1 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300"
                      >
                        <Minus className="w-3 h-3" />
                      </motion.button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => addToCart({ _id: item.id, name: item.name, basePrice: item.price, image: item.image, itemCode: item.itemCode })}
                        className="p-1 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300"
                      >
                        <Plus className="w-3 h-3" />
                      </motion.button>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {cart.length === 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                Cart is empty
              </p>
            )}
          </div>

          {cart.length > 0 && (
            <>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Tax (10%)</span>
                  <span>{formatCurrency(tax, currency)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white">
                  <span>Total</span>
                  <span>{formatCurrency(total, currency)}</span>
                </div>
              </div>

              <div className="space-y-3 mt-6">
                <button
                  onClick={handleSendToKitchen}
                  disabled={loading}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send to Kitchen'}
                </button>
                
                <button
                  onClick={handleCheckout}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors"
                >
                  Proceed to Payment
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          currency={currency}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddFromModal}
        />
      )}

      {showPayment && (
        <PaymentModal
          total={total}
          currency={currency}
          country={country}
          tableId={tableId}
          tableName={tableName}
          items={cartItems}
          onClose={() => setShowPayment(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default ProductList;
