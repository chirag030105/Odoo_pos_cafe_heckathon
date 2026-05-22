import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Grid3x3, 
  DollarSign, 
  RefreshCw, 
  Settings, 
  LogOut,
  Play,
  Square
} from 'lucide-react';
import toast from 'react-hot-toast';
import { sessionsAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { formatCurrency } from '../utils/currencies';
import Button from '../components/Button';

export default function Terminal() {
  const navigate = useNavigate();
  const { currency, logout } = useAuthStore();
  const [currentSession, setCurrentSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [openingBalance, setOpeningBalance] = useState(0);

  useEffect(() => {
    fetchCurrentSession();
  }, []);

  const fetchCurrentSession = async () => {
    try {
      const { data } = await sessionsAPI.getCurrent();
      setCurrentSession(data);
    } catch (error) {
      console.error('No active session');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSession = async () => {
    try {
      const { data } = await sessionsAPI.open({ openingBalance });
      setCurrentSession(data);
      setShowOpenModal(false);
      toast.success('Session opened successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to open session');
    }
  };

  const handleCloseSession = async () => {
    if (!currentSession) return;
    
    if (!confirm('Are you sure you want to close this session?')) return;

    try {
      await sessionsAPI.close(currentSession._id);
      setCurrentSession(null);
      toast.success('Session closed successfully');
    } catch (error) {
      toast.error('Failed to close session');
    }
  };

  const handleReloadData = () => {
    window.location.reload();
    toast.success('Data reloaded');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Menu Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              POS Terminal
            </h1>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => navigate('/floor')}
                className="flex items-center gap-2"
              >
                <Grid3x3 size={18} />
                Tables
              </Button>
              
              <Button
                variant="outline"
                onClick={handleReloadData}
                className="flex items-center gap-2"
              >
                <RefreshCw size={18} />
                Reload
              </Button>
              
              <Button
                variant="outline"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2"
              >
                <Settings size={18} />
                Backend
              </Button>
              
              {currentSession ? (
                <Button
                  variant="danger"
                  onClick={handleCloseSession}
                  className="flex items-center gap-2"
                >
                  <Square size={18} />
                  Close Register
                </Button>
              ) : (
                <Button
                  onClick={() => setShowOpenModal(true)}
                  className="flex items-center gap-2"
                >
                  <Play size={18} />
                  Open Session
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Session Info */}
        {currentSession ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Session Number</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {currentSession.sessionNumber}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Opening Balance</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(currentSession.openingBalance, currency)}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Sales</p>
                <p className="text-xl font-bold text-green-600">
                  {formatCurrency(currentSession.totalSales, currency)}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Status</p>
                <span className="inline-block px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-full text-sm font-medium">
                  Open
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 text-center">
            <p className="text-yellow-800 dark:text-yellow-200 font-medium">
              No active session. Please open a session to start taking orders.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/floor')}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center hover:shadow-md transition-shadow"
          >
            <Grid3x3 className="w-12 h-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Floor View
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              View and manage tables
            </p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/kitchen')}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center hover:shadow-md transition-shadow"
          >
            <DollarSign className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Kitchen Display
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              View orders in kitchen
            </p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/reports')}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center hover:shadow-md transition-shadow"
          >
            <Settings className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Reports
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              View sales reports
            </p>
          </motion.button>
        </div>
      </div>

      {/* Open Session Modal */}
      {showOpenModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Open New Session
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Opening Balance
                </label>
                <input
                  type="number"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  placeholder="0.00"
                />
              </div>
              
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowOpenModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleOpenSession}
                  className="flex-1"
                >
                  Open Session
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
