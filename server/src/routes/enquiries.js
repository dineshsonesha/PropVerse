const express = require('express');
const router = express.Router();
const { getMyEnquiries, getSentEnquiries, replyEnquiry, markRead } = require('../controllers/enquiryController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getMyEnquiries);
router.get('/sent', protect, getSentEnquiries);
router.put('/:id/reply', protect, replyEnquiry);
router.put('/:id/read', protect, markRead);

module.exports = router;
