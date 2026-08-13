import React, { useState, useEffect } from 'react';
import { ShoppingCart, Eye, Trash2, CheckCircle2, Truck, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { Order } from '../../types';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getOrders();
      if (res.success) setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.updateOrderStatus(id, { status });
      loadOrders();
      if (selectedOrder) {
        setSelectedOrder({ ...selectedOrder, status: status as any });
      }
    } catch (err: any) {
      alert(err.message || 'Lỗi khi cập nhật trạng thái đơn hàng');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy / xóa đơn hàng này?')) return;
    try {
      await api.deleteOrder(id);
      loadOrders();
      setSelectedOrder(null);
    } catch (err: any) {
      alert(err.message || 'Lỗi khi xóa đơn hàng');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black uppercase text-white font-mono tracking-tight">
          QUẢN LÝ ĐƠN HÀNG GIÀY BÓNG ĐÁ ({orders.length})
        </h1>
        <p className="text-xs text-slate-400">Xem danh sách người mua, trạng thái xử lý, vận chuyển và hoàn tất</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-4">Mã Đơn Hàng</th>
                <th className="p-4">Khách Hàng</th>
                <th className="p-4">Số Điện Thoại</th>
                <th className="p-4">Tổng Tiền</th>
                <th className="p-4">Thanh Toán</th>
                <th className="p-4">Trạng Thái</th>
                <th className="p-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-mono font-bold text-emerald-400">#{o.code || o.id}</td>
                  <td className="p-4 font-bold text-white uppercase">{o.customerName}</td>
                  <td className="p-4 text-slate-300">{o.customerPhone}</td>
                  <td className="p-4 font-black text-white">{o.totalAmount.toLocaleString('vi-VN')} đ</td>
                  <td className="p-4 uppercase text-[10px] text-slate-400 font-bold">{o.paymentMethod}</td>
                  <td className="p-4">
                    <select
                      value={o.status}
                      onChange={e => handleUpdateStatus(o.id, e.target.value)}
                      className="bg-slate-950 text-emerald-400 font-bold text-[10px] px-2.5 py-1 rounded-xl border border-slate-800 outline-none uppercase"
                    >
                      <option value="PENDING">ĐANG CHỜ XỬ LÝ</option>
                      <option value="PROCESSING">ĐANG ĐÓNG GÓI</option>
                      <option value="SHIPPED">ĐÃ GIAO CHO VẬN CHUYỂN</option>
                      <option value="DELIVERED">ĐÃ GIAO THÀNH CÔNG</option>
                      <option value="CANCELLED">ĐÃ HỦY ĐƠN</option>
                    </select>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => setSelectedOrder(o)} className="p-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg">
                      <Eye size={14} />
                    </button>
                    <button onClick={() => handleDelete(o.id)} className="p-2 bg-slate-800 hover:bg-rose-500/20 text-rose-400 rounded-lg">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white space-y-4 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setSelectedOrder(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">✕</button>

            <h3 className="text-lg font-black uppercase text-white font-mono border-b border-slate-800 pb-2">
              CHI TIẾT ĐƠN HÀNG #{selectedOrder.code || selectedOrder.id}
            </h3>

            <div className="space-y-2 text-xs text-slate-300">
              <p>Khách hàng: <strong className="text-white uppercase">{selectedOrder.customerName}</strong></p>
              <p>SĐT: <strong className="text-emerald-400">{selectedOrder.customerPhone}</strong></p>
              <p>Email: <strong className="text-slate-200">{selectedOrder.customerEmail}</strong></p>
              <p>Địa chỉ giao hàng: <strong className="text-slate-200">{selectedOrder.shippingAddress}</strong></p>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-3">
              <h4 className="font-bold text-xs uppercase text-slate-400">Danh sách giày trong đơn:</h4>
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <img src={item.productImage} alt={item.productName} className="w-10 h-10 object-cover rounded-lg bg-slate-900" />
                  <div className="flex-1">
                    <p className="font-bold text-white uppercase">{item.productName}</p>
                    <p className="text-[10px] text-slate-400">Size {item.size} x {item.quantity}</p>
                  </div>
                  <span className="font-bold text-emerald-400">{item.productPrice.toLocaleString('vi-VN')} đ</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-3 flex justify-between items-center text-xs">
              <span className="text-slate-400">Tổng thanh toán:</span>
              <span className="text-lg font-black text-emerald-400">{selectedOrder.totalAmount.toLocaleString('vi-VN')} đ</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
