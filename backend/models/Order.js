const mongoose = require('mongoose');

const managerNoteSchema = new mongoose.Schema({
  note: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const orderItemSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  subtotal: {
    type: Number,
    required: true
  }
});

const orderSchema = new mongoose.Schema(
  {
    customer: {
      fullName: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true
      },
      phone: {
        type: String,
        required: [true, 'Customer phone number is required'],
        trim: true
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        default: '',
        match: [/^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
      },
      address: {
        type: String,
        required: [true, 'Delivery address is required'],
        trim: true
      },
      customerNotes: {
        type: String,
        trim: true,
        default: ''
      }
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['pending', 'opened', 'closed'],
      default: 'opened'
    },
    paymentMethod: {
      type: String,
      enum: ['cod', 'stripe'],
      default: 'cod'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    stripeDetails: {
      sessionId: { type: String, default: '' },
      paymentIntentId: { type: String, default: '' },
      customerEmail: { type: String, default: '' }
    },
    managerNotes: {
      type: [managerNoteSchema],
      default: []
    },
    deliveryMethod: {
      type: String,
      default: 'Phone Call Confirmation & Cash On Delivery'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Order', orderSchema);
