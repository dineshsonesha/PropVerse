const express = require('express');
const router = express.Router();
const {
  getProperties, getProperty, createProperty, updateProperty,
  deleteProperty, getMyProperties, submitEnquiry, getCityStats,
} = require('../controllers/propertyController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

router.get('/city-stats', getCityStats);
router.get('/my', protect, getMyProperties);
router.get('/', optionalAuth, getProperties);
router.get('/:id', optionalAuth, getProperty);
router.post('/', protect, authorize('seller', 'agent', 'builder', 'admin'), createProperty);
router.put('/:id', protect, updateProperty);
router.delete('/:id', protect, deleteProperty);
router.post('/:id/enquire', protect, submitEnquiry);

module.exports = router;
