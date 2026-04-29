const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true }, // Format: NEXUS-XXXX
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: String,
    quantity: Number,
    price: Number
  }],
  totalAmount: { type: Number, required: true },
  pickupTime: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['Placed', 'Preparing', 'Ready', 'Collected', 'Cancelled'],
    default: 'Placed' 
  },
  review: {
    rating: { type: Number, min: 1, max: 5 },
    comment: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
