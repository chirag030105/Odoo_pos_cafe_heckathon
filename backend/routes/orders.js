import express from 'express';
import Order from '../models/Order.js';
import Table from '../models/Table.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all orders
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('table')
      .populate('items.product')
      .populate('staff')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get order by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('table')
      .populate('items.product')
      .populate('staff');
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create order
router.post('/', async (req, res) => {
  try {
    const orderNumber = `ORD-${Date.now()}`;
    
    // Ensure all items have 'to-cook' status
    const items = req.body.items.map(item => ({
      ...item,
      status: item.status || 'to-cook'
    }));
    
    const order = await Order.create({
      ...req.body,
      items,
      orderNumber,
      staff: req.user?._id || null
    });

    // Update table status only if table is provided
    if (req.body.table) {
      await Table.findByIdAndUpdate(req.body.table, {
        status: 'occupied',
        currentOrder: order._id,
        $push: { activeOrders: order._id }
      });
    }

    const populatedOrder = await Order.findById(order._id)
      .populate('table')
      .populate('items.product');

    // Emit real-time event to admin and kitchen
    const io = req.app.get('io');
    if (io) {
      io.to('admin-room').emit('new-order', populatedOrder);
      io.to('kitchen-room').emit('new-order', populatedOrder);
      console.log('📡 Emitted new-order event:', populatedOrder.orderNumber);
    }

    res.status(201).json(populatedOrder);
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update order
router.patch('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('table').populate('items.product');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update table status if order is completed or cancelled
    if (req.body.status === 'completed' || req.body.status === 'cancelled') {
      await Table.findByIdAndUpdate(order.table._id, {
        status: 'available',
        currentOrder: null,
        $pull: { activeOrders: order._id }
      });
    }

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.to('admin-room').emit('order-updated', order);
      io.to('kitchen-room').emit('order-updated', order);
      console.log('📡 Emitted order-updated event:', order.orderNumber);
    }

    res.json(order);
  } catch (error) {
    console.error('Order update error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update order item status (for kitchen)
router.patch('/:orderId/items/:itemId', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).populate('table');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    const item = order.items.id(req.params.itemId);
    
    if (item) {
      item.status = req.body.status;
      await order.save();
      
      const populatedOrder = await Order.findById(order._id)
        .populate('table')
        .populate('items.product');
      
      // Emit real-time event
      const io = req.app.get('io');
      if (io) {
        io.to('admin-room').emit('order-updated', populatedOrder);
        io.to('kitchen-room').emit('order-updated', populatedOrder);
        console.log('📡 Emitted order-updated event:', populatedOrder.orderNumber);
      }
      
      res.json(populatedOrder);
    } else {
      res.status(404).json({ message: 'Item not found' });
    }
  } catch (error) {
    console.error('Order update error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
