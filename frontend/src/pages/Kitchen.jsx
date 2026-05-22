import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { reportsAPI, ordersAPI } from '../services/api';
import { useSocket } from '../hooks/useSocket';

const stages = ['to-cook', 'preparing', 'completed'];
const stageLabels = {
  'to-cook': 'To Cook',
  'preparing': 'Preparing',
  'completed': 'Completed'
};

export default function Kitchen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  // Real-time updates
  useSocket('kitchen', {
    'new-order': (order) => {
      console.log('🍳 New order in kitchen:', order);
      toast.success(`New order: ${order.orderNumber}`);
      fetchOrders();
    },
    'order-updated': (order) => {
      console.log('🔄 Order updated in kitchen:', order);
      fetchOrders();
    }
  });

  const fetchOrders = async () => {
    try {
      const { data } = await reportsAPI.getKitchen();
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      toast.error('Failed to load kitchen orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStageChange = async (orderId, itemId, currentStage) => {
    const currentIndex = stages.indexOf(currentStage);
    if (currentIndex === stages.length - 1) return;

    const nextStage = stages[currentIndex + 1];
    
    try {
      await ordersAPI.updateItemStatus(orderId, itemId, nextStage);
      toast.success('Status updated');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStageStyle = (stage) => {
    switch (stage) {
      case 'to-cook':
        return 'bg-yellow-100 border-yellow-500 dark:bg-yellow-900/20 dark:border-yellow-600';
      case 'preparing':
        return 'bg-blue-100 border-blue-500 dark:bg-blue-900/20 dark:border-blue-600';
      case 'completed':
        return 'bg-green-100 border-green-500 dark:bg-green-900/20 dark:border-green-600';
      default:
        return 'bg-gray-100 border-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Kitchen Display</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {stages.map((stage) => (
          <div key={stage} className="space-y-3 lg:space-y-4">
            <h2 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white">
              {stageLabels[stage]}
            </h2>
            
            <div className="space-y-3">
              {orders.map((order) => {
                const itemsInStage = order.items.filter(item => item.status === stage);
                if (itemsInStage.length === 0) return null;

                return (
                  <div key={order._id}>
                    {itemsInStage.map((item) => (
                      <motion.div
                        key={item._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ 
                          opacity: stage === 'to-cook' ? [1, 0.7, 1] : 1,
                          y: 0 
                        }}
                        transition={{ 
                          opacity: { duration: 2, repeat: stage === 'to-cook' ? Infinity : 0 },
                          y: { duration: 0.3 }
                        }}
                        onClick={() => handleStageChange(order._id, item._id, stage)}
                        className={`border-2 rounded-xl p-3 lg:p-4 cursor-pointer mb-3 ${getStageStyle(stage)}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-sm lg:text-base">
                              {item.name}
                            </h3>
                            <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400">
                              {order.orderType === 'table' ? (
                                <>Table: {order.table?.name || order.tableNumber}</>
                              ) : (
                                <span className="font-semibold text-blue-600 dark:text-blue-400">Online Order</span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500">
                              Order: {order.orderNumber}
                            </p>
                          </div>
                          <span className="text-base lg:text-lg font-bold text-gray-900 dark:text-white">
                            x{item.quantity}
                          </span>
                        </div>
                        
                        {stage === 'preparing' && (
                          <div className="mt-3">
                            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: '0%' }}
                                animate={{ width: '100%' }}
                                transition={{ duration: 3, repeat: Infinity }}
                                className="h-full bg-blue-600"
                              />
                            </div>
                          </div>
                        )}
                        
                        {stage === 'completed' && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="mt-2 flex items-center gap-2 text-green-700 dark:text-green-400"
                          >
                            <Check className="w-4 h-4 lg:w-5 lg:h-5" />
                            <span className="text-xs lg:text-sm font-medium">Ready</span>
                          </motion.div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
