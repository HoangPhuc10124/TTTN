# Football Boots E-Commerce Website (Giày Bóng Đá Store)

Hệ thống Thương Mại Điện Tử Chuyên Bán Giày Bóng Đá Chính Hãng Fullstack hoàn chỉnh.

## Features Overview

### Client Store (Dành Cho Khách Hàng)
- **Home Page**: Hero Banners Slider, Brand Filters (Nike, Adidas, Puma, Mizuno, Kamito, etc.), Featured Products, Flash Sales, Best Sellers, Latest News, Testimonials, Newsletter.
- **Shop / Product Catalog**: Advanced Filtering (by Category, Brand, Price Range, Size, Color), Full-text Search, Real-time Sorting, Infinite/Paginated Grid.
- **Product Detail**: Multi-angle Image Gallery, Zoom preview, Stock availability, Specifications Table, Star Rating Reviews, Size/Color Selection, Add to Cart, Buy Now, Wishlist.
- **Cart & Checkout**: Cart Item Management, Coupon Discount Application, Address Book Selection, Shipping Fee Calculation, Payment Gateways (COD, Bank Transfer with QR), Order Confirmation.
- **Customer Account**: Registration, JWT Login, Profile Management, Avatar Upload, Address Book, Real-time Order History & Tracking, Product Reviews.

### Admin System (Dành Cho Quản Trị Viên)
- **Comprehensive Dashboard**: Real-time Revenue Metrics, Monthly Revenue Charts (Recharts), Order Status Counters, Top Selling Boots, Recent Orders Feed, Newest Customers.
- **Product Management**: Complete CRUD, SKU generation, Multiple Image Uploads, Specifications JSON editor, New/Sale/Best badges.
- **Order Management**: Status Updates (Pending, Processing, Shipped, Delivered, Cancelled), Payment status updates, Customer Info inspection.
- **Category & Brand Management**: Full CRUD for Boots Categories (FG, AG, TF, IC, Kids, Pro) and Brands.
- **Banner & News Management**: Hero Banners CRUD, News Articles & Categories CRUD.
- **Coupon & User Management**: Discount codes with Min Order limits, User Role Management (SuperAdmin, Admin, Editor, Customer).
- **Website Settings**: Theme Mode Toggle (Dark/Light), Logo, Favicon, Contact Info, Social Media links.

## Tech Stack
- **Frontend**: React 19, Vite, React Router DOM, TailwindCSS 4, Recharts, Lucide Icons, Framer Motion.
- **Backend**: Node.js, Express.js, JWT Authentication, bcrypt, Multer.
- **Database / ORM**: Prisma Schema (MySQL DDL / SQLite embedded persistence).
