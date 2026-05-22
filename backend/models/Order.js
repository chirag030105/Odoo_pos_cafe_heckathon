import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: String,
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'to-cook', 'preparing', 'completed'],
    default: 'pending'
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  orderType: {
    type: String,
    enum: ['table', 'online'],
    required: true,
    default: 'online'
  },
  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: false,
    default: null
  },
  tableNumber: {
    type: String,
    required: false
  },
  items: [orderItemSchema],
  subtotal: {
    type: Number,
    required: true,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'pending'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'cancelled'],
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['draft', 'confirmed', 'to-cook', 'preparing', 'completed', 'cancelled'],
    default: 'draft'
  },
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  customerEmail: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  cashReceived: {
    type: Number,
    default: 0
  },
  changeReturned: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

orderSchema.pre('save', function(next) {
  this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  this.tax = this.subtotal * 0.1;
  this.total = this.subtotal + this.tax;
  next();
});

export default mongoose.model('Order', orderSchema);
