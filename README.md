# Fashion Store - Trang Web Bán Quần Áo Online

Dự án trang web bán quần áo online được xây dựng bằng Node.js, Express, MongoDB và Pug.

## Tính năng chính

### Giao diện người dùng:
- 🏠 Trang chủ hiển thị sản phẩm nổi bật
- 👔 Xem tất cả sản phẩm với tính năng lọc theo danh mục, màu sắc, giá
- 📱 Chi tiết sản phẩm với hình ảnh và mô tả
- 🛒 Giỏ hàng với chức năng thêm/sửa/xóa sản phẩm
- 📦 Đặt hàng và theo dõi trạng thái đơn hàng
- 👤 Quản lý thông tin tài khoản cá nhân
- 🔐 Đăng ký và đăng nhập

### Giao diện quản trị (Admin):
- 📊 Dashboard thống kê tổng quan
- 📦 Quản lý sản phẩm (thêm/sửa/xóa)
- 🏷️ Quản lý danh mục sản phẩm
- 🛍️ Quản lý đơn hàng và trạng thái
- 👥 Quản lý khách hàng

## Yêu cầu hệ thống

- Node.js (phiên bản 14 hoặc cao hơn)
- MongoDB (phiên bản 4.4 hoặc cao hơ)
- npm hoặc yarn

## Hướng dẫn cài đặt và chạy dự án trên VS Code

### Bước 1: Chuẩn bị môi trường

1. **Cài đặt Node.js**
   - Tải và cài đặt Node.js từ https://nodejs.org/
   - Kiểm tra cài đặt: mở Terminal và chạy:
   ```bash
   node --version
   npm --version
   ```

2. **Cài đặt MongoDB**
   - **Cách 1: MongoDB Community Server (Local)**
     - Tải từ https://www.mongodb.com/try/download/community
     - Cài đặt và khởi chạy MongoDB service
   
   - **Cách 2: MongoDB Atlas (Cloud) - Khuyến nghị**
     - Đăng ký tài khoản miễn phí tại https://www.mongodb.com/atlas
     - Tạo cluster mới
     - Lấy connection string

### Bước 2: Thiết lập dự án

1. **Mở dự án trong VS Code**
   ```bash
   cd fashion-store
   code .
   ```

2. **Cài đặt dependencies**
   - Mở Terminal trong VS Code (Ctrl + `)
   - Chạy lệnh:
   ```bash
   npm install
   ```

3. **Cấu hình môi trường**
   - File `.env` đã được tạo sẵn với cấu hình mặc định
   - Nếu sử dụng MongoDB Atlas, cập nhật `MONGODB_URI` trong file `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clothingstore
   PORT=5000
   JWT_SECRET=secretkey123456
   SESSION_SECRET=sessionsecret123456
   ```

### Bước 3: Chạy ứng dụng

1. **Khởi chạy MongoDB (nếu sử dụng local)**
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

2. **Chạy ứng dụng**
   ```bash
   # Chạy ở chế độ production
   npm start
   
   # Hoặc chạy ở chế độ development (tự động restart khi có thay đổi)
   npm run dev
   ```

3. **Truy cập ứng dụng**
   - Mở trình duyệt và truy cập: http://localhost:5000
   - Trang admin: http://localhost:5000/admin (cần đăng nhập với quyền admin)

### Bước 4: Tạo dữ liệu ban đầu

1. **Tạo tài khoản admin**
   - Truy cập: http://localhost:5000/register
   - Đăng ký tài khoản bình thường
   - Vào MongoDB và thay đổi role từ 'customer' thành 'admin'

2. **Thêm danh mục sản phẩm**
   - Đăng nhập admin
   - Vào "Danh mục" → "Thêm danh mục mới"
   - Thêm các danh mục: Áo, Quần, Phụ kiện...

3. **Thêm màu sắc**
   - Tạo các màu sắc cơ bản trong collection Colors

4. **Thêm sản phẩm**
   - Vào "Sản phẩm" → "Thêm sản phẩm mới"
   - Upload hình ảnh và điền thông tin

## Cấu trúc dự án

```
fashion-store/
├── config/
│   └── database.js          # Cấu hình kết nối MongoDB
├── controllers/
│   ├── authController.js    # Xử lý đăng ký/đăng nhập
│   ├── productController.js # Quản lý sản phẩm
│   ├── cartController.js    # Xử lý giỏ hàng
│   ├── orderController.js   # Quản lý đơn hàng
│   ├── userController.js    # Quản lý người dùng
│   └── categoryController.js# Quản lý danh mục
├── middlewares/
│   └── auth.js              # Middleware xác thực
├── models/
│   ├── Account.js           # Schema tài khoản
│   ├── Customer.js          # Schema khách hàng
│   ├── Product.js           # Schema sản phẩm
│   ├── Category.js          # Schema danh mục
│   ├── Order.js             # Schema đơn hàng
│   └── ...                  # Các schema khác
├── routes/
│   ├── authRoutes.js        # Routes xác thực
│   ├── productRoutes.js     # Routes sản phẩm
│   ├── cartRoutes.js        # Routes giỏ hàng
│   ├── orderRoutes.js       # Routes đơn hàng
│   ├── userRoutes.js        # Routes người dùng
│   └── adminRoutes.js       # Routes quản trị
├── views/
│   ├── partials/            # Header, Footer chung
│   ├── user/                # Giao diện người dùng
│   └── admin/               # Giao diện quản trị
├── public/
│   ├── css/                 # CSS files
│   ├── js/                  # JavaScript files
│   └── images/              # Hình ảnh sản phẩm
├── app.js                   # File chính khởi chạy server
├── .env                     # Biến môi trường
└── package.json             # Dependencies và scripts
```

## Lệnh hữu ích

```bash
# Cài đặt packages
npm install

# Chạy ở chế độ development
npm run dev

# Chạy ở chế độ production
npm start

# Kiểm tra syntax
npm run lint

# Xem logs
npm run logs
```

## Khắc phục sự cố thường gặp

1. **Lỗi kết nối MongoDB**
   - Kiểm tra MongoDB service đang chạy
   - Xác minh connection string trong `.env`
   - Kiểm tra firewall/network

2. **Port 5000 đã được sử dụng**
   - Thay đổi PORT trong file `.env`
   - Hoặc kill process đang sử dụng port 5000

3. **Lỗi upload file**
   - Kiểm tra thư mục `public/images` có tồn tại
   - Đảm bảo quyền ghi file

4. **Session lỗi**
   - Xóa cookies trình duyệt
   - Restart server

## Tài khoản mặc định

Sau khi chạy ứng dụng lần đầu, bạn cần:
1. Đăng ký tài khoản mới
2. Thay đổi role thành 'admin' trong database để truy cập admin panel

## Hỗ trợ

Nếu gặp vấn đề, vui lòng:
1. Kiểm tra logs trong terminal
2. Xem file README.md này
3. Kiểm tra kết nối database

---
**Chúc bạn thành công với dự án Fashion Store! 🎉**
