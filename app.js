const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const cartController = require('./controllers/cartController');
const categoryController = require('./controllers/categoryController');

// Load environment variables
dotenv.config();

// Initialize app
const app = express();

// Connect to database
connectDB();

// Set up session store
const store = new MongoDBStore({
  uri: process.env.MONGODB_URI,
  collection: 'sessions'
});

// Catch session store errors
store.on('error', (error) => {
  console.error('Session store error:', error);
});

// Set up middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Set up session
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: store,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// Set up view engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Initialize cart middleware
app.use(cartController.initializeCart);

// Global middleware to get categories for all templates
app.use(async (req, res, next) => {
  try {
    res.locals.categories = await categoryController.getAllCategories();
    next();
  } catch (error) {
    console.error('Global middleware error:', error);
    next();
  }
});

// Routes
app.use('/', authRoutes);
app.use('/products', productRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/user', userRoutes);
app.use('/admin', adminRoutes);

// Home route
app.get('/', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const featuredProducts = await Product.find().limit(8);
    
    res.render('user/home', {
      products: featuredProducts,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Home route error:', error);
    res.status(500).render('user/error', {
      error: 'Đã xảy ra lỗi khi tải trang chủ',
      user: req.session.user || null
    });
  }
});

// 404 route
app.use((req, res) => {
  res.status(404).render('user/error', {
    error: 'Không tìm thấy trang',
    user: req.session.user || null
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
