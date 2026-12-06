import { useEffect, useState } from 'react';

type Snapshot = { id: string; data?: { stock?: number; sizes?: Record<string, number> } };

export function useSizeStock(id: string | undefined, size: string) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  useEffect(() => {
    setSnapshot(null);
    if (!id) return;
    let controller: AbortController;
    async function read() {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch('/api/products/' + encodeURIComponent(id!) + '/stock', {
          cache: 'no-store', signal: request.signal
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!request.signal.aborted) setSnapshot({ id: id!, data });
      } catch {
        if (!request.signal.aborted) setSnapshot({ id: id! });
      }
    }
    read();
    window.addEventListener('focus', read);
    return () => { controller?.abort(); window.removeEventListener('focus', read); };
  }, [id]);

  const current = snapshot?.id === id ? snapshot : null;
  const data = current?.data;
  const value = data?.sizes ? data.sizes[size] : data?.stock;
  const limit = Number.isInteger(value) && value! >= 0 ? value! : 0;
  const label = !current ? 'Đang kiểm tra tồn kho…' : !data ? 'Chưa đọc được tồn kho. Vui lòng tải lại.'
    : data.sizes && value === undefined ? 'Size này chưa hỗ trợ đặt hàng.'
    : limit === 0 ? 'Size này đã hết hàng.' : `Còn ${limit} đôi trong kho`;
  return { limit, label };
}
