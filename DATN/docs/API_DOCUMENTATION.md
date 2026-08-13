# API Documentation & Swagger OpenAPI Specs

## Auth API
- `POST /api/auth/register` - Register new customer
- `POST /api/auth/login` - Login user and return JWT
- `POST /api/auth/logout` - Invalidate session
- `POST /api/auth/refresh` - Refresh JWT Token
- `GET /api/auth/profile` - Fetch current user profile
- `PUT /api/auth/profile` - Update profile & avatar

## Products API
- `GET /api/products` - List products with filter (category, brand, price, search, sort, pagination)
- `GET /api/products/:id` - Fetch product details by ID or Slug
- `POST /api/products` - [Admin] Create product
- `PUT /api/products/:id` - [Admin] Update product
- `DELETE /api/products/:id` - [Admin] Delete product

## Orders API
- `GET /api/orders` - Fetch customer orders or all admin orders
- `POST /api/orders` - Checkout and place order
- `PUT /api/orders/:id/status` - [Admin] Update status
- `DELETE /api/orders/:id` - [Admin] Delete order

## Categories & Brands API
- `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
- `GET /api/brands`, `POST /api/brands`, `PUT /api/brands/:id`, `DELETE /api/brands/:id`

## Cart & Wishlist API
- `GET /api/cart`, `POST /api/cart`, `DELETE /api/cart/:id`
- `GET /api/wishlist`, `POST /api/wishlist/toggle`

## Dashboard & Admin
- `GET /api/dashboard/stats` - Revenue, orders, monthly stats
- `POST /api/upload/single` & `POST /api/upload/multiple` - Multer image uploads
