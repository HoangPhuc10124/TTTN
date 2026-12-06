import { Router } from 'express';
import { readStock } from '../services/cartStock';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/:id/stock', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const product = initDBStore().products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
  try { return res.json(await readStock(product)); }
  catch { return res.status(503).json({ message: 'Chưa đọc được tồn kho' }); }
});

// GET /api/products (Public with Search, Filter, Pagination, Sort)
router.get('/', (req, res) => {
  const db = initDBStore();
  let products = [...db.products];

  const { search, category, brand, isNew, isSale, isBest, minPrice, maxPrice, sort, page = '1', limit = '12' } = req.query;

  // Search filter
  if (search) {
    const q = (search as string).toLowerCase().trim();
    products = products.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q)
    );
  }

  // Category filter (slug or id)
  if (category && category !== 'all') {
    const cat = db.categories.find(c => c.id === category || c.slug === category);
    if (cat) {
      products = products.filter(p => p.categoryId === cat.id);
    }
  }

  // Brand filter (slug or id)
  if (brand && brand !== 'all') {
    const b = db.brands.find(br => br.id === brand || br.slug === brand || br.name.toLowerCase() === (brand as string).toLowerCase());
    if (b) {
      products = products.filter(p => p.brandId === b.id);
    }
  }

  // Feature filters
  if (isNew === 'true') products = products.filter(p => p.isNew);
  if (isSale === 'true') products = products.filter(p => p.isSale);
  if (isBest === 'true') products = products.filter(p => p.isBest);

  // Price filters
  if (minPrice) {
    const min = Number(minPrice);
    if (!isNaN(min)) products = products.filter(p => (p.salePrice || p.price) >= min);
  }
  if (maxPrice) {
    const max = Number(maxPrice);
    if (!isNaN(max)) products = products.filter(p => (p.salePrice || p.price) <= max);
  }

  // Sorting
  if (sort === 'price-asc') {
    products.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
  } else if (sort === 'price-desc') {
    products.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
  } else if (sort === 'name-asc') {
    products.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'rating') {
    products.sort((a, b) => b.rating - a.rating);
  } else {
    // default newest
    products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Attach primary images, category name, brand name
  const enrichedProducts = products.map(p => {
    const categoryObj = db.categories.find(c => c.id === p.categoryId);
    const brandObj = db.brands.find(b => b.id === p.brandId);
    const productImgs = db.productImages.filter(img => img.productId === p.id);
    const primaryImg = productImgs.find(img => img.isPrimary) || productImgs[0];
    const primaryUrl = p.primaryImage || (primaryImg ? primaryImg.url : 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80');

    return {
      ...p,
      stock: p.stock !== undefined ? Number(p.stock) : 20,
      categoryName: categoryObj ? categoryObj.name : '',
      brandName: brandObj ? brandObj.name : '',
      primaryImage: primaryUrl,
      images: productImgs.length > 0 ? productImgs.map(img => img.url) : [primaryUrl],
    };
  });

  // Pagination
  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 12;
  const totalItems = enrichedProducts.length;
  const totalPages = Math.ceil(totalItems / limitNum);
  const startIndex = (pageNum - 1) * limitNum;
  const paginatedProducts = enrichedProducts.slice(startIndex, startIndex + limitNum);

  return res.json({
    success: true,
    data: paginatedProducts,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalItems,
      totalPages,
    }
  });
});

