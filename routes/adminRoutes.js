const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');
const orderController = require('../controllers/orderController');
const userController = require('../controllers/userController');
const { adminAuth } = require('../middlewares/auth');
const multer = require('multer');
const path = require('path');

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage, 
  limits: { fileSize: 5000000 },
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb('Error: Images only!');
    }
  }
});

// Admin dashboard
router.get('/', adminAuth, (req, res) => {
  res.render('admin/dashboard', { user: req.session.user || null });
});
// API endpoint for dashboard statistics
router.get('/api/stats', adminAuth, async (req, res) => {
  try {
    const Product = require('../models/Product');
    const Order = require('../models/Order');
    const Customer = require('../models/Customer');
    const [productCount, orderCount, customerCount, orders] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      Customer.countDocuments(),
      Order.find({ paymentStatus: 'completed' })
    ]);
    const revenue = orders.reduce((total, order) => total + order.totalAmount, 0);
    res.json({
      success: true,
      stats: {
        products: productCount,
        orders: orderCount,
        customers: customerCount,
        revenue: revenue
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.json({
      success: false,
      stats: {
        products: 0,
        orders: 0,
        customers: 0,
        revenue: 0
      }
    });
  }
});

// Product routes
router.get('/products', adminAuth, productController.adminGetAllProducts);
router.get('/products/add', adminAuth, async (req, res) => {
  const categories = await categoryController.getAllCategories();
  res.render('admin/add-product', { 
    categories, 
    user: req.session.user || null 
  });
});
router.post('/products/add', adminAuth, upload.single('image'), productController.adminCreateProduct);
router.get('/products/edit/:id', adminAuth, async (req, res) => {
  try {
    const Product = require('../models/Product');
    const Category = require('../models/Category');
    const Color = require('../models/Color');
    const product = await Product.findOne({ productID: req.params.id });
    const categories = await Category.find();
    const colors = await Color.find();
    
    if (!product) {
      return res.status(404).render('admin/error', { 
        error: 'Không tìm thấy sản phẩm',
        user: req.session.user || null 
      });
    }
    res.render('admin/edit-product', { 
      product, 
      categories,
      colors,  
      user: req.session.user || null 
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('admin/error', { 
      error: 'Đã xảy ra lỗi khi lấy thông tin sản phẩm',
      user: req.session.user || null 
    });
  }
});
router.post('/products/edit/:id', adminAuth, upload.single('image'), productController.adminUpdateProduct);
router.post('/products/delete/:id', adminAuth, productController.adminDeleteProduct);

// Category routes
router.get('/categories', adminAuth, categoryController.adminGetAllCategories);
router.get('/categories/add', adminAuth, (req, res) => {
  res.render('admin/add-category', { user: req.session.user || null });
});
router.post('/categories/add', adminAuth, categoryController.adminCreateCategory);
router.get('/categories/edit/:id', adminAuth, async (req, res) => {
  try {
    const Category = require('../models/Category');
    const category = await Category.findOne({ categoryID: req.params.id });
    if (!category) {
      return res.status(404).render('admin/error', { 
        error: 'Không tìm thấy danh mục',
        user: req.session.user || null 
      });
    }
    res.render('admin/edit-category', { 
      category, 
      user: req.session.user || null 
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('admin/error', { 
      error: 'Đã xảy ra lỗi khi lấy thông tin danh mục',
      user: req.session.user || null 
    });
  }
});
router.post('/categories/edit/:id', adminAuth, categoryController.adminUpdateCategory);
router.post('/categories/delete/:id', adminAuth, categoryController.adminDeleteCategory);

// Order routes
router.get('/orders', adminAuth, orderController.adminGetAllOrders);
router.get('/orders/:id', adminAuth, async (req, res) => {
  try {
    const Order = require('../models/Order');
    const OrderDetail = require('../models/OrderDetail');
    const Product = require('../models/Product');
    const Customer = require('../models/Customer');
    
    const order = await Order.findOne({ orderID: req.params.id });
    
    if (!order) {
      return res.status(404).render('admin/error', {
        error: 'Không tìm thấy đơn hàng',
        user: req.session.user || null
      });
    }
    
    // Get order details
    const orderDetails = await OrderDetail.find({ orderID: order.orderID });
    
    // Get products and customer info
    const orderItems = [];
    for (const detail of orderDetails) {
      const product = await Product.findOne({ productID: detail.productID });
      orderItems.push({
        ...detail.toObject(),
        product
      });
    }
    
    const customer = await Customer.findOne({ customerID: order.customerID });
    
    res.render('admin/order-detail', {
      order: { ...order.toObject(), customerName: customer ? customer.fullName : 'Không xác định' },
      orderItems,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Admin order detail error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi lấy chi tiết đơn hàng',
      user: req.session.user || null
    });
  }
});
router.post('/orders/update-status', adminAuth, orderController.adminUpdateOrderStatus);

// Customer routes
router.get('/customers', adminAuth, userController.adminGetAllCustomers);
router.post('/customers/update-status', adminAuth, userController.adminUpdateCustomerStatus);

module.exports = router;