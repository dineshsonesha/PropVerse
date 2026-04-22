const mongoose = require('mongoose');

const savedSearchSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  filters: {
    listingType: String,
    city: String,
    locality: String,
    type: String,
    minPrice: Number,
    maxPrice: Number,
    minArea: Number,
    maxArea: Number,
    bedrooms: Number,
    furnishing: String,
    amenities: [String],
    isVerified: Boolean,
    isOwnerListed: Boolean,
  },
  alertEnabled: { type: Boolean, default: true },
  lastAlertSent: { type: Date },
  newResultsCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('SavedSearch', savedSearchSchema);
