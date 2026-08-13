import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_PATH = path.join(process.cwd(), 'database', 'db.json');

// Interface definition for DB state
export interface DBState {
  users: any[];
  roles: any[];
  permissions: any[];
  categories: any[];
  brands: any[];
  products: any[];
  productImages: any[];
  productVariants: any[];
  sizes: any[];
  colors: any[];
  inventory: any[];
  orders: any[];
  orderItems: any[];
  payments: any[];
  coupons: any[];
  wishlists: any[];
  reviews: any[];
  news: any[];
  newsCategories: any[];
  banners: any[];
  cart: any[];
  cartItems: any[];
  settings: any;
  contacts: any[];
  notifications: any[];
  activityLogs: any[];
  addresses: any[];
  shippingMethods: any[];
}

// Initial Seed Data
const defaultRoles = [
  { id: 'role-superadmin', name: 'SUPERADMIN', description: 'Toàn quyền quản trị hệ thống' },
  { id: 'role-admin', name: 'ADMIN', description: 'Quản lý bán hàng, đơn hàng và sản phẩm' },
  { id: 'role-editor', name: 'EDITOR', description: 'Biên tập tin tức, bài viết và banners' },
  { id: 'role-customer', name: 'CUSTOMER', description: 'Khách hàng mua sắm' },
];

const defaultPermissions = [
  { id: 'perm-p-read', code: 'PRODUCTS_READ', name: 'Xem sản phẩm' },
  { id: 'perm-p-write', code: 'PRODUCTS_WRITE', name: 'Thêm/sửa/xóa sản phẩm' },
  { id: 'perm-o-manage', code: 'ORDERS_MANAGE', name: 'Quản lý đơn hàng' },
  { id: 'perm-u-manage', code: 'USERS_MANAGE', name: 'Quản lý người dùng' },
];

