import express from 'express';
import Table from '../models/Table.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

const router = express.Router();

// Get table by QR code (no auth required)
router.get('/table/:qrCode', async (req, res) => {
  try {
    const table = await Table.findOne({ qrCode: req.params.qrCode });
    if (!table) {
      return res.status(404).json({ message: 'Invalid QR code' });
    }
    res.json(table);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get products for customer (no auth required)
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find({ 
      $or: [{ available: true }, { isAvailable: true }] 
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create customer order (no auth required)
router.post('/order', async (req, res) => {
  try {
    const { tableId, items, total, paymentMethod, customerName, customerPhone } = req.body;

    const orderNumber = `ORD-${Date.now()}`;
    const order = await Order.create({
      orderNumber,
      table: tableId,
      items,
      total,
      subtotal: total / 1.1,
      tax: total * 0.1,
      paymentMethod,
      paymentStatus: paymentMethod === 'upi' ? 'paid' : 'pending',
      status: 'confirmed',
      notes: `Customer: ${customerName || 'Guest'}, Phone: ${customerPhone || 'N/A'}`
    });

    // Update table
    await Table.findByIdAndUpdate(tableId, {
      status: 'occupied',
      currentOrder: order._id,
      $push: { activeOrders: order._id }
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('table')
      .populate('items.product');

    // Emit real-time events
    const io = req.app.get('io');
    io.to('admin-room').emit('new-order', populatedOrder);
    io.to('kitchen-room').emit('new-order', populatedOrder);

    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
