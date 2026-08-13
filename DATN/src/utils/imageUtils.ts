import type { SyntheticEvent } from 'react';

export const DEFAULT_NEWS_IMAGE = 'https://images.unsplash.com/photo-1511886929837-354d827aae26?w=800&auto=format&fit=crop&q=80';
export const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80';

export const FALLBACK_SVG_DATA = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="100%" height="100%" fill="%230f172a"/><path d="M250 160 L350 160 L380 240 L220 240 Z" fill="%231e293b" stroke="%2310b981" stroke-width="3"/><text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" fill="%2310b981" font-size="20" font-family="sans-serif" font-weight="900">HOÀNG PHÚC STORE</text><text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="13" font-family="sans-serif">GIÀY BÓNG ĐÁ CHÍNH HÃNG</text></svg>';

export const handleImageError = (e: SyntheticEvent<HTMLImageElement, Event>, fallbackUrl: string = DEFAULT_NEWS_IMAGE) => {
  const target = e.currentTarget;
  if (target.src !== FALLBACK_SVG_DATA && target.src !== fallbackUrl) {
    target.src = fallbackUrl;
  } else {
    target.src = FALLBACK_SVG_DATA;
  }
};
