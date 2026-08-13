const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('fb_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('fb_token', token);
}

export function removeAuthToken() {
  localStorage.removeItem('fb_token');
  localStorage.removeItem('fb_user');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Đã xảy ra lỗi kết nối API');
    }
    return data;
  }

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Lỗi từ máy chủ (${response.status})`);
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Định dạng phản hồi không hợp lệ');
  }
}

export const api = {
  // Auth
  login: (credentials: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  socialLogin: (payload: { provider: string; name: string; email: string; avatar?: string; phone?: string }) =>
    request<any>('/auth/social', { method: 'POST', body: JSON.stringify(payload) }),
  register: (userData: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getProfile: () => request<any>('/auth/profile'),
  updateProfile: (data: any) => request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Products
  getProducts: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/products${query}`);
  },
  getProductById: (id: string) => request<any>(`/products/${id}`),
  createProduct: (product: any) => request<any>('/products', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id: string, product: any) => request<any>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
  deleteProduct: (id: string) => request<any>(`/products/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => request<any>('/categories'),
  createCategory: (data: any) => request<any>('/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: string, data: any) => request<any>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: string) => request<any>(`/categories/${id}`, { method: 'DELETE' }),

  // Brands
  getBrands: () => request<any>('/brands'),
  createBrand: (data: any) => request<any>('/brands', { method: 'POST', body: JSON.stringify(data) }),
  updateBrand: (id: string, data: any) => request<any>(`/brands/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBrand: (id: string) => request<any>(`/brands/${id}`, { method: 'DELETE' }),

  // Orders
  getOrders: () => request<any>('/orders'),
  getOrderById: (id: string) => request<any>(`/orders/${id}`),
  trackOrder: (query: string) => request<any>(`/orders/track/${encodeURIComponent(query)}`),
  createOrder: (orderData: any) => request<any>('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
  cancelOrder: (id: string, payload?: { email?: string; phone?: string }) => request<any>(`/orders/${id}/cancel`, { method: 'POST', body: payload ? JSON.stringify(payload) : undefined }),
  updateOrderStatus: (id: string, statusData: any) => request<any>(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(statusData) }),
  deleteOrder: (id: string) => request<any>(`/orders/${id}`, { method: 'DELETE' }),

  // Users
  getUsers: () => request<any>('/users'),
  createUser: (data: any) => request<any>('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: string, data: any) => request<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id: string) => request<any>(`/users/${id}`, { method: 'DELETE' }),

  // Coupons
  getCoupons: () => request<any>('/coupons'),
  applyCoupon: (code: string, orderAmount: number) => request<any>('/coupons/apply', { method: 'POST', body: JSON.stringify({ code, orderAmount }) }),
  createCoupon: (data: any) => request<any>('/coupons', { method: 'POST', body: JSON.stringify(data) }),
  deleteCoupon: (id: string) => request<any>(`/coupons/${id}`, { method: 'DELETE' }),

  // Banners
  getBanners: () => request<any>('/banners'),
  getAllBanners: () => request<any>('/banners/all'),
  createBanner: (data: any) => request<any>('/banners', { method: 'POST', body: JSON.stringify(data) }),
  updateBanner: (id: string, data: any) => request<any>(`/banners/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBanner: (id: string) => request<any>(`/banners/${id}`, { method: 'DELETE' }),

  // News
  getNews: () => request<any>('/news'),
  getNewsById: (id: string) => request<any>(`/news/${id}`),
  createNews: (data: any) => request<any>('/news', { method: 'POST', body: JSON.stringify(data) }),
  updateNews: (id: string, data: any) => request<any>(`/news/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteNews: (id: string) => request<any>(`/news/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: (productId?: string) => request<any>(`/reviews${productId ? '?productId=' + productId : ''}`),
  createReview: (data: any) => request<any>('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  deleteReview: (id: string) => request<any>(`/reviews/${id}`, { method: 'DELETE' }),

  // Cart
  getCart: () => request<any>('/cart'),
  addToCart: (item: any) => request<any>('/cart', { method: 'POST', body: JSON.stringify(item) }),
  removeFromCart: (id: string) => request<any>(`/cart/${id}`, { method: 'DELETE' }),

  // Wishlist
  getWishlist: () => request<any>('/wishlist'),
  toggleWishlist: (productId: string) => request<any>('/wishlist/toggle', { method: 'POST', body: JSON.stringify({ productId }) }),

  // Settings
  getSettings: () => request<any>('/settings'),
  updateSettings: (data: any) => request<any>('/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // Dashboard
  getDashboardStats: () => request<any>('/dashboard/stats'),

  // Payments
  getPaymentMethods: () => request<any>('/payments/methods'),
  initPayment: (data: { orderId: string; paymentMethod: string }) => request<any>('/payments/init', { method: 'POST', body: JSON.stringify(data) }),
  verifyPayment: (data: { orderId: string; transactionRef?: string; paymentMethod?: string }) => request<any>('/payments/verify', { method: 'POST', body: JSON.stringify(data) }),

  // Upload
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);

    const token = getAuthToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch('/api/upload/single', {
      method: 'POST',
      headers,
      body: formData
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Lỗi khi tải ảnh lên');
    return data.url;
  }
};
