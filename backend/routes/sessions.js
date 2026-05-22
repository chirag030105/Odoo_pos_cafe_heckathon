import express from 'express';
import Session from '../models/Session.js';
import Order from '../models/Order.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all sessions
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find().populate('staff', 'name email').sort({ createdAt: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current open session
router.get('/current', protect, async (req, res) => {
  try {
    const session = await Session.findOne({ status: 'open' }).populate('staff', 'name email');
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Open new session
router.post('/open', protect, async (req, res) => {
  try {
    // Check if there's already an open session
    const existingSession = await Session.findOne({ status: 'open' });
    if (existingSession) {
      return res.status(400).json({ message: 'A session is already open. Please close it first.' });
    }

    const sessionCount = await Session.countDocuments();
    const sessionNumber = `SES${String(sessionCount + 1).padStart(6, '0')}`;

    const session = await Session.create({
      sessionNumber,
      staff: req.user._id,
      openingBalance: req.body.openingBalance || 0,
      status: 'open'
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Close session
router.patch('/:id/close', protect, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.status === 'closed') {
      return res.status(400).json({ message: 'Session is already closed' });
    }

    // Calculate total sales from orders in this session
    const orders = await Order.find({
      createdAt: { $gte: session.openedAt },
      paymentStatus: 'paid'
    });

    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;

    session.status = 'closed';
    session.closedAt = new Date();
    session.totalSales = totalSales;
    session.totalOrders = totalOrders;
    session.closingBalance = session.openingBalance + totalSales;

    await session.save();

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
