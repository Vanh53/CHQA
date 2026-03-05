const Product = require('../models/Product');
const Category = require('../models/Category');
const Color = require('../models/Color');

// Generate a unique ID
const generateID = (prefix) => {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

// Get all products with pagination
exports.getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    // Build query filters
    let query = {};
    
    if (req.query.category) {
      query.categoryID = req.query.category;
    }
    
    if (req.query.color) {
      if (Array.isArray(req.query.color)) {
        query.colorID = { $in: req.query.color };
      } else {
        query.colorID = req.query.color;
      }
    }
    
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = parseInt(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = parseInt(req.query.maxPrice);
    }
    
    if (req.query.search) {
      query.productName = { $regex: req.query.search, $options: 'i' };
    }
    // Count total products
    const totalProducts = await Product.countDocuments(query);
    const totalPages = Math.ceil(totalProducts / limit);
    // Get products with pagination
    const products = await Product.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });




    const categories = await Category.find();
    const colors = await Color.find();
    
    res.render('user/products', {
      products,
      categories,
      colors,
      currentPage: page,
      totalPages,
      totalProducts,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      nextPage: page + 1,
      prevPage: page - 1,
      query: req.query,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).render('user/products', {
      error: 'Đã xảy ra lỗi khi lấy danh sách sản phẩm',
      products: [],
      categories: [],
      colors: [],
      user: req.session.user || null
    });
  }
};

// Get product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ productID: req.params.id });
    
    if (!product) {
      return res.status(404).render('user/error', {
        error: 'Không tìm thấy sản phẩm',
        user: req.session.user || null
      });
    }
    
    const category = await Category.findOne({ categoryID: product.categoryID });
    const color = await Color.findOne({ colorID: product.colorID });
    
    // Get related products (same category)
    const relatedProducts = await Product.find({ 
      categoryID: product.categoryID,
      productID: { $ne: product.productID }
    }).limit(4);
    
    res.render('user/productDetail', {
      product,
      category,
      color,
      relatedProducts,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).render('user/error', {
      error: 'Đã xảy ra lỗi khi lấy thông tin sản phẩm',
      user: req.session.user || null
    });
  }
};

// Get products by category
exports.getProductsByCategory = async (req, res) => {
  try {
    const categoryID = req.params.categoryID;
    const products = await Product.find({ categoryID });
    const categories = await Category.find();
    const colors = await Color.find();
    const currentCategory = await Category.findOne({ categoryID });
    
    res.render('user/products', {
      products,
      categories,
      colors,
      currentCategory,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).render('user/products', {
      error: 'Đã xảy ra lỗi khi lấy danh sách sản phẩm theo danh mục',
      user: req.session.user || null
    });
  }
};

// Get filtered products based on query parameters
exports.getFilteredProducts = async (req, res) => {
  try {
    const { category, color, minPrice, maxPrice, search } = req.query;

    const filter = {};

    if (category) {
      // category có thể là 1 string hoặc 1 array nếu có nhiều checkbox
      filter.categoryID = { $in: Array.isArray(category) ? category : [category] };
    }

    if (color) {
      filter.colorID = { $in: Array.isArray(color) ? color : [color] };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.productName = { $regex: search, $options: 'i' }; // tìm kiếm không phân biệt hoa thường
    }

    const products = await Product.find(filter);
    const categories = await Category.find();
    const colors = await Color.find();

    res.render('user/products', {
      products,
      categories,
      colors,
      query: req.query, // để giữ lại giá trị form khi reload
      user: req.session.user || null
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('user/products', { error: 'Lỗi khi lọc sản phẩm' });
  }
};


// Admin: Get all products
exports.adminGetAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    // Build query filters
    let query = {};
    
    if (req.query.category) {
      query.categoryID = req.query.category;
    }
    
    if (req.query.color) {
      if (Array.isArray(req.query.color)) {
        query.colorID = { $in: req.query.color };
      } else {
        query.colorID = req.query.color;
      }
    }
    
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = parseInt(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = parseInt(req.query.maxPrice);
    }
    
    if (req.query.search) {
      query.productName = { $regex: req.query.search, $options: 'i' };
    }
    // Count total products
    const totalProducts = await Product.countDocuments(query);
    const totalPages = Math.ceil(totalProducts / limit);
    // Get products with pagination
    const products = await Product.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });




    const categories = await Category.find();
    const colors = await Color.find();
    
    res.render('admin/products', {
      products,
      categories,
      colors,
      currentPage: page,
      totalPages,
      totalProducts,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      nextPage: page + 1,
      prevPage: page - 1,
      query: req.query,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Admin get all products error:', error);
    res.status(500).render('admin/products', {
      error: 'Đã xảy ra lỗi khi lấy danh sách sản phẩm',
      products: [],
      categories: [],
      colors: [],
      user: req.session.user || null
    });
  }
};


// Admin: Create product
exports.adminCreateProduct = async (req, res) => {
  try {
    const { productName, description, price, stockQuantity, categoryID, colorID, size } = req.body;
    
    // Check if the file was uploaded
    let imageURL = '';
    if (req.file) {
      imageURL = `/images/${req.file.filename}`;
    } else {
      imageURL = '/images/default-product.jpg';
    }
    
    const productID = generateID('PRD');
    
    const newProduct = new Product({
      productID,
      productName,
      description,
      price,
      stockQuantity,
      imageURL,
      categoryID,
      colorID,
      size
    });
    
    await newProduct.save();
    
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Admin create product error:', error);
    
    const categories = await Category.find();
    const colors = await Color.find();
    
    res.status(500).render('admin/add-product', {
      error: 'Đã xảy ra lỗi khi tạo sản phẩm mới',
      categories,
      colors,
      user: req.session.user || null
    });
  }
};

// Admin: Update product
exports.adminUpdateProduct = async (req, res) => {
  try {
    const { productName, description, price, stockQuantity, categoryID, colorID, size } = req.body;
    const productID = req.params.id;
    
    const product = await Product.findOne({ productID });
    
    if (!product) {
      return res.status(404).render('admin/error', {
        error: 'Không tìm thấy sản phẩm',
        user: req.session.user || null
      });
    }
    
    // Update image if a new one was uploaded
    let imageURL = product.imageURL;
    if (req.file) {
      imageURL = `/images/${req.file.filename}`;
    }
    
    // Update product fields
    product.productName = productName;
    product.description = description;
    product.price = price;
    product.stockQuantity = stockQuantity;
    product.imageURL = imageURL;
    product.categoryID = categoryID;
    product.colorID = colorID;
    product.size = size;
    
    await product.save();
    
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Admin update product error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi cập nhật sản phẩm',
      user: req.session.user || null
    });
  }
};

// Admin: Delete product
exports.adminDeleteProduct = async (req, res) => {
  try {
    const productID = req.params.id;
    
    await Product.deleteOne({ productID });
    
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Admin delete product error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi xóa sản phẩm',
      user: req.session.user || null
    });
  }
};