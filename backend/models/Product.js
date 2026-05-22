import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  itemCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Pizza', 'Pasta', 'Burger', 'Coffee', 'Water', 'Beverage', 'Dessert', 'Snacks']
  },
  basePrice: {
    type: Number,
    required: true,
    min: 0
  },
  price: {
    type: Number,
    min: 0
  },
  description: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  variants: [{
    name: String,
    price: Number
  }],
  addons: [{
    name: String,
    price: Number
  }],
  isAvailable: {
    type: Boolean,
    default: true
  },
  available: {
    type: Boolean,
    default: true
  },
  preparationTime: {
    type: Number,
    default: 10
  }
}, {
  timestamps: true
});

export default mongoose.model('Product', productSchema);
