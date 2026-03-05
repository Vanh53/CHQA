const Category = require('../models/Category');

// Generate a unique ID
const generateID = (prefix) => {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

// Get all categories
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    return categories;
  } catch (error) {
    console.error('Get all categories error:', error);
    return [];
  }
};

// Admin: Get all categories
exports.adminGetAllCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    
    res.render('admin/categories', {
      categories,
      user: req.session.user || null
    });
  } catch (error) {
    console.error('Admin get all categories error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi lấy danh sách danh mục',
      user: req.session.user || null
    });
  }
};

// Admin: Create category
exports.adminCreateCategory = async (req, res) => {
  try {
    const { categoryName, description } = req.body;
    
    // Check if category already exists
    const existingCategory = await Category.findOne({ categoryName });
    
    if (existingCategory) {
      return res.status(400).render('admin/add-category', {
        error: 'Danh mục đã tồn tại',
        user: req.session.user || null
      });
    }
    
    const categoryID = generateID('CAT');
    
    const newCategory = new Category({
      categoryID,
      categoryName,
      description
    });
    
    await newCategory.save();
    
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Admin create category error:', error);
    res.status(500).render('admin/add-category', {
      error: 'Đã xảy ra lỗi khi tạo danh mục mới',
      user: req.session.user || null
    });
  }
};

// Admin: Update category
exports.adminUpdateCategory = async (req, res) => {
  try {
    const { categoryName, description } = req.body;
    const categoryID = req.params.id;
    
    const category = await Category.findOne({ categoryID });
    
    if (!category) {
      return res.status(404).render('admin/error', {
        error: 'Không tìm thấy danh mục',
        user: req.session.user || null
      });
    }
    
    // Check if category name already exists
    const existingCategory = await Category.findOne({ 
      categoryName, 
      categoryID: { $ne: categoryID } 
    });
    
    if (existingCategory) {
      return res.status(400).render('admin/edit-category', {
        error: 'Tên danh mục đã tồn tại',
        category,
        user: req.session.user || null
      });
    }
    
    // Update category fields
    category.categoryName = categoryName;
    category.description = description;
    
    await category.save();
    
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Admin update category error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi cập nhật danh mục',
      user: req.session.user || null
    });
  }
};

// Admin: Delete category
exports.adminDeleteCategory = async (req, res) => {
  try {
    const categoryID = req.params.id;
    
    await Category.deleteOne({ categoryID });
    
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Admin delete category error:', error);
    res.status(500).render('admin/error', {
      error: 'Đã xảy ra lỗi khi xóa danh mục',
      user: req.session.user || null
    });
  }
};