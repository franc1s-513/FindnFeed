const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    match: [/^[a-zA-Z0-9._%+-]+@ksrce\.ac\.in$/, 'Only @ksrce.ac.in emails are allowed']
  },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['student', 'admin', 'hod'], 
    default: 'student' 
  },
  department: { 
    type: String, 
    enum: ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AIDS'],
    required: true 
  },
  year: { type: String, enum: ['1st', '2nd', '3rd', '4th'] },
  rollNumber: { type: String },
  phone: { type: String },
  residentType: { type: String, enum: ['Hostel', 'Day Scholar'], default: 'Day Scholar' },
  avatar: { type: String, default: '' }, // Cloudinary URL
  isVerified: { type: Boolean, default: false }
}, {
  timestamps: true
});

// Auto-detect role before saving if not explicitly set
userSchema.pre('save', async function(next) {
  if (this.isModified('email')) {
    const localPart = this.email.split('@')[0].toLowerCase();
    if (localPart.startsWith('admin.')) this.role = 'admin';
    else if (localPart.startsWith('hod.')) this.role = 'hod';
    else this.role = 'student';
  }

  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12); // v1.0 requested rounds: 12
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
