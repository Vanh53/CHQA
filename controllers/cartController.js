const Product = require('../models/Product');

// Initialize cart
exports.initializeCart = (req, res, next) => {
  if (!req.session.cart) {
    req.session.cart = [];
  }
  next();
};

// Get cart
exports.getCart = (req, res) => {
  res.render('user/cart', {
    cart: req.session.cart || [],
    user: req.session.user || null
  });
};

// Add to cart
exports.addToCart = async (req, res) => {
  try {
    const { productID, quantity } = req.body;
    const quantityNum = parseInt(quantity) || 1;
    
    // Find product
    const product = await Product.findOne({ productID });
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Sản phẩm không tồn tại' });
    }
    
    // Check if product is already in cart
    const cart = req.session.cart || [];
    const existingProductIndex = cart.findIndex(item => item.productID === productID);
    
    if (existingProductIndex >= 0) {
      // Update quantity if product already in cart
      cart[existingProductIndex].quantity += quantityNum;
    } else {
      // Add new product to cart
      cart.push({
        productID: product.productID,
        productName: product.productName,
        price: product.price,
        imageURL: product.imageURL,
        quantity: quantityNum,
        size: product.size,
        stockQuantity: product.stockQuantity
      });
    }
    
    req.session.cart = cart;
    
    res.json({ success: true, cartCount: cart.length });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ success: false, message: 'Đã xảy ra lỗi khi thêm vào giỏ hàng' });
  }
};

// Update cart
exports.updateCart = (req, res) => {
  try {
    const { productID, quantity } = req.body;
    const quantityNum = parseInt(quantity);
    
    if (isNaN(quantityNum) || quantityNum < 1) {
      return res.status(400).json({ success: false, message: 'Số lượng không hợp lệ' });
    }
    
    const cart = req.session.cart || [];
    const productIndex = cart.findIndex(item => item.productID === productID);
    
    if (productIndex === -1) {
      return res.status(404).json({ success: false, message: 'Sản phẩm không có trong giỏ hàng' });
    }
    
    // Update quantity
    cart[productIndex].quantity = quantityNum;
    req.session.cart = cart;
    
    res.json({ success: true, cart });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ success: false, message: 'Đã xảy ra lỗi khi cập nhật giỏ hàng' });
  }
};

// Remove from cart
exports.removeFromCart = (req, res) => {
  try {
    const { productID } = req.body;
    
    let cart = req.session.cart || [];
    cart = cart.filter(item => item.productID !== productID);
    
    req.session.cart = cart;
    
    res.json({ success: true, cart });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ success: false, message: 'Đã xảy ra lỗi khi xóa sản phẩm khỏi giỏ hàng' });
  }
};

// Clear cart
exports.clearCart = (req, res) => {
  req.session.cart = [];
  res.redirect('/cart');
};