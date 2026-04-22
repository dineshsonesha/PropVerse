const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  message: { type: String, required: true },
  preferredContact: {
    type: String,
    enum: ['email', 'phone', 'whatsapp'],
    default: 'email',
  },
  status: {
    type: String,
    enum: ['new', 'read', 'replied', 'closed'],
    default: 'new',
  },
  reply: { type: String },
  repliedAt: { type: Date },
  channel: {
    type: String,
    enum: ['web', 'mobile', 'email'],
    default: 'web',
  },
  isLead: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', enquirySchema);
