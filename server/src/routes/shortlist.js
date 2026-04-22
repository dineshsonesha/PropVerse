const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Property = require('../models/Property');
const { protect } = require('../middleware/auth');

// @desc  Toggle shortlist / favorites
// @route POST /api/shortlist/toggle
router.post('/toggle', protect, async (req, res, next) => {
  try {
    const { propertyId } = req.body;
    const user = await User.findById(req.user._id);
    const idx = user.shortlist.indexOf(propertyId);
    let added;
    if (idx === -1) {
      user.shortlist.push(propertyId);
      added = true;
    } else {
      user.shortlist.splice(idx, 1);
      added = false;
    }
    await user.save();
    res.json({ success: true, added, shortlist: user.shortlist });
  } catch (error) { next(error); }
});

// @desc  Get shortlisted properties
// @route GET /api/shortlist
router.get('/', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'shortlist',
      populate: { path: 'owner', select: 'name phone email profilePic' },
    });
    res.json({ success: true, properties: user.shortlist });
  } catch (error) { next(error); }
});

module.exports = router;
