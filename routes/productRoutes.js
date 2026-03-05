const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { auth } = require('../middlewares/auth');

// Get all products
router.get('/', productController.getAllProducts);

// Get products by category
router.get('/category/:categoryID', productController.getProductsByCategory);

// Get product by ID
router.get('/:id', productController.getProductById);
// routes/productRoutes.js
router.get('/products', productController.getFilteredProducts);


module.exports = router;