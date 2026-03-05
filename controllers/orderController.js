const Order = require('../models/Order');
const OrderDetail = require('../models/OrderDetail');
const Customer = require('../models/Customer');
const Product = require('../models/Product');

// Generate a unique ID
const generateID = (prefix) => {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

// Create order
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;
    const cart = req.session.cart || [];
    
    if (cart.length === 0) {
      return res.status(400).render('user/cart', {
        error: 'Giỏ hàng trống, không thể tạo đơn hàng',
        cart: [],
        user: req.session.user || null
      });
    }
    
    // Get customer
    const customer = await Customer.findOne({ accountID: req.user.accountID });
    
    if (!customer) {
      return res.status(404).render('user/cart', {
        error: 'Không tìm thấy thông tin khách hàng',
        cart,
        user: req.session.user || null
      });
    }
    
    // Calculate total amount
    const totalAmount = cart.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
    
    // Create order
    const orderID = generateID('ORD');
    const newOrder = new Order({
      orderID,
      customerID: customer.customerID,
      totalAmount,
      orderStatus: 'pending',
      paymentMethod,
      paymentStatus: 'pending',
      shippingAddress: shippingAddress || customer.address
    });
    
    await newOrder.save();
    
    // Create order details
    for (const item of cart) {
      const orderDetailID = generateID('ODD');
      const newOrderDetail = new OrderDetail({
        orderDetailID,
        orderID,
        productID: item.productID,
        quantity: item.quantity,
        priceAtPurchase: item.price
      });
      
      await newOrderDetail.save();
      
      // Update product stock
      const product = await Product.findOne({ productID: item.productID });
      product.stockQuantity -= item.quantity;
      await product.save();
    }
    
    // Clear cart
    req.session.cart = [];
    
    res.render('user/orderSuccess', {
      order: newOrder,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).render('user/cart', {
      error: 'Đã xảy ra lỗi khi tạo đơn hàng',
      cart: req.session.cart || [],
      user: req.session.user || null
    });
  }
};

// Get user orders
exports.getUserOrders = async (req, res) => {
  try {
    const customer = await Customer.findOne({ accountID: req.user.accountID });
    
    if (!customer) {
      return res.status(404).render('user/error', {
        error: 'Không tìm thấy thông tin khách hàng',
        user: req.session.user || null
      });
    }
    
    const orders = await Order.find({ customerID: customer.customerID }).sort({ orderDate: -1 });
    
    res.render('user/orders', {
      orders,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).render('user/error', {
      error: 'Đã xảy ra lỗi khi lấy danh sách đơn hàng',
      user: req.session.user || null
    });
  }
};

// Get order details
exports.getOrderDetails = async (req, res) => {
  try {
    const orderID = req.params.id;
    
    // Get order
    const order = await Order.findOne({ orderID });
    
    if (!order) {
      return res.status(404).render('user/error', {
        error: 'Không tìm thấy đơn hàng',
        user: req.session.user || null
      });
    }
    
    // Check if order belongs to current user
    const customer = await Customer.findOne({ accountID: req.user.accountID });
    
    if (order.customerID !== customer.customerID && req.user.role !== 'admin') {
      return res.status(403).render('user/error', {
        error: 'Bạn không có quyền xem đơn hàng này',
        user: req.session.user || null
      });
    }
    
    // Get order details
    const orderDetails = await OrderDetail.find({ orderID });
    
    // Get products
    const orderItems = [];
    for (const detail of orderDetails) {
      const product = await Product.findOne({ productID: detail.productID });
      orderItems.push({
        ...detail.toObject(),
        product
      });
    }
    
    res.render('user/orderDetail', {
      order,
      orderItems,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Get order details error:', error);
    res.status(500).render('user/error', {
      error: 'Đã xảy ra lỗi khi lấy chi tiết đơn hàng',
      user: req.session.user || null
    });
  }
};

// Admin: Get all orders
exports.adminGetAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ orderDate: -1 });
    
    // Get customer information for each order
    const ordersWithCustomer = [];
    for (const order of orders) {
      const customer = await Customer.findOne({ customerID: order.customerID });
      ordersWithCustomer.push({
        ...order.toObject(),
        customerName: customer ? customer.fullName : 'Không xác định'
      });
    }
    
    res.render('admin/orders', {
      orders: ordersWithCustomer,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Admin get all orders error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi lấy danh sách đơn hàng',
      user: req.session.user || null
    });
  }
};

// Admin: Update order status
exports.adminUpdateOrderStatus = async (req, res) => {
  try {
    const { orderID, orderStatus, paymentStatus, estimatedDeliveryDate } = req.body;
    
    const order = await Order.findOne({ orderID });
    
    if (!order) {
      return res.status(404).render('admin/error', {
        error: 'Không tìm thấy đơn hàng',
        user: req.session.user || null
      });
    }
    
    // Update order status
    order.orderStatus = orderStatus;
    order.paymentStatus = paymentStatus;
    if (estimatedDeliveryDate) {
      order.estimatedDeliveryDate = new Date(estimatedDeliveryDate);
    }
    
    // If payment status is completed, set payment date
    if (paymentStatus === 'completed' && !order.paymentDate) {
      order.paymentDate = new Date();
    }
    
    await order.save();
    
    // Redirect back to order detail if coming from detail page
    const referer = req.get('Referer');
    if (referer && referer.includes(`/admin/orders/${orderID}`)) {
      res.redirect(`/admin/orders/${orderID}`);
    } else {
      res.redirect('/admin/orders');
    }
  } catch (error) {
    console.error('Admin update order status error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi cập nhật trạng thái đơn hàng',
      user: req.session.user || null
    });
  }
};