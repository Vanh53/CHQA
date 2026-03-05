const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Account = require('../models/Account');
const Customer = require('../models/Customer');

// Generate a unique ID
const generateID = (prefix) => {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

// Register user
exports.register = async (req, res) => {
  try {
    const { username, password, fullName, email, phoneNumber, address, gender } = req.body;

    // Check if user already exists
    const existingAccount = await Account.findOne({ username });
    if (existingAccount) {
      return res.status(400).render('user/register', {
        error: 'Tài khoản đã tồn tại'
      });
    }

    // Check if email already exists
    const existingCustomer = await Customer.findOne({ email });
    if (existingCustomer) {
      return res.status(400).render('user/register', {
        error: 'Email đã được sử dụng'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create account
    const accountID = generateID('ACC');
    const newAccount = new Account({
      accountID,
      username,
      password: hashedPassword,
      role: 'customer'
    });

    await newAccount.save();

    // Create customer
    const customerID = generateID('CUS');
    const newCustomer = new Customer({
      customerID,
      fullName,
      email,
      phoneNumber,
      address,
      gender,
      accountID
    });

    await newCustomer.save();

    res.redirect('/login');
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).render('user/register', {
      error: 'Đã xảy ra lỗi khi đăng ký'
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check if user exists
    const account = await Account.findOne({ username });
    if (!account) {
      return res.status(400).render('user/login', {
        error: 'Tài khoản không tồn tại'
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) {
      return res.status(400).render('user/login', {
        error: 'Mật khẩu không đúng'
      });
    }

    // Create token
    const token = jwt.sign(
      { accountID: account.accountID, role: account.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Set session
    req.session.token = token;
    req.session.user = {
      accountID: account.accountID,
      username: account.username,
      role: account.role
    };

    // Redirect based on role
    if (account.role === 'admin') {
      return res.redirect('/admin');
    } else {
      return res.redirect('/');
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).render('user/login', {
      error: 'Đã xảy ra lỗi khi đăng nhập'
    });
  }
};

// Logout user
exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/login');
};