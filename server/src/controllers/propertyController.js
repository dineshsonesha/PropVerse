const Property = require('../models/Property');
const Enquiry = require('../models/Enquiry');
const slugify = require('slugify');
const { v4: uuidv4 } = require('uuid');

// Helper: build property slug
const buildSlug = (title) => {
  return slugify(title, { lower: true, strict: true }) + '-' + uuidv4().substring(0, 6);
};

// @desc    Get all properties with search & filter
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res, next) => {
  try {
    const {
      listingType, city, locality, type, minPrice, maxPrice,
      minArea, maxArea, bedrooms, furnishing, isVerified, isOwnerListed,
      isPremium, sortBy, page = 1, limit = 12, search,
      lng, lat, radius, // map view
    } = req.query;

    const filter = { status: 'active' };
    
    // Only admins can see unverified properties in the general list
    if (!req.user || req.user.role !== 'admin') {
      filter.isVerified = true;
    }

    if (listingType) filter.listingType = listingType;
    if (city) filter['address.city'] = { $regex: city, $options: 'i' };
    if (locality) filter['address.locality'] = { $regex: locality, $options: 'i' };
    if (type) filter.type = type;
    if (bedrooms) filter.bedrooms = Number(bedrooms);
    if (furnishing) filter.furnishing = furnishing;
    if (isVerified === 'true') filter.isVerified = true;
    if (isOwnerListed === 'true') filter.isOwnerListed = true;
    if (isPremium === 'true') filter.isPremium = true;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (minArea || maxArea) {
      filter.area = {};
      if (minArea) filter.area.$gte = Number(minArea);
      if (maxArea) filter.area.$lte = Number(maxArea);
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'address.city': { $regex: search, $options: 'i' } },
        { 'address.locality': { $regex: search, $options: 'i' } },
      ];
    }

    // Geo/map search
    if (lng && lat && radius) {
      filter.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          $maxDistance: Number(radius) * 1000, // km to meters
        },
      };
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      relevance: { isPremium: -1, createdAt: -1 },
    };
    const sort = sortOptions[sortBy] || sortOptions.relevance;

    const skip = (Number(page) - 1) * Number(limit);
    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate('owner', 'name phone email profilePic role agencyName isVerified')
        .populate('agent', 'name phone email profilePic role agencyName')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Property.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      properties,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
const getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'name phone email profilePic role agencyName isVerified bio')
      .populate('agent', 'name phone email profilePic role agencyName')
      .populate('project', 'name reraNumber reraStatus');

    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    const isOwner = req.user && req.user._id.toString() === property.owner._id.toString();
    const isAdmin = req.user && req.user.role === 'admin';

    // Restrict access if property is not active or not verified
    if (property.status !== 'active' || !property.isVerified) {
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ 
          success: false, 
          message: 'This property is currently pending verification or is not available for public viewing.' 
        });
      }
    }

    // Increment views
    await Property.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

    res.json({ success: true, property });
  } catch (error) {
    next(error);
  }
};

// @desc    Create property listing
// @route   POST /api/properties
// @access  Private (seller, agent, builder, admin)
const createProperty = async (req, res, next) => {
  try {
    const body = req.body;
    body.owner = req.user._id;
    body.isOwnerListed = req.user.role === 'seller';
    body.slug = buildSlug(body.title);
    if (req.user.role === 'admin') {
      body.status = 'active';
      body.isVerified = true;
    }
    if (body.address && body.lng && body.lat) {
      body.location = { type: 'Point', coordinates: [Number(body.lng), Number(body.lat)] };
    }

    // Auto-boost if owner has active premium subscription
    const user = await require('../models/User').findById(req.user._id);
    if (user?.premiumPlan?.isActive && user?.premiumPlan?.expiresAt > new Date()) {
      body.isPremium = true;
      body.premiumTier = 'featured';
    }

    const property = await Property.create(body);
    res.status(201).json({ success: true, message: 'Property listed successfully', property });
  } catch (error) {
    next(error);
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (owner or admin)
const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    const isOwner = property.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not authorized' });

    const updated = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, message: 'Property updated', property: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (owner or admin)
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    const isOwner = property.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Not authorized' });

    await property.deleteOne();
    res.json({ success: true, message: 'Property deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my listings
// @route   GET /api/properties/my
// @access  Private
const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit enquiry on property
// @route   POST /api/properties/:id/enquire
// @access  Private (buyer)
const submitEnquiry = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate('owner');
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    const enquiry = await Enquiry.create({
      property: property._id,
      sender: req.user._id,
      recipient: property.owner._id,
      name: req.body.name || req.user.name,
      email: req.body.email || req.user.email,
      phone: req.body.phone || req.user.phone,
      message: req.body.message,
      preferredContact: req.body.preferredContact || 'email',
    });

    await Property.findByIdAndUpdate(req.params.id, { $inc: { enquiryCount: 1 } });

    res.status(201).json({ success: true, message: 'Enquiry sent successfully', enquiry });
  } catch (error) {
    next(error);
  }
};

// @desc    Get city statistics
// @route   GET /api/properties/city-stats
// @access  Public
const getCityStats = async (req, res, next) => {
  try {
    const stats = await Property.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$address.city',
          totalListings: { $sum: 1 },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
        },
      },
      { $sort: { totalListings: -1 } },
      { $limit: 20 },
    ]);
    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties, getProperty, createProperty, updateProperty,
  deleteProperty, getMyProperties, submitEnquiry, getCityStats,
};
