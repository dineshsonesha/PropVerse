const express = require('express');
const router = express.Router();
const SavedSearch = require('../models/SavedSearch');
const { protect } = require('../middleware/auth');

// GET saved searches
router.get('/', protect, async (req, res, next) => {
  try {
    const searches = await SavedSearch.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, searches });
  } catch (e) { next(e); }
});

// POST create saved search
router.post('/', protect, async (req, res, next) => {
  try {
    const search = await SavedSearch.create({ user: req.user._id, ...req.body });
    res.status(201).json({ success: true, search });
  } catch (e) { next(e); }
});

// DELETE saved search
router.delete('/:id', protect, async (req, res, next) => {
  try {
    await SavedSearch.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Saved search deleted' });
  } catch (e) { next(e); }
});

// Toggle alert
router.put('/:id/toggle-alert', protect, async (req, res, next) => {
  try {
    const search = await SavedSearch.findById(req.params.id);
    search.alertEnabled = !search.alertEnabled;
    await search.save();
    res.json({ success: true, alertEnabled: search.alertEnabled });
  } catch (e) { next(e); }
});

module.exports = router;
