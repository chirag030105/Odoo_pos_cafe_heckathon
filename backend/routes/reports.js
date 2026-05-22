import express from 'express';
import Order from '../models/Order.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get sales report
router.get('/sales', protect, async (req, res) => {
  try {
    const { startDate, endDate, period } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const orders = await Order.find({
      ...dateFilter,
      paymentStatus: 'paid'
    }).populate('items.product').populate('staff');

    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;

    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const productName = item.name;
        if (!productSales[productName]) {
          productSales[productName] = { quantity: 0, revenue: 0 };
        }
        productSales[productName].quantity += item.quantity;
        productSales[productName].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.entries(productSales)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    res.json({
      totalSales,
      totalOrders,
      topProducts,
      orders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get kitchen orders
router.get('/kitchen', protect, async (req, res) => {
  try {
    const orders = await Order.find({
      status: { $in: ['confirmed', 'preparing'] }
    }).populate('table').populate('items.product');

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
