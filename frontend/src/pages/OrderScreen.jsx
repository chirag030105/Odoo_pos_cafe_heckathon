import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsAPI, tablesAPI, ordersAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { formatCurrency } from '../utils/currencies';
import Button from '../components/Button';
import PaymentModal from '../components/PaymentModal';
import ProductModal from '../components/ProductModal';

export default function OrderScreen() {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const { currency, country } = useAuthStore();
  const { 
    setCurrentTable, 
    items: getItems, 
    addItem, 
    updateQuantity, 
    removeItem, 
    clearCart, 
    getTotal,
    loadOrderIntoCart 
  } = useCartStore();
  
  const [products, setProducts] = useState([]);
  const [table, setTable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const categories = ['All', 'Pizza', 'Pasta', 'Burger', 'Coffee', 'Snacks', 'Water'];

  // Get items as array (not function)
  const items = getItems();

  useEffect(() => {
    if (tableId) {
      setCurrentTable(tableId);
      fetchData();
    }
  }, [tableId]);

  const fetchData = async () => {
    try {
      const productsRes = await productsAPI.getAll();
      setProducts(productsRes.data);
      
      // Fetch table info
      try {
        const tableRes = await tablesAPI.getById(tableId);
        setTable(tableRes.data);
        
        // Load existing pending orders for this table into cart
        if (tableRes.data.activeOrders && tableRes.data.activeOrders.length > 0) {
          try {
            const ordersRes = await ordersAPI.getAll();
            const tableOrders = ordersRes.data.filter(order => 
              order.table._id === tableId && 
              order.paymentStatus === 'pending' &&
              order.status !== 'completed' && 
              order.status !== 'cancelled'
            );
            
            // Load last pending order into cart if exists
            if (tableOrders.length > 0) {
              const lastOrder = tableOrders[tableOrders.length - 1];
              loadOrderIntoCart(tableId, lastOrder.items);
              toast.success('Loaded existing order');
            }
          } catch (orderErr) {
            console.log('No existing orders to load');
          }
        }
      } catch (err) {
        console.log('Table not found, using default');
        setTable({ name: `Table ${tableId}`, number: tableId, _id: tableId });
      }
    } catch (error) {
      toast.error('Failed to load products');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  const subtotal = getTotal();
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setShowPayment(true);
  };

  const handleQuickAdd = (product) => {
    // If product has variants or addons, show modal
    if ((product.variants && product.variants.length > 0) || 
        (product.addons && product.addons.length > 0)) {
      setSelectedProduct(product);
    } else {
      // Quick add without modal
      addItem(product);
      toast.success(`${product.name} added to cart`);
    }
  };

  const handleAddFromModal = (product, quantity) => {
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    toast.success(`${product.name} added to cart`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
      <div className="lg:col-span-2 space-y-4 lg:space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
            {table?.name}
          </h1>
          <Button variant="secondary" onClick={() => navigate('/floor')}>
            Back to Floor
          </Button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 lg:px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors text-sm lg:text-base ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          {filteredProducts.map((product) => {
            const cartItem = items.find(item => item.product._id === product._id);
            const quantity = cartItem ? cartItem.quantity : 0;
            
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
                    className="w-full h-40 sm:h-48 object-cover hover:opacity-90 transition-opacity"
                  />
                  <span className="absolute top-2 right-2 text-xs bg-gray-900/80 text-white px-2 py-1 rounded font-mono">
                    {product.itemCode}
                  </span>
                </div>
                <div className="p-3 lg:p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 
                      className="font-semibold text-gray-800 dark:text-white cursor-pointer hover:text-purple-600 text-sm lg:text-base"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.name}
                    </h3>
                    <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 px-2 py-1 rounded">
                      {product.category}
                    </span>
                  </div>
                  <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">{product.description}</p>
                  <p className="text-base lg:text-lg font-bold text-purple-600 dark:text-purple-400 mb-3">
                    {formatCurrency(product.basePrice, currency)}
                  </p>
                  
                  {quantity === 0 ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleQuickAdd(product)}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg transition-colors text-sm lg:text-base"
                    >
                      Add
                    </motion.button>
                  ) : (
                    <div className="flex items-center justify-between bg-purple-600 text-white rounded-lg p-2">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => updateQuantity(product._id, quantity - 1)}
                        className="hover:bg-purple-700 p-1 rounded transition-colors"
                      >
                        <Minus size={18} />
                      </motion.button>
                      <span className="font-semibold">{quantity}</span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => updateQuantity(product._id, quantity + 1)}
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
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 lg:p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 mb-4 lg:mb-6">
            <ShoppingCart className="w-5 h-5 lg:w-6 lg:h-6 text-primary-600" />
            <h2 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white">Cart</h2>
          </div>

          <div className="space-y-3 lg:space-y-4 max-h-64 lg:max-h-96 overflow-y-auto mb-4 lg:mb-6">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.product._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-2 lg:gap-3 p-2 lg:p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm lg:text-base truncate">{item.product.name}</h4>
                    <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400">
                      {formatCurrency(item.price, currency)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-1 lg:gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                      className="p-1 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300"
                    >
                      <Minus className="w-3 h-3 lg:w-4 lg:h-4" />
                    </motion.button>
                    <span className="w-6 lg:w-8 text-center font-medium text-sm lg:text-base">{item.quantity}</span>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                      className="p-1 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300"
                    >
                      <Plus className="w-3 h-3 lg:w-4 lg:h-4" />
                    </motion.button>
                  </div>
                  
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeItem(item.product._id)}
                    className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  >
                    <Trash2 className="w-3 h-3 lg:w-4 lg:h-4" />
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {items.length === 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8 text-sm lg:text-base">
                Cart is empty
              </p>
            )}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
            <div className="flex justify-between text-gray-600 dark:text-gray-400 text-sm lg:text-base">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal, currency)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400 text-sm lg:text-base">
              <span>Tax (10%)</span>
              <span>{formatCurrency(tax, currency)}</span>
            </div>
            <div className="flex justify-between text-lg lg:text-xl font-bold text-gray-900 dark:text-white">
              <span>Total</span>
              <span>{formatCurrency(total, currency)}</span>
            </div>
          </div>

          <Button
            onClick={handleCheckout}
            className="w-full mt-4 lg:mt-6"
            disabled={items.length === 0}
          >
            Proceed to Payment
          </Button>
        </div>
      </div>

      {showPayment && (
        <PaymentModal
          total={total}
          currency={currency}
          country={country}
          tableId={tableId}
          items={items}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            clearCart();
            navigate('/floor');
          }}
        />
      )}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          currency={currency}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddFromModal}
        />
      )}
    </div>
  );
}