const defaultCategories = [
  { id: 'cat-tf', name: 'Turf (TF)', slug: 'turf-tf', description: 'Đinh dăm TF chuyên dành cho sân cỏ nhân tạo Việt Nam', image: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=600&auto=format&fit=crop&q=80', isActive: true },
  { id: 'cat-fg', name: 'Firm Ground (FG)', slug: 'firm-ground-fg', description: 'Đinh FG chuẩn sân cỏ tự nhiên cao cấp', image: 'https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcRiYQtOUCuwEFkm2gIpYe8YQ1P1wYcRd_yDimls4xXxsmpsq4eXPkx8XAGrA-xr', isActive: true },
  { id: 'cat-ag', name: 'Artificial Grass (AG)', slug: 'artificial-grass-ag', description: 'Đinh tròn AG bám sân cỏ nhân tạo dày', image: 'https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcSd0igIkWEEqv0y9WGSv952zJnhtL4Vc1lilWS7zgyWC4VkQr2gklm-IlsCCQqV', isActive: true },
  { id: 'cat-ic', name: 'Indoor (IC)', slug: 'indoor-ic', description: 'Đế bằng IC cho thi đấu Futsal & sàn phẳng', image: 'https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcSsqfZS6uyTX0DDhS9PbqSlgZUuczIpD37Rhkzi92iQIxrGaqDlXBTFznJafGph', isActive: true },
  { id: 'cat-pro', name: 'Chuyên Nghiệp (Pro)', slug: 'professional', description: 'Phiên bản Elite & Pro cao cấp nhất', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTArjLmjdxCIVQx1FMVlbLLMEs5obKgR1-FCbXz_UpMMBtaXSJDoKeciMLOK2b', isActive: true },
];

const defaultBrands = [
  { id: 'b-nike', name: 'Nike', slug: 'nike', logo: 'https://nmp.about.nike.com/originals/about/prod/cf68f541-fc92-4373-91cb-086ae0fe2f88/002-nike-logos-swoosh-white.jpg?s=0d91b6d512f3b96eb15376bfb84bd503140904583667147c21ca3d6c4594e7d2', country: 'Mỹ', description: 'Thương hiệu giày bóng đá hàng đầu thế giới với Mercurial, Phantom, Tiempo', isActive: true },
  { id: 'b-adidas', name: 'Adidas', slug: 'adidas', logo: 'https://cdn-icons-png.flaticon.com/512/732/732160.png', country: 'Đức', description: 'Đỉnh cao tốc độ & kiểm soát bóng với F50, Predator, Copa', isActive: true },
  { id: 'b-puma', name: 'Puma', slug: 'puma', logo: 'https://i.pinimg.com/236x/cb/a4/5c/cba45c297d76265b0f0b60ebd5d967bd.jpg', country: 'Đức', description: 'Sáng tạo & bứt phá cùng Future 7, Ultra, King', isActive: true },
  { id: 'b-mizuno', name: 'Mizuno', slug: 'mizuno', logo: 'https://images.seeklogo.com/logo-png/43/1/mizuno-logo-png_seeklogo-434752.png', country: 'Nhật Bản', description: 'Da thật K-Leather siêu êm, vừa vặn chân người Việt', isActive: true },
  { id: 'b-kamito', name: 'Kamito', slug: 'kamito', country: 'Việt Nam', logo: 'https://trangnguyensport.com/wp-content/uploads/2019/10/logo-kamito.png', description: 'Giày bóng đá thương hiệu Việt tối ưu cho bàn chân bè', isActive: true },
  { id: 'b-asics', name: 'Asics', slug: 'asics', country: 'Nhật Bản', logo: 'https://i.pinimg.com/736x/37/1f/20/371f20c81bc1d31cf5ab3c6f3fa746fd.jpg', description: 'Chống lật cổ chân, đệm Gel cao cấp', isActive: true },
  { id: 'b-zocker', name: 'Zocker', slug: 'zocker', country: 'Việt Nam', logo: 'https://file.hstatic.net/1000061481/file/logo3_92730347b76546a38634def5984631ec_master.png', description: 'Giày phủi chất lượng giá bình dân', isActive: true },
  { id: 'b-joma', name: 'Joma', slug: 'joma', country: 'Tây Ban Nha', logo: 'https://images.seeklogo.com/logo-png/35/2/joma-logo-png_seeklogo-350643.png', description: 'Vua Futsal thế giới với Top Flex', isActive: true },
  { id: 'b-nb', name: 'New Balance', slug: 'new-balance', country: 'Mỹ', logo: 'https://static.cdnlogo.com/logos/n/91/new-balance.svg', description: 'Bứt phá độc đáo cùng Furon & Tekela', isActive: true },
];

const defaultSizes = [
  { id: 'sz-38', name: '38' },
  { id: 'sz-39', name: '39' },
  { id: 'sz-40', name: '40' },
  { id: 'sz-41', name: '41' },
  { id: 'sz-42', name: '42' },
  { id: 'sz-43', name: '43' },
  { id: 'sz-44', name: '44' },
];

const defaultColors = [
  { id: 'cl-neon', name: 'Xanh Neon Volta', hex: '#22c55e' },
  { id: 'cl-black', name: 'Đen Tuyền (Triple Black)', hex: '#111827' },
  { id: 'cl-white', name: 'Trắng Bạch Kim', hex: '#f8fafc' },
  { id: 'cl-red', name: 'Đỏ Lửa (Solar Red)', hex: '#ef4444' },
  { id: 'cl-blue', name: 'Xanh Hải Quân (Navy Blue)', hex: '#3b82f6' },
];

const defaultProducts = [
  {
    id: 'prod-1',
    name: 'Nike Mercurial Vapor 16 Pro TF - Blueprint Pack',
    slug: 'nike-mercurial-vapor-16-pro-tf-blueprint',
    sku: 'NK-VP16-PRO-TF',
    categoryId: 'cat-tf',
    brandId: 'b-nike',
    price: 3290000,
    salePrice: 2890000,
    isNew: true,
    isSale: true,
    isBest: true,
    description: 'Giày bóng đá sân cỏ nhân tạo Nike Mercurial Vapor 16 Pro TF trang bị đệm Air Zoom cao cấp giúp bứt tốc vượt trội. Thân giày Flyknit ôm sát bàn chân, bề mặt dập nổi tăng ma sát kiểm soát bóng đỉnh cao.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'Turf (TF) - Sân cỏ nhân tạo',
      'Chất liệu thân': 'Flyknit co giãn & phủ lớp NIKESKIN',
      'Bộ đệm': 'Air Zoom gót chân',
      'Loại chân phù hợp': 'Thon & thon vừa',
      'Năm sản xuất': '2025/2026',
      'Xuất xứ': 'Việt Nam / Indonesia'
    }),
    rating: 4.9,
    reviewCount: 38,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://venifootball.com/cdn/shop/files/ChuteiraInfantilSocietyNikeMercurialVapor16ProTFBlueprintPack_1.png?v=1757066266'
  },
  {
    id: 'prod-2',
    name: 'Adidas F50 Elite TF - Advancement Pack',
    slug: 'adidas-f50-elite-tf-advancement',
    sku: 'AD-F50-ELITE-TF',
    categoryId: 'cat-tf',
    brandId: 'b-adidas',
    price: 3500000,
    salePrice: 2990000,
    isNew: true,
    isSale: true,
    isBest: true,
    description: 'Siêu phẩm tốc độ Adidas F50 trở lại nâng cấp đỉnh cao với chất liệu Fibertouch siêu nhẹ, lưỡi gà bọc đệm ôm khít bàn chân và đệm Lightstrike êm ái chống thốn gót tuyệt đối.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'Turf (TF) - Sân cỏ nhân tạo',
      'Chất liệu thân': 'Fibertouch Upper siêu nhẹ',
      'Bộ đệm': 'Lightstrike nguyên khối',
      'Loại chân phù hợp': 'Thon & Bè vừa',
      'Năm sản xuất': '2026',
      'Xuất xứ': 'Indonesia'
    }),
    rating: 5.0,
    reviewCount: 42,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://www.sport9.vn/images/thumbs/002/0023418_adidas-f50-pro-tf-advancement-trangxanh-if1323.jpeg'
  },
  {
    id: 'prod-3',
    name: 'Puma Future 7 Ultimate FG/AG - Formula Pack',
    slug: 'puma-future-7-ultimate-fg-ag',
    sku: 'PM-FT7-ULT-FG',
    categoryId: 'cat-fg',
    brandId: 'b-puma',
    price: 5290000,
    salePrice: 4490000,
    isNew: true,
    isSale: true,
    isBest: false,
    description: 'Giày bóng đá sân cỏ tự nhiên Puma Future 7 Ultimate tích hợp công nghệ PWRTAPE cải tiến kết hợp dải dệt FUZIONFIT360 ôm khít bàn chân, cho cảm giác như không mang giày.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'Firm Ground / Artificial Grass (FG/AG)',
      'Chất liệu thân': 'FUZIONFIT360 + PWRTAPE',
      'Đế ngoài': 'Dynamic Motion System kép',
      'Loại chân phù hợp': 'Chân bè & thon',
      'Xuất xứ': 'Vietnam'
    }),
    rating: 4.8,
    reviewCount: 19,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://productimages.footy.com/6695d4de2533a3d58e280263/0/3840.webp?q=75'
  },
  {
    id: 'prod-4',
    name: 'Mizuno Morelia Neo IV Pro AS - White / Platinum',
    slug: 'mizuno-morelia-neo-iv-pro-as-white',
    sku: 'MZ-NEO4-PRO-AS',
    categoryId: 'cat-tf',
    brandId: 'b-mizuno',
    price: 3150000,
    salePrice: 2850000,
    isNew: false,
    isSale: true,
    isBest: true,
    description: 'Mizuno Morelia Neo IV Pro AS chế tác từ Da thật K-Leather mũi giày siêu êm ái. Phom dáng chuẩn Việt Nam thích hợp hoàn hảo cho chân bè to ngang.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'TF / AS - Sân cỏ nhân tạo',
      'Chất liệu mũi': 'Da kangaroo cao cấp (K-Leather)',
      'Trọng lượng': '210g / chiếc (size 41)',
      'Đặc điểm': 'Siêu nhẹ, chân bè, rất êm',
      'Xuất xứ': 'Chính hãng Nhật Bản'
    }),
    rating: 5.0,
    reviewCount: 56,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://i.ebayimg.com/images/g/QqwAAeSwvAFqRpph/s-l1600.webp'
  },
  {
    id: 'prod-5',
    name: 'Kamito TA11 Pro Max TF - Tuấn Anh 11 Edition',
    slug: 'kamito-ta11-pro-max-tf',
    sku: 'KM-TA11-PRO-MAX',
    categoryId: 'cat-tf',
    brandId: 'b-kamito',
    price: 890000,
    salePrice: 790000,
    isNew: false,
    isSale: true,
    isBest: true,
    description: 'Mẫu giày bóng đá quốc dân thiết kế hợp tác với Tuyển thủ Nguyễn Tuấn Anh. Da KA-FIBER ULTRA siêu mềm, bộ đệm Ka-Soft chống chấn thương khớp gối tối ưu.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'TF - Đinh dăm cao su',
      'Chất liệu thân': 'Da nhân tạo KA-FIBER ULTRA',
      'Công nghệ đệm': 'Ka-Soft giảm chấn',
      'Phom dáng': 'Đặc trị chân bè Việt Nam',
      'Xuất xứ': 'Việt Nam'
    }),
    rating: 4.7,
    reviewCount: 88,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://product.hstatic.net/200000264441/product/giay-da-banh-tuan-anh-kamito-ta11-trang_3b6223a0ac3040208eb6c763a2ed84d4_grande.jpg'
  },
  {
    id: 'prod-6',
    name: 'Joma Top Flex 2401 Indoor IC - Futsal Professional',
    slug: 'joma-top-flex-2401-indoor-ic',
    sku: 'JM-TF2401-IC',
    categoryId: 'cat-ic',
    brandId: 'b-joma',
    price: 1550000,
    salePrice: 1390000,
    isNew: true,
    isSale: true,
    isBest: false,
    description: 'Giày Futsal huyền thoại thế giới Joma Top Flex bằng da bò thật mềm mại, độ co giãn tuyệt vời, bám sàn cực tốt không để lại vết vệt.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'Indoor (IC) - Sàn Futsal / Trong nhà',
      'Chất liệu': 'Da thật cao cấp',
      'Đế ngoài': 'Cao su chống mòn FLEXO',
      'Xuất xứ': 'Tây Ban Nha'
    }),
    rating: 4.9,
    reviewCount: 27,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnjDQjwTLImU-68p6KZTXLQO_b9D22IZIjJA&s'
  },
  {
    id: 'prod-7',
    name: 'Nike Phantom GX II Pro AG - Erling Haaland Special',
    slug: 'nike-phantom-gx-ii-pro-ag',
    sku: 'NK-PT-GX2-AG',
    categoryId: 'cat-ag',
    brandId: 'b-nike',
    price: 3890000,
    salePrice: 3490000,
    isNew: true,
    isSale: true,
    isBest: true,
    description: 'Cổ thun Gripknit phủ toàn bộ vùng tiếp xúc bóng giúp khống chế bóng dính như keo. Đinh AG tròn phân bổ lực chuẩn xác giảm chấn gối.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'Artificial Grass (AG)',
      'Công nghệ': 'Nike Gripknit + Ghost Lacing system',
      'Màu sắc': 'Xanh Neon / Trắng',
      'Xuất xứ': 'Indonesia'
    }),
    rating: 4.9,
    reviewCount: 31,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://thumblr.uniid.it/product/384401/a900be714592.jpg?width=3840&format=webp&q=75'
  },
  {
    id: 'prod-8',
    name: 'Zocker Space Pro TF - Neon Green',
    slug: 'zocker-space-pro-tf',
    sku: 'ZK-SPACE-PRO-TF',
    categoryId: 'cat-tf',
    brandId: 'b-zocker',
    price: 750000,
    salePrice: 650000,
    isNew: false,
    isSale: true,
    isBest: false,
    description: 'Giày bóng đá phủi Zocker Space Pro với công nghệ da PU mềm êm, hoa văn vân kim cương ma sát bám bóng mượt mà, giá cực học sinh sinh viên.',
    specifications: JSON.stringify({
      'Phân loại đinh': 'TF đinh dăm kép',
      'Chất liệu': 'Da PU dẻo đàn hồi',
      'Loại chân': 'Chân bè to ngang',
      'Xuất xứ': 'Việt Nam'
    }),
    rating: 4.6,
    reviewCount: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    primaryImage: 'https://koji.com.vn/anh-dai-dien/400/400/khung-green.jpg?v=L3Bob3RvL2FuaC1zYW4tcGhhbS9raHVuZy1ncmVlbi5qcGc='
  }
];

