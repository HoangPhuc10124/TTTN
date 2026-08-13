import { Router } from 'express';
import { initDBStore, saveDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// GET /api/news (Public listing)
router.get('/', (req, res) => {
  const db = initDBStore();
  const newsList = db.news.map(n => {
    const cat = db.newsCategories.find(nc => nc.id === n.categoryId);
    return {
      ...n,
      categoryName: cat ? cat.name : 'Tin tức'
    };
  });
  newsList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return res.json({ success: true, data: newsList, categories: db.newsCategories });
});

// GET /api/news/:id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  const article = db.news.find(n => n.id === id || n.slug === id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Bài viết không tồn tại' });
  }

  article.viewCount = (article.viewCount || 0) + 1;
  saveDBStore(db);

  const cat = db.newsCategories.find(nc => nc.id === article.categoryId);
  const articleData = {
    ...article,
    categoryName: cat ? cat.name : 'Tin tức'
  };

  return res.json({
    success: true,
    data: articleData,
    article: articleData
  });
});

// POST /api/news (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { title, summary, content, image, categoryId, categoryName, author } = req.body;
  if (!title || !content || !image) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ tiêu đề, nội dung và hình ảnh' });
  }

  const db = initDBStore();
  const slug = title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-') + '-' + Date.now();

  let catId = categoryId;
  if (!catId && categoryName) {
    const existingCat = db.newsCategories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
    if (existingCat) {
      catId = existingCat.id;
    } else {
      catId = 'nc-' + Date.now();
      db.newsCategories.push({ id: catId, name: categoryName, slug: categoryName.toLowerCase().replace(/\s+/g, '-') });
    }
  }

  const newArticle = {
    id: 'news-' + Date.now(),
    title,
    slug,
    summary: summary || title,
    content,
    image,
    categoryId: catId || 'nc-1',
    author: author || 'Hoàng Phúc BTV',
    viewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.news.push(newArticle);
  saveDBStore(db);
  return res.status(201).json({ success: true, message: 'Đăng bài viết mới thành công', article: newArticle });
});

// PUT /api/news/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, summary, content, image, categoryId, categoryName, author } = req.body;
  const db = initDBStore();

  const idx = db.news.findIndex(n => n.id === id || n.slug === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Bài viết không tồn tại' });
  }

  if (title) db.news[idx].title = title;
  if (summary !== undefined) db.news[idx].summary = summary;
  if (content !== undefined) db.news[idx].content = content;
  if (image) db.news[idx].image = image;

  if (categoryId) {
    db.news[idx].categoryId = categoryId;
  } else if (categoryName) {
    const existingCat = db.newsCategories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
    if (existingCat) {
      db.news[idx].categoryId = existingCat.id;
    } else {
      const newCatId = 'nc-' + Date.now();
      db.newsCategories.push({ id: newCatId, name: categoryName, slug: categoryName.toLowerCase().replace(/\s+/g, '-') });
      db.news[idx].categoryId = newCatId;
    }
  }

  if (author) db.news[idx].author = author;
  db.news[idx].updatedAt = new Date().toISOString();

  saveDBStore(db);
  return res.json({ success: true, message: 'Cập nhật bài viết thành công', article: db.news[idx] });
});

// DELETE /api/news/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = initDBStore();

  const initialCount = db.news.length;
  db.news = db.news.filter(n => n.id !== id && n.slug !== id);
  if (db.news.length === initialCount) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết để xóa' });
  }

  saveDBStore(db);
  return res.json({ success: true, message: 'Đã xóa bài viết thành công' });
});

export default router;
