const express = require('express');
const router = express.Router();
const { register, login, refreshToken, getMe, updateProfile, changePassword, uploadAvatar } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/upload-avatar', protect, upload.single('avatar'), uploadAvatar);
router.put('/change-password', protect, changePassword);

module.exports = router;
