const Enquiry = require('../models/Enquiry');

// @desc    Get my received enquiries
// @route   GET /api/enquiries
// @access  Private
const getMyEnquiries = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { recipient: req.user._id };
    if (status) filter.status = status;
    const enquiries = await Enquiry.find(filter)
      .populate('sender', 'name email phone profilePic')
      .populate('property', 'title address images price')
      .populate('project', 'name address images')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    const total = await Enquiry.countDocuments(filter);
    res.json({ success: true, enquiries, total });
  } catch (error) { next(error); }
};

// @desc    Get sent enquiries
// @route   GET /api/enquiries/sent
// @access  Private
const getSentEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ sender: req.user._id })
      .populate('recipient', 'name email phone profilePic')
      .populate('property', 'title address images price')
      .populate('project', 'name address images')
      .sort({ createdAt: -1 });
    res.json({ success: true, enquiries });
  } catch (error) { next(error); }
};

// @desc    Reply to enquiry
// @route   PUT /api/enquiries/:id/reply
// @access  Private
const replyEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    if (enquiry.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    enquiry.reply = req.body.reply;
    enquiry.status = 'replied';
    enquiry.repliedAt = new Date();
    await enquiry.save();
    res.json({ success: true, message: 'Reply sent', enquiry });
  } catch (error) { next(error); }
};

// @desc    Mark enquiry as read
// @route   PUT /api/enquiries/:id/read
// @access  Private
const markRead = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { status: 'read' }, { new: true });
    res.json({ success: true, enquiry });
  } catch (error) { next(error); }
};

module.exports = { getMyEnquiries, getSentEnquiries, replyEnquiry, markRead };
