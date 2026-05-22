import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Grid3x3, ChefHat, BarChart3, ShoppingBag, Moon, Sun, LogOut, LayoutGrid, QrCode } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import Logo from './Logo';
import CurrencySelector from './CurrencySelector';

export default function Layout() {
  const location = useLocation();
  const { theme, toggleTheme, logout, user } = useAuthStore();

  const navItems = [
    { path: '/terminal', icon: LayoutGrid, label: 'Terminal' },
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/floor', icon: Grid3x3, label: 'Floor View' },
    { path: '/products', icon: ShoppingBag, label: 'Products' },
    { path: '/products-management', icon: ShoppingBag, label: 'Manage Products' },
    { path: '/kitchen', icon: ChefHat, label: 'Kitchen' },
    { path: '/reports', icon: BarChart3, label: 'Reports' },
    { path: '/qr-codes', icon: QrCode, label: 'QR Codes' },
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
        <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
          <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-4 lg:gap-8 overflow-x-auto">
                <Logo />
                <div className="flex gap-1 overflow-x-auto scrollbar-hide">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link key={item.path} to={item.path}>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`flex items-center gap-2 px-3 lg:px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                            isActive
                              ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="font-medium text-sm lg:text-base">{item.label}</span>
                        </motion.div>
                      </Link>
                    );
                  })}
                </div>
              </div>
              
              <div className="flex items-center gap-2 lg:gap-4">
                <CurrencySelector />
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  {theme === 'light' ? (
                    <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  ) : (
                    <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  )}
                </motion.button>
                
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {user?.name}
                  </span>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={logout}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </div>
        </nav>
        
        <main className="flex-1 max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <Outlet />
        </main>
        
        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <p>© 2026 Odoo POS Cafe. All rights reserved.</p>
              <div className="flex gap-4">
                <span>📧 odooposcafe@gmail.com</span>
                <span>📞 +91 9313568334</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
