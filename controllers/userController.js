const Customer = require('../models/Customer');
const Account = require('../models/Account');
const bcrypt = require('bcryptjs');

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await Account.findOne({ accountID: req.user.accountID });
    
    if (!user) {
      return res.status(404).render('user/error', {
        error: 'Không tìm thấy thông tin tài khoản',
        user: req.session.user || null
      });
    }
    
    const customer = await Customer.findOne({ accountID: user.accountID });
    
    if (!customer) {
      return res.status(404).render('user/error', {
        error: 'Không tìm thấy thông tin khách hàng',
        user: req.session.user || null
      });
    }
    
    res.render('user/profile', {
      customer,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).render('user/error', {
      error: 'Đã xảy ra lỗi khi lấy thông tin tài khoản',
      user: req.session.user || null
    });
  }
};

// Update user profile
exports.updateUserProfile = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, address, gender, dateOfBirth } = req.body;
    
    const customer = await Customer.findOne({ accountID: req.user.accountID });
    
    if (!customer) {
      return res.status(404).render('user/error', {
        error: 'Không tìm thấy thông tin khách hàng',
        user: req.session.user || null
      });
    }
    
    // Check if email is already in use
    const existingCustomer = await Customer.findOne({ 
      email, 
      customerID: { $ne: customer.customerID } 
    });
    
    if (existingCustomer) {
      return res.status(400).render('user/profile', {
        error: 'Email đã được sử dụng bởi tài khoản khác',
        customer,
        user: req.session.user || null
      });
    }
    
    // Update customer information
    customer.fullName = fullName;
    customer.email = email;
    customer.phoneNumber = phoneNumber;
    customer.address = address;
    customer.gender = gender;
    customer.dateOfBirth = dateOfBirth;
    
    await customer.save();
    
    res.render('user/profile', {
      success: 'Cập nhật thông tin thành công',
      customer,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).render('user/error', {
      error: 'Đã xảy ra lỗi khi cập nhật thông tin tài khoản',
      user: req.session.user || null
    });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    // Check if passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).render('user/change-password', {
        error: 'Mật khẩu mới không khớp',
        user: req.session.user || null
      });
    }
    
    const account = await Account.findOne({ accountID: req.user.accountID });
    
    if (!account) {
      return res.status(404).render('user/error', {
        error: 'Không tìm thấy thông tin tài khoản',
        user: req.session.user || null
      });
    }
    
    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, account.password);
    
    if (!isMatch) {
      return res.status(400).render('user/change-password', {
        error: 'Mật khẩu hiện tại không đúng',
        user: req.session.user || null
      });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Update password
    account.password = hashedPassword;
    await account.save();
    
    res.render('user/change-password', {
      success: 'Đổi mật khẩu thành công',
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).render('user/error', {
      error: 'Đã xảy ra lỗi khi đổi mật khẩu',
      user: req.session.user || null
    });
  }
};

// Admin: Get all customers
exports.adminGetAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find();
    
    res.render('admin/customers', {
      customers,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Admin get all customers error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi lấy danh sách khách hàng',
      user: req.session.user || null
    });
  }
};

// Admin: Update customer status
exports.adminUpdateCustomerStatus = async (req, res) => {
  try {
    const { customerID, status } = req.body;
    
    const customer = await Customer.findOne({ customerID });
    
    if (!customer) {
      return res.status(404).render('admin/error', {
        error: 'Không tìm thấy thông tin khách hàng',
        user: req.session.user || null
      });
    }
    
    // Update customer status
    customer.status = status;
    await customer.save();
    
    res.redirect('/admin/customers');
  } catch (error) {
    console.error('Admin update customer status error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi cập nhật trạng thái khách hàng',
      user: req.session.user || null
    });
  }
};