// GET /api/products/:id (Public - Detail by ID or Slug)
router.get('/:id', (req, res) => {
  const db = initDBStore();
  const { id } = req.params;

  const product = db.products.find(p => p.id === id || p.slug === id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
  }

  const categoryObj = db.categories.find(c => c.id === product.categoryId);
  const brandObj = db.brands.find(b => b.id === product.brandId);
  const images = db.productImages.filter(img => img.productId === product.id);
  const reviews = db.reviews.filter(r => r.productId === product.id && r.isApproved);

  // Get related products from same category or brand
  const related = db.products
    .filter(p => p.id !== product.id && (p.categoryId === product.categoryId || p.brandId === product.brandId))
    .slice(0, 4)
    .map(p => {
      const pImgs = db.productImages.filter(i => i.productId === p.id);
      return {
        ...p,
        primaryImage: pImgs[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'
      };
    });

  const primaryImgUrl = product.primaryImage || images.find(i => i.isPrimary)?.url || images[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80';

  return res.json({
    success: true,
    product: {
      ...product,
      stock: product.stock !== undefined ? Number(product.stock) : 20,
      categoryName: categoryObj?.name || '',
      brandName: brandObj?.name || '',
      primaryImage: primaryImgUrl,
      images: images.length > 0 ? images.map(i => i.url) : [primaryImgUrl],
      sizes: db.sizes,
      colors: db.colors,
      reviews,
      relatedProducts: related
    }
  });
});

// POST /api/products (Admin Only)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { name, categoryId, brandId, price, salePrice, description, specifications, isNew, isSale, isBest, images, primaryImage } = req.body;

  if (!name || !categoryId || !brandId || !price) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ tên, danh mục, thương hiệu và giá sản phẩm' });
  }

  const db = initDBStore();
  const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-') + '-' + Date.now();
  const sku = 'FB-' + Math.floor(100000 + Math.random() * 900000);

  const mainImage = primaryImage || (Array.isArray(images) && images[0]) || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80';

  const newProduct = {
    id: 'prod-' + Date.now(),
    name,
    slug,
    sku,
    categoryId,
    brandId,
    price: Number(price),
    salePrice: salePrice ? Number(salePrice) : null,
    isNew: isNew ?? true,
    isSale: isSale ?? (salePrice ? true : false),
    isBest: isBest ?? false,
    primaryImage: mainImage,
    description: description || '',
    specifications: typeof specifications === 'string' ? specifications : JSON.stringify(specifications || {}),
    rating: 5.0,
    reviewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.products.push(newProduct);

  // Add images
  const imgList: string[] = Array.isArray(images) && images.length > 0
    ? images
    : [mainImage];

  imgList.forEach((imgUrl, idx) => {
    db.productImages.push({
      id: 'img-' + Date.now() + '-' + idx,
      productId: newProduct.id,
      url: imgUrl,
      isPrimary: idx === 0,
      sortOrder: idx
    });
  });

  saveDBStore(db);
  return res.status(201).json({
    success: true,
    message: 'Tạo sản phẩm mới thành công!',
    product: {
      ...newProduct,
      primaryImage: mainImage,
      images: imgList
    }
  });
});

// PUT /api/products/:id (Admin Only)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  const idx = db.products.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm cần sửa' });
  }

  const { name, categoryId, brandId, price, salePrice, description, specifications, isNew, isSale, isBest, images, primaryImage } = req.body;

  if (name) db.products[idx].name = name;
  if (categoryId) db.products[idx].categoryId = categoryId;
  if (brandId) db.products[idx].brandId = brandId;
  if (price !== undefined) db.products[idx].price = Number(price);
  if (salePrice !== undefined) db.products[idx].salePrice = salePrice ? Number(salePrice) : null;
  if (description !== undefined) db.products[idx].description = description;
  if (specifications !== undefined) db.products[idx].specifications = typeof specifications === 'string' ? specifications : JSON.stringify(specifications);
  if (isNew !== undefined) db.products[idx].isNew = isNew;
  if (isSale !== undefined) db.products[idx].isSale = isSale;
  if (isBest !== undefined) db.products[idx].isBest = isBest;

  // Update primary image on product directly if provided
  if (primaryImage) {
    db.products[idx].primaryImage = primaryImage;
  }

  db.products[idx].updatedAt = new Date().toISOString();

  // Update images if provided (either images array or primaryImage)
  const imgList: string[] | null = (Array.isArray(images) && images.length > 0)
    ? images
    : (primaryImage ? [primaryImage] : null);

  if (imgList) {
    if (!primaryImage) {
      db.products[idx].primaryImage = imgList[0];
    }
    db.productImages = db.productImages.filter(img => img.productId !== id);
    imgList.forEach((imgUrl, imgIdx) => {
      db.productImages.push({
        id: 'img-' + Date.now() + '-' + imgIdx,
        productId: id,
        url: imgUrl,
        isPrimary: imgIdx === 0,
        sortOrder: imgIdx
      });
    });
  }

  saveDBStore(db);

  const updatedImgList = db.productImages.filter(img => img.productId === id).map(img => img.url);

  return res.json({
    success: true,
    message: 'Cập nhật sản phẩm thành công!',
    product: {
      ...db.products[idx],
      primaryImage: db.products[idx].primaryImage || updatedImgList[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
      images: updatedImgList.length > 0 ? updatedImgList : [db.products[idx].primaryImage]
    }
  });
});

// DELETE /api/products/:id (Admin Only)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  const idx = db.products.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
  }

  db.products.splice(idx, 1);
  db.productImages = db.productImages.filter(img => img.productId !== id);
  db.reviews = db.reviews.filter(r => r.productId !== id);

  saveDBStore(db);
  return res.json({ success: true, message: 'Xóa sản phẩm thành công' });
});

export default router;
