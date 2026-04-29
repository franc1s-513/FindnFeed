const mongoose = require('mongoose');

const lostItemSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  category: { 
    type: String, 
    enum: ['Electronics', 'ID Card', 'Ornaments', 'Bag', 'Books', 'Clothing', 'Keys', 'Other'],
    required: true 
  },
  location: { type: String, required: true },
  date: { type: Date, required: true },
  images: [{
    url: String,
    publicId: String
  }],
  contactPreference: { type: String, enum: ['Email', 'Phone', 'Both'], default: 'Email' },
  contactPhone: String,
  status: { 
    type: String, 
    enum: ['Active', 'Claimed', 'Resolved'],
    default: 'Active' 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('LostItem', lostItemSchema);
