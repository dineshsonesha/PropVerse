const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: {
    type: String,
    enum: ['monthly', 'yearly'],
    required: true,
  },
  amount: { type: Number, required: true },
  upiTransactionId: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'verified', 'expired', 'cancelled'],
    default: 'pending',
  },
  activatedAt: { type: Date },
  expiresAt: { type: Date, required: true },
  paymentMethod: { type: String, default: 'upi' },
}, { timestamps: true });

subscriptionSchema.index({ user: 1, status: 1 });
subscriptionSchema.index({ expiresAt: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);
