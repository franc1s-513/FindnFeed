const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Electronics', 'Textbooks', 'Lab Equipment', 'Notes', 'Stationery', 'Clothing', 'Other'],
    required: true 
  },
  condition: { 
    type: String, 
    enum: ['New', 'Like New', 'Good', 'Fair'],
    required: true 
  },
  type: { 
    type: String, 
    enum: ['For Sale', 'For Rent', 'Free Giveaway'],
    required: true 
  },
  price: { type: Number, default: 0 },
  rentDetails: {
    period: { type: String, enum: ['per day', 'per week'] },
    maxDuration: String
  },
  images: [{
    url: String,
    publicId: String
  }],
  tags: [String],
  departmentRelevance: String,
  status: { 
    type: String, 
    enum: ['Active', 'Sold', 'Rented', 'Flagged', 'Archived'],
    default: 'Active' 
  },
  views: { type: Number, default: 0 },
  saves: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.model('Listing', listingSchema);
