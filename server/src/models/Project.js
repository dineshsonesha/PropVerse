const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  builder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  builderName: { type: String },
  description: { type: String },
  reraNumber: { type: String },
  reraStatus: {
    type: String,
    enum: ['registered', 'applied', 'pending', 'not-applicable'],
    default: 'pending',
  },
  launchType: {
    type: String,
    enum: ['new-launch', 'under-construction', 'ready-to-move'],
    default: 'new-launch',
  },
  constructionStatus: {
    type: String,
    enum: ['foundation', 'structure', 'finishing', 'complete'],
  },
  possessionDate: { type: Date },
  totalUnits: { type: Number },
  unitsAvailable: { type: Number },
  priceRange: {
    min: Number,
    max: Number,
  },
  unitTypes: [{
    name: String, // 2BHK, 3BHK
    area: Number,
    price: Number,
    available: Number,
  }],
  address: {
    locality: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String },
    pincode: String,
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
  },
  amenities: [{ type: String }],
  images: [{ url: String, publicId: String, caption: String }],
  floorPlans: [{ url: String, publicId: String, caption: String }],
  brochureUrl: { type: String },
  brochurePublicId: { type: String },
  videoUrl: { type: String },
  virtualTour: { type: String },
  highlights: [{ type: String }],
  nearbyPlaces: [{
    name: String,
    type: String, // school, hospital, metro
    distance: String,
  }],
  status: {
    type: String,
    enum: ['draft', 'active', 'sold-out', 'inactive'],
    default: 'draft',
  },
  isPremium: { type: Boolean, default: false },
  campaignBudget: { type: Number },
  campaignStartDate: { type: Date },
  campaignEndDate: { type: Date },
  views: { type: Number, default: 0 },
  enquiryCount: { type: Number, default: 0 },
  slug: { type: String, unique: true },
}, { timestamps: true });

projectSchema.index({ location: '2dsphere' });
projectSchema.index({ 'address.city': 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);
