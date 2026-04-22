const User = require('../models/User');
const Property = require('../models/Property');
const Project = require('../models/Project');
const Enquiry = require('../models/Enquiry');

// @desc    Admin dashboard stats
// @route   GET /api/admin/stats
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProperties, totalProjects, totalEnquiries,
      pendingProperties, activeProperties, buyerCount, sellerCount, agentCount, builderCount] = await Promise.all([
      User.countDocuments(),
      Property.countDocuments(),
      Project.countDocuments(),
      Enquiry.countDocuments(),
      Property.countDocuments({ status: 'pending' }),
      Property.countDocuments({ status: 'active' }),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'seller' }),
      User.countDocuments({ role: 'agent' }),
      User.countDocuments({ role: 'builder' }),
    ]);

    // Monthly property listings trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyListings = await Property.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const cityStats = await Property.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$address.city', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers, totalProperties, totalProjects, totalEnquiries,
        pendingProperties, activeProperties,
        userBreakdown: { buyers: buyerCount, sellers: sellerCount, agents: agentCount, builders: builderCount },
        monthlyListings,
        cityStats,
      },
    });
  } catch (error) { next(error); }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
const getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const users = await User.find(filter).sort({ createdAt: -1 }).skip((Number(page) - 1) * Number(limit)).limit(Number(limit));
    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total });
  } catch (error) { next(error); }
};

// @desc    Moderate user (ban/activate/verify)
// @route   PUT /api/admin/users/:id
const moderateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: 'User updated', user });
  } catch (error) { next(error); }
};

// @desc    Get all properties for moderation
// @route   GET /api/admin/properties
const getAllProperties = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const [properties, total] = await Promise.all([
      Property.find(filter).populate('owner', 'name email role').sort({ createdAt: -1 }).skip((Number(page) - 1) * Number(limit)).limit(Number(limit)),
      Property.countDocuments(filter),
    ]);
    res.json({ success: true, properties, total });
  } catch (error) { next(error); }
};

// @desc    Moderate property (approve/reject/verify)
// @route   PUT /api/admin/properties/:id
const moderateProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: 'Property updated', property });
  } catch (error) { next(error); }
};

module.exports = { getStats, getUsers, moderateUser, getAllProperties, moderateProperty };
