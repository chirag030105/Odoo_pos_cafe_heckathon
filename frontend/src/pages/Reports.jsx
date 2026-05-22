import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Download } from 'lucide-react';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';
import { reportsAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { formatCurrency } from '../utils/currencies';
import Button from '../components/Button';

const COLORS = ['#7c3aed', '#a855f7', '#c084fc', '#d8b4fe', '#e9d5ff'];

export default function Reports() {
  const { currency } = useAuthStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    period: 'all'
  });

  useEffect(() => {
    fetchReports();
  }, [filters]);

  const fetchReports = async () => {
    try {
      const { data: reportData } = await reportsAPI.getSales(filters);
      setData(reportData);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const chartData = data?.topProducts?.slice(0, 5).map(p => ({
    name: p.name,
    value: p.revenue
  })) || [];

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Sales Report', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Total Sales: ${formatCurrency(data.totalSales, currency)}`, 20, 40);
    doc.text(`Total Orders: ${data.totalOrders}`, 20, 50);
    
    doc.text('Top Products:', 20, 70);
    data.topProducts.slice(0, 10).forEach((product, index) => {
      doc.text(
        `${index + 1}. ${product.name} - ${formatCurrency(product.revenue, currency)} (${product.quantity} sold)`,
        20,
        80 + (index * 10)
      );
    });
    
    doc.save('sales-report.pdf');
    toast.success('PDF exported');
  };

  const exportXLS = () => {
    const ws = XLSX.utils.json_to_sheet(
      data.topProducts.map(p => ({
        Product: p.name,
        Quantity: p.quantity,
        Revenue: p.revenue
      }))
    );
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');
    XLSX.writeFile(wb, 'sales-report.xlsx');
    toast.success('Excel exported');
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportPDF} className="text-sm lg:text-base">
            <Download className="w-3 h-3 lg:w-4 lg:h-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" onClick={exportXLS} className="text-sm lg:text-base">
            <Download className="w-3 h-3 lg:w-4 lg:h-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 lg:p-6">
        <h2 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white mb-4">Filters</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Period
            </label>
            <select
              value={filters.period}
              onChange={(e) => setFilters({ ...filters, period: e.target.value })}
              className="w-full px-3 lg:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white text-sm lg:text-base"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full px-3 lg:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white text-sm lg:text-base"
            />
          </div>
          
          <div>
            <label className="block text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full px-3 lg:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white text-sm lg:text-base"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 lg:p-6">
          <h2 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white mb-4">Summary</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 lg:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <span className="text-sm lg:text-base text-gray-600 dark:text-gray-400">Total Sales</span>
              <span className="text-xl lg:text-2xl font-bold text-primary-600">
                {formatCurrency(data?.totalSales || 0, currency)}
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 lg:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <span className="text-sm lg:text-base text-gray-600 dark:text-gray-400">Total Orders</span>
              <span className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
                {data?.totalOrders || 0}
              </span>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 lg:p-6"
        >
          <h2 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white mb-4">Top Products</h2>
          
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8 text-sm lg:text-base">
              No data available
            </p>
          )}
        </motion.div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 lg:p-6">
        <h2 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white mb-4">Product Details</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-2 lg:px-4 text-xs lg:text-sm text-gray-600 dark:text-gray-400 font-medium">Product</th>
                <th className="text-right py-3 px-2 lg:px-4 text-xs lg:text-sm text-gray-600 dark:text-gray-400 font-medium">Quantity</th>
                <th className="text-right py-3 px-2 lg:px-4 text-xs lg:text-sm text-gray-600 dark:text-gray-400 font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data?.topProducts?.map((product, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gray-100 dark:border-gray-700"
                >
                  <td className="py-3 px-2 lg:px-4 text-sm lg:text-base text-gray-900 dark:text-white">{product.name}</td>
                  <td className="py-3 px-2 lg:px-4 text-right text-sm lg:text-base text-gray-900 dark:text-white">{product.quantity}</td>
                  <td className="py-3 px-2 lg:px-4 text-right text-sm lg:text-base font-medium text-primary-600">
                    {formatCurrency(product.revenue, currency)}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
