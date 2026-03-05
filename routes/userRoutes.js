const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth } = require('../middlewares/auth');

// Get user profile
router.get('/profile', auth, userController.getUserProfile);

// Update user profile
router.post('/profile', auth, userController.updateUserProfile);

// Change password page
router.get('/change-password', auth, (req, res) => {
  res.render('user/change-password', { user: req.session.user || null });
});

// Change password
router.post('/change-password', auth, userController.changePassword);

module.exports = router;