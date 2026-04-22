const express = require('express');
const router = express.Router();
const { getStats, getUsers, moderateUser, getAllProperties, moderateProperty } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id', moderateUser);
router.get('/properties', getAllProperties);
router.put('/properties/:id', moderateProperty);

module.exports = router;
