const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type: {
    type: String,
    enum: ['flat', 'house', 'villa', 'plot', 'commercial', 'pg', 'studio'],
    required: true,
  },
  listingType: {
    type: String,
    enum: ['buy', 'rent', 'pg'],
    required: true,
  },
  price: { type: Number, required: true },
  pricePerSqFt: { type: Number },
  area: { type: Number, required: true }, // sqft
  bedrooms: { type: Number, default: 0 },
  bathrooms: { type: Number, default: 0 },
  balconies: { type: Number, default: 0 },
  floors: { type: Number },
  totalFloors: { type: Number },
  facing: {
    type: String,
    enum: ['north', 'south', 'east', 'west', 'north-east', 'north-west', 'south-east', 'south-west'],
  },
  furnishing: {
    type: String,
    enum: ['unfurnished', 'semi-furnished', 'fully-furnished'],
    default: 'unfurnished',
  },
  propertyAge: { type: String },
  parkingSpots: { type: Number, default: 0 },
  amenities: [{ type: String }],
  address: {
    street: String,
    locality: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String },
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
  },
  images: [{ url: String, publicId: String }],
  videoUrl: { type: String },
  virtualTour: { type: String },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  status: {
    type: String,
    enum: ['pending', 'active', 'rejected', 'sold', 'rented', 'inactive'],
    default: 'pending',
  },
  isVerified: { type: Boolean, default: false },
  isOwnerListed: { type: Boolean, default: false },
  isPremium: { type: Boolean, default: false },
  premiumTier: {
    type: String,
    enum: ['none', 'featured', 'top', 'platinum'],
    default: 'none',
  },
  views: { type: Number, default: 0 },
  enquiryCount: { type: Number, default: 0 },
  slug: { type: String, unique: true },
  availableFrom: { type: Date },
  maintenanceCharges: { type: Number },
  securityDeposit: { type: Number },

  // For PG
  pgFor: { type: String, enum: ['boys', 'girls', 'any'] },
  mealsIncluded: { type: Boolean, default: false },
}, { timestamps: true });

// Geo index for map queries
propertySchema.index({ location: '2dsphere' });
propertySchema.index({ 'address.city': 1, listingType: 1, status: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ isPremium: -1, createdAt: -1 });

propertySchema.pre('save', async function() {
  if (this.isModified('title') || !this.slug) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 10000);
  }
});

module.exports = mongoose.model('Property', propertySchema);
