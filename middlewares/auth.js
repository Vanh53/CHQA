const jwt = require('jsonwebtoken');
const Account = require('../models/Account');

const auth = async (req, res, next) => {
  try {
    // Get token from session or headers
    const token = req.session.token || 
      (req.headers.authorization && req.headers.authorization.split(' ')[1]);

    if (!token) {
      return res.status(401).redirect('/login');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user by id
    const user = await Account.findOne({ accountID: decoded.accountID });
    
    if (!user) {
      return res.status(401).redirect('/login');
    }
    
    // Set user in request
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).redirect('/login');
  }
};

// Admin only middleware
const adminAuth = async (req, res, next) => {
  try {
    // Get token from session or headers
    const token = req.session.token || 
      (req.headers.authorization && req.headers.authorization.split(' ')[1]);

    if (!token) {
      return res.status(401).redirect('/login');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user by id
    const user = await Account.findOne({ accountID: decoded.accountID });
    
    if (!user || user.role !== 'admin') {
      return res.status(403).redirect('/login');
    }
    
    // Set user in request
    req.user = user;
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(401).redirect('/login');
  }
};

module.exports = { auth, adminAuth };