import express from 'express';
import Table from '../models/Table.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all tables
router.get('/', protect, async (req, res) => {
  try {
    const tables = await Table.find().populate('currentOrder');
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get table by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const table = await Table.findById(req.params.id).populate('currentOrder');
    if (table) {
      res.json(table);
    } else {
      res.status(404).json({ message: 'Table not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new table
router.post('/', protect, async (req, res) => {
  try {
    const table = await Table.create(req.body);
    res.status(201).json(table);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update table status
router.patch('/:id', protect, async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(table);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
