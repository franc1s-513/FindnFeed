const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Breakfast', 'Lunch', 'Snacks', 'Beverages'],
    required: true 
  },
  price: { type: Number, required: true },
  prepTime: { type: Number, required: true }, // in minutes
  isVeg: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  emoji: String,
  image: {
    url: String,
    publicId: String
  },
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