const defaultProductImages = [
  { id: 'img-1785380392318-0', productId: 'prod-1', url: 'https://venifootball.com/cdn/shop/files/ChuteiraInfantilSocietyNikeMercurialVapor16ProTFBlueprintPack_1.png?v=1757066266', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380392318-1', productId: 'prod-1', url: 'https://product.hstatic.net/200000522193/product/z5647477549796_ef788038647c1ed832433aaf4deb83e5_0c682b86fe3a4570b1ef1590e52b3115_master.jpg', isPrimary: false, sortOrder: 1 },
  { id: 'img-1785380392318-2', productId: 'prod-1', url: 'https://media.soccerstore.vn/soccerstore/photobucket/FQ8687-400-3.jpg', isPrimary: false, sortOrder: 2 },
  { id: 'img-1785380498278-0', productId: 'prod-2', url: 'https://www.sport9.vn/images/thumbs/002/0023418_adidas-f50-pro-tf-advancement-trangxanh-if1323.jpeg', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380498278-1', productId: 'prod-2', url: 'https://www.sport9.vn/images/thumbs/002/0023407_adidas-f50-league-advancement-tf-trangxanh-if1343.jpeg', isPrimary: false, sortOrder: 1 },
  { id: 'img-1785380498278-2', productId: 'prod-2', url: 'https://www.jordan1.vn/wp-content/uploads/2024/11/Giay-Adidas-Adizero-F50-League-TF-Advancement-Pack-IF1343-1.png', isPrimary: false, sortOrder: 2 },
  { id: 'img-1785380569187-0', productId: 'prod-3', url: 'https://productimages.footy.com/6695d4de2533a3d58e280263/0/3840.webp?q=75', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380569187-1', productId: 'prod-3', url: 'https://www.futbolemotion.com/imagesarticulos/305926/750/bota-puma-future-7-match-fgag-wns-formula-pack-azul-0.webp', isPrimary: false, sortOrder: 1 },
  { id: 'img-1785380569187-2', productId: 'prod-3', url: 'https://soccershopusa.com/wp-content/uploads/2026/02/ultimate2.jpg', isPrimary: false, sortOrder: 2 },
  { id: 'img-1785380640369-0', productId: 'prod-4', url: 'https://i.ebayimg.com/images/g/QqwAAeSwvAFqRpph/s-l1600.webp', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380640369-1', productId: 'prod-4', url: 'https://i.ebayimg.com/images/g/KbIAAeSw-15qRpph/s-l1600.webp', isPrimary: false, sortOrder: 1 },
  { id: 'img-1785380640369-2', productId: 'prod-4', url: 'https://i.ebayimg.com/images/g/lF0AAeSwrHNqRpph/s-l1600.webp', isPrimary: false, sortOrder: 2 },
  { id: 'img-1785380740803-0', productId: 'prod-5', url: 'https://product.hstatic.net/200000264441/product/giay-da-banh-tuan-anh-kamito-ta11-trang_3b6223a0ac3040208eb6c763a2ed84d4_grande.jpg', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380740803-1', productId: 'prod-5', url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7qNiQDuKmmij6xQoVsHt5RheCmVCNMsXZTQ&s', isPrimary: false, sortOrder: 1 },
  { id: 'img-1785380740803-2', productId: 'prod-5', url: 'https://product.hstatic.net/1000281067/product/giay-da-bong-san-co-de-tf-kamito-ta11-pro-mau-trang-h1_eb632a5c30a74b7ca82ebfcee5d620f3.png', isPrimary: false, sortOrder: 2 },
  { id: 'img-1785380852558-0', productId: 'prod-6', url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnjDQjwTLImU-68p6KZTXLQO_b9D22IZIjJA&s', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380852558-1', productId: 'prod-6', url: 'https://cdn11.bigcommerce.com/s-bgbkv8f/images/stencil/1280x1280/products/15739/29972/TOPW2401IN_4__09951.1719904952.jpg?c=2?imbypass=on', isPrimary: false, sortOrder: 1 },
  { id: 'img-1785380852558-2', productId: 'prod-6', url: 'https://cdn11.bigcommerce.com/s-bgbkv8f/images/stencil/1280x1280/products/15739/29968/TOPW2401IN_2__73972.1719904909.jpg?c=2?imbypass=on', isPrimary: false, sortOrder: 2 },
  { id: 'img-1785380920735-0', productId: 'prod-7', url: 'https://thumblr.uniid.it/product/384401/a900be714592.jpg?width=3840&format=webp&q=75', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380920735-1', productId: 'prod-7', url: 'https://thumblr.uniid.it/product/384401/e99468ef7c9c.jpg?width=3840&format=webp&q=75', isPrimary: false, sortOrder: 1 },
  { id: 'img-1785380920735-2', productId: 'prod-7', url: 'https://supersports.com.vn/cdn/shop/files/HF1609-400-5_1024x1024.jpg?v=1770855449', isPrimary: false, sortOrder: 2 },
  { id: 'img-1785380988898-0', productId: 'prod-8', url: 'https://koji.com.vn/anh-dai-dien/400/400/khung-green.jpg?v=L3Bob3RvL2FuaC1zYW4tcGhhbS9raHVuZy1ncmVlbi5qcGc=', isPrimary: true, sortOrder: 0 },
  { id: 'img-1785380988898-1', productId: 'prod-8', url: 'https://koji.com.vn/photo/anh-san-pham/giay-da-bong-zocker-space-xanh-non-chuoi-4.jpg', isPrimary: false, sortOrder: 1 },
];

const defaultBanners = [
  { id: 'bn-1', title: 'NIKE MERCURIAL VAPOR 16', subtitle: 'KỶ NGUYÊN TỐC ĐỘ MỚI CÙNG AIR ZOOM', image: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=1600&auto=format&fit=crop&q=80', link: '/shop?brand=nike', buttonText: 'Khám Phá Ngay', isActive: true, sortOrder: 1 },
  { id: 'bn-2', title: 'ADIDAS F50 ELITE 2026', subtitle: 'BỨT PHÁ BĂNG CẮT SÂN CỎ NHÂN TẠO', image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1600&auto=format&fit=crop&q=80', link: '/shop?brand=adidas', buttonText: 'Xem Bộ Sưu Tập', isActive: true, sortOrder: 2 },
  { id: 'bn-3', title: 'FLASH SALE MÙA GIẢI MỚI', subtitle: 'GIẢM GIÁ ĐẾN 40% TOÀN BỘ GIÀY ĐINHI TF & FG', image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=1600&auto=format&fit=crop&q=80', link: '/shop?sale=true', buttonText: 'Săn Deal Ngay', isActive: true, sortOrder: 3 },
];

const defaultCoupons = [
  { id: 'cp-1', code: 'SOCCER100K', discountType: 'FIXED', discountValue: 100000, minOrderAmount: 1000000, usageLimit: 50, usedCount: 12, startDate: '2026-01-01', endDate: '2026-12-31', isActive: true },
  { id: 'cp-2', code: 'FOOTBALL10', discountType: 'PERCENT', discountValue: 10, minOrderAmount: 2000000, maxDiscountAmount: 300000, usageLimit: 100, usedCount: 34, startDate: '2026-01-01', endDate: '2026-12-31', isActive: true },
];

const defaultNewsCategories = [
  { id: 'nc-1', name: 'Đánh giá giày bóng đá', slug: 'danh-gia-giay' },
  { id: 'nc-2', name: 'Kinh nghiệm chọn giày', slug: 'kinh-nghiem-chon-giay' },
  { id: 'nc-3', name: 'Tin tức đồ tập & phụ kiện', slug: 'tin-tuc-phu-kien' },
];

const defaultNews = [
  {
    id: 'news-1',
    title: 'Top 5 Đôi Giày Bóng Đá Sân Cỏ Nhân Tạo TF Đáng Mua Nhất 2026',
    slug: 'top-5-doi-giay-bong-da-san-co-nhan-tao-tf-2026',
    summary: 'Tổng hợp đánh giá chi tiết 5 mẫu giày đinh dăm TF siêu êm, siêu bám sân cho anh em phủi thủ Việt Nam.',
    content: 'Sân cỏ nhân tạo tại Việt Nam có đặc thù cứng và tần suất thi đấu cao. Do đó, một đôi giày có bộ đệm giảm chấn êm ái như Air Zoom của Nike hay Lightstrike của Adidas là sự lựa chọn số 1...',
    image: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=800&auto=format&fit=crop&q=80',
    categoryId: 'nc-1',
    author: 'Chuyên Gia Phủi',
    viewCount: 1240,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'news-2',
    title: 'Cách Chọn Size Giày Bóng Đá Chuẩn Xác Cho Bàn Chân Bè To Ngang',
    slug: 'cach-chon-size-giay-bong-da-cho-chan-be',
    summary: 'Hướng dẫn đo chân tại nhà và bí quyết chọn các dòng giày vừa vặn như Mizuno, Kamito không gây đau tức ngón chân.',
    content: 'Nhiều người chơi bóng tại Việt Nam sở hữu bàn chân bè to ngang. Khi chọn các dòng giày thon như Nike Mercurial sẽ dễ bị tức hai bên mạn bàn chân...',
    image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=800&auto=format&fit=crop&q=80',
    categoryId: 'nc-2',
    author: 'Admin',
    viewCount: 890,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const defaultShippingMethods = [
  { id: 'ship-1', name: 'Giao Hàng Tiêu Chuẩn', description: 'Giao tận nơi toàn quốc', price: 30000, estimatedDays: '2 - 4 ngày', isActive: true },
  { id: 'ship-2', name: 'Giao Hàng Hỏa Tốc (Nội Thành)', description: 'Giao nhanh nhận trong ngày', price: 60000, estimatedDays: '2 - 4 giờ', isActive: true },
];

const defaultSettings = {
  id: '1',
  siteName: 'HOÀNG PHÚC STORE - GIÀY BÓNG ĐÁ CHÍNH HÃNG',
  logo: '/assets/logo.png',
  favicon: '/favicon.ico',
  theme: 'dark',
  currency: 'VND',
  email: 'hotro@hoangphucstore.vn',
  phone: '0901 234 567',
  address: '350 Lê Văn Sỹ, Phường 14, Quận 3, TP. Hồ Chí Minh',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
  instagramUrl: 'https://instagram.com',
  showNewProducts: true,
  showBestSellers: true,
  showSaleProducts: true,
  showNews: true,
  updatedAt: new Date().toISOString()
};

// Seed Users
const salt = bcrypt.genSaltSync(10);
const hashedSuperAdminPassword = bcrypt.hashSync('Admin@123456', salt);
const hashedCustomerPassword = bcrypt.hashSync('User@123456', salt);

const defaultUsers = [
  {
    id: 'usr-superadmin',
    name: 'Quản Trị Viên Tối Cao',
    email: 'admin@footballboots.vn',
    password: hashedSuperAdminPassword,
    phone: '0901234567',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    roleId: 'role-superadmin',
    role: 'SUPERADMIN',
    isVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'usr-customer',
    name: 'Nguyễn Văn Cầu Thủ',
    email: 'customer@footballboots.vn',
    password: hashedCustomerPassword,
    phone: '0987654321',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    roleId: 'role-customer',
    role: 'CUSTOMER',
    isVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const defaultOrders = [
  {
    id: 'ord-1001',
    orderNumber: 'FBS-20260728-1001',
    userId: 'usr-customer',
    customerName: 'Nguyễn Văn Cầu Thủ',
    customerEmail: 'customer@footballboots.vn',
    customerPhone: '0987654321',
    shippingAddress: '350 Lê Văn Sỹ, Phường 14, Quận 3, TP. Hồ Chí Minh',
    status: 'DELIVERED',
    paymentStatus: 'PAID',
    paymentMethod: 'COD',
    subtotal: 2890000,
    discountAmount: 100000,
    shippingFee: 30000,
    totalAmount: 2820000,
    notes: 'Giao hàng buổi chiều giờ hành chính',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ord-1002',
    orderNumber: 'FBS-20260728-1002',
    userId: 'usr-customer',
    customerName: 'Trần Minh Quân',
    customerEmail: 'tmquan@gmail.com',
    customerPhone: '0912345678',
    shippingAddress: '12 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
    status: 'PROCESSING',
    paymentStatus: 'PAID',
    paymentMethod: 'BANK_TRANSFER',
    subtotal: 2990000,
    discountAmount: 0,
    shippingFee: 0,
    totalAmount: 2990000,
    notes: 'Kiểm tra hàng đúng size 42 giúp em',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const defaultOrderItems = [
  {
    id: 'item-1',
    orderId: 'ord-1001',
    productId: 'prod-1',
    productName: 'Nike Mercurial Vapor 16 Pro TF - Blueprint Pack',
    productImage: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
    size: '41',
    color: 'Xanh Neon Volta',
    price: 2890000,
    quantity: 1,
    total: 2890000
  },
  {
    id: 'item-2',
    orderId: 'ord-1002',
    productId: 'prod-2',
    productName: 'Adidas F50 Elite TF - Advancement Pack',
    productImage: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&auto=format&fit=crop&q=80',
    size: '42',
    color: 'Trắng Bạch Kim',
    price: 2990000,
    quantity: 1,
    total: 2990000
  }
];

const defaultReviews = [
  {
    id: 'rev-1',
    userId: 'usr-customer',
    productId: 'prod-1',
    rating: 5,
    comment: 'Giày xịn đét anh em ơi! Đệm Air Zoom nhún sướng chân vô cùng, ôm chân không bị nhấc gót!',
    userName: 'Nguyễn Văn Cầu Thủ',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    isApproved: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  }
];

// Helper to create initial file if missing
export function initDBStore(): DBState {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(DB_PATH)) {
    const initialState: DBState = {
      users: defaultUsers,
      roles: defaultRoles,
      permissions: defaultPermissions,
      categories: defaultCategories,
      brands: defaultBrands,
      products: defaultProducts,
      productImages: defaultProductImages,
      productVariants: [],
      sizes: defaultSizes,
      colors: defaultColors,
      inventory: [],
      orders: defaultOrders,
      orderItems: defaultOrderItems,
      payments: [],
      coupons: defaultCoupons,
      wishlists: [],
      reviews: defaultReviews,
      news: defaultNews,
      newsCategories: defaultNewsCategories,
      banners: defaultBanners,
      cart: [],
      cartItems: [],
      settings: defaultSettings,
      contacts: [],
      notifications: [],
      activityLogs: [],
      addresses: [],
      shippingMethods: defaultShippingMethods,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialState, null, 2), 'utf-8');
    return initialState;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading db.json, re-initializing...', err);
    const initialState: DBState = {
      users: defaultUsers,
      roles: defaultRoles,
      permissions: defaultPermissions,
      categories: defaultCategories,
      brands: defaultBrands,
      products: defaultProducts,
      productImages: defaultProductImages,
      productVariants: [],
      sizes: defaultSizes,
      colors: defaultColors,
      inventory: [],
      orders: defaultOrders,
      orderItems: defaultOrderItems,
      payments: [],
      coupons: defaultCoupons,
      wishlists: [],
      reviews: defaultReviews,
      news: defaultNews,
      newsCategories: defaultNewsCategories,
      banners: defaultBanners,
      cart: [],
      cartItems: [],
      settings: defaultSettings,
      contacts: [],
      notifications: [],
      activityLogs: [],
      addresses: [],
      shippingMethods: defaultShippingMethods,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialState, null, 2), 'utf-8');
    return initialState;
  }
}

export function saveDBStore(data: DBState): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
