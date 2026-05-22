import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, X, Scan, Plus } from 'lucide-react';
import { tablesAPI } from '../services/api';
import { useSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';

export default function FloorView() {
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showScanner, setShowScanner] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [showNewTableModal, setShowNewTableModal] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState('4');

  useEffect(() => {
    fetchTables();
  }, []);

  // Real-time updates
  useSocket('admin', {
    'new-order': (order) => {
      console.log('📥 New order received:', order);
      toast.success(`New order for ${order.table?.name}`);
      fetchTables(); // Refresh tables
    },
    'order-updated': (order) => {
      console.log('🔄 Order updated:', order);
      fetchTables(); // Refresh tables
    }
  });

  const fetchTables = async () => {
    try {
      const { data } = await tablesAPI.getAll();
      setTables(data);
    } catch (error) {
      toast.error('Failed to load tables');
      console.error('Error fetching tables:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 border-green-500 text-green-700 dark:bg-green-900/20 dark:border-green-600 dark:text-green-400';
      case 'occupied':
        return 'bg-red-100 border-red-500 text-red-700 dark:bg-red-900/20 dark:border-red-600 dark:text-red-400';
      case 'reserved':
        return 'bg-yellow-100 border-yellow-500 text-yellow-700 dark:bg-yellow-900/20 dark:border-yellow-600 dark:text-yellow-400';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-700';
    }
  };

  const handleTableClick = (table) => {
    if (table.status === 'occupied') {
      // If table is occupied, show orders
      navigate(`/table-orders/${table._id}`);
    } else {
      // If table is available, go to order screen
      navigate(`/order/${table._id}`);
    }
  };

  const handleScanNow = (e, table) => {
    e.stopPropagation();
    setSelectedTable(table);
    setShowScanner(true);
  };

  const handleScanComplete = () => {
    // Simulate scan completion
    toast.success('QR Code scanned successfully!');
    setShowScanner(false);
    
    // Redirect to products page with table context
    setTimeout(() => {
      navigate('/products', { state: { tableId: selectedTable._id, tableName: selectedTable.name } });
    }, 500);
  };

  const handleCreateTable = async () => {
    if (!newTableName.trim()) {
      toast.error('Please enter a table name');
      return;
    }

    if (!newTableCapacity || parseInt(newTableCapacity) < 1) {
      toast.error('Please enter a valid capacity');
      return;
    }

    setLoading(true);
    try {
      const tableData = {
        name: newTableName.trim(),
        number: tables.length + 1,
        capacity: parseInt(newTableCapacity),
        status: 'available'
      };

      await tablesAPI.create(tableData);
      toast.success('Table created successfully!');
      setShowNewTableModal(false);
      setNewTableName('');
      setNewTableCapacity('4');
      fetchTables();
    } catch (error) {
      toast.error('Failed to create table');
      console.error(error);
    } finally {
      setLoading(false);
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
      <div className="flex justify-between items-center">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Floor View</h1>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowNewTableModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">New Table</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-3 lg:gap-6">
        {tables.map((table, index) => (
          <motion.div
            key={table._id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            className={`relative cursor-pointer border-2 rounded-xl p-4 lg:p-6 ${getStatusColor(table.status)}`}
          >
            <div 
              className="text-center mb-3"
              onClick={() => handleTableClick(table)}
            >
              <h3 className="text-xl lg:text-2xl font-bold mb-2">{table.name}</h3>
              <p className="text-xs lg:text-sm font-medium uppercase tracking-wide">{table.status}</p>
              <p className="text-xs mt-2">Capacity: {table.capacity}</p>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => handleScanNow(e, table)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg shadow-lg transition-colors text-sm font-medium"
            >
              <QrCode className="w-4 h-4" />
              <span>Scan Now</span>
            </motion.button>
          </motion.div>
        ))}
      </div>

      {/* Scanner Modal */}
      <AnimatePresence>
        {showScanner && selectedTable && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Scan QR Code
                </h2>
                <button
                  onClick={() => setShowScanner(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="text-center space-y-6">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Scanning for
                  </p>
                  <p className="text-xl font-bold text-primary-600 dark:text-primary-400">
                    {selectedTable.name}
                  </p>
                </div>

                {/* Scanner Animation */}
                <div className="relative bg-gradient-to-br from-primary-50 to-purple-50 dark:from-gray-700 dark:to-gray-800 rounded-2xl p-8">
                  <div className="relative w-48 h-48 mx-auto">
                    {/* QR Code Frame */}
                    <div className="absolute inset-0 border-4 border-primary-600 rounded-xl">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary-600 rounded-tl-xl"></div>
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary-600 rounded-tr-xl"></div>
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary-600 rounded-bl-xl"></div>
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary-600 rounded-br-xl"></div>
                    </div>
                    
                    {/* Scanning Line Animation */}
                    <motion.div
                      className="absolute left-0 right-0 h-1 bg-primary-600 shadow-lg shadow-primary-600/50"
                      animate={{
                        top: ['0%', '100%', '0%']
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'linear'
                      }}
                    />
                    
                    {/* Scanner Icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Scan className="w-20 h-20 text-primary-600 opacity-30" />
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Position the QR code within the frame
                </p>

                {/* Simulate Scan Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleScanComplete}
                  className="w-full px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors"
                >
                  Simulate Scan Complete
                </motion.button>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  In production, this would use device camera
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* New Table Modal */}
      <AnimatePresence>
        {showNewTableModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Create New Table
                </h2>
                <button
                  onClick={() => setShowNewTableModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Table Name
                  </label>
                  <input
                    type="text"
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    placeholder="e.g., Table 13"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Capacity
                  </label>
                  <input
                    type="number"
                    value={newTableCapacity}
                    onChange={(e) => setNewTableCapacity(e.target.value)}
                    placeholder="4"
                    min="1"
                    max="20"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowNewTableModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateTable}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Table'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
