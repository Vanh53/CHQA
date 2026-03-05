const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { auth } = require('../middlewares/auth');

// Get cart
router.get('/', cartController.getCart);

// Add to cart
router.post('/add', cartController.addToCart);

// Update cart
router.post('/update', cartController.updateCart);

// Remove from cart
router.post('/remove', cartController.removeFromCart);

// Clear cart
router.get('/clear', cartController.clearCart);

module.exports = router;