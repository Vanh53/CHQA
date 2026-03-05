const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { auth } = require('../middlewares/auth');

// Register routes
router.get('/register', (req, res) => {
  res.render('user/register', { user: req.session.user || null });
});
router.post('/register', authController.register);

// Login routes
router.get('/login', (req, res) => {
  res.render('user/login', { user: req.session.user || null });
});
router.post('/login', authController.login);

// Logout route
router.get('/logout', auth, authController.logout);

module.exports = router;