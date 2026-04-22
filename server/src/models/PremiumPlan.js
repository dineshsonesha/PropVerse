const mongoose = require('mongoose');

const premiumPlanSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  targetRole: {
    type: String,
    enum: ['seller', 'agent', 'builder', 'all'],
    default: 'all',
  },
  price: { type: Number, required: true },
  durationDays: { type: Number, required: true },
  boostLevel: {
    type: String,
    enum: ['basic', 'featured', 'top', 'platinum'],
    default: 'basic',
  },
  features: [{ type: String }],
  maxListings: { type: Number },
  maxPhotos: { type: Number },
  isActive: { type: Boolean, default: true },
  isPopular: { type: Boolean, default: false },
  color: { type: String, default: '#2563EB' },
  icon: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('PremiumPlan', premiumPlanSchema);
