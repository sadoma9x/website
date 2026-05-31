import React, { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus, subscribeToOrders } from '../mock/data';
import { Check, Clock, ShieldCheck, Search } from 'lucide-react';
import { supabase } from '../supabaseClient';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(session?.user?.email === 'sadoma9x@gmail.com');
      setCheckingAuth(false);
    });

    // Listen to session changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(session?.user?.email === 'sadoma9x@gmail.com');
    });

    // Initial fetch
    setOrders(getOrders());
    // Subscribe to changes
    const unsubscribe = subscribeToOrders((newOrders) => {
      setOrders(newOrders);
    });

    return () => {
      subscription.unsubscribe();
      unsubscribe();
    };
  }, []);

  const handleApprove = (orderId) => {
    updateOrderStatus(orderId, 'Đã duyệt');
  };

  if (checkingAuth) {
    return (
      <div className="text-white p-8 text-center glass rounded-xl border border-white/5 max-w-md mx-auto my-12">
        <p className="text-gray-400">Đang kiểm tra quyền truy cập Admin...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="glass p-8 rounded-2xl border border-red-500/20 text-center max-w-md mx-auto my-12 bg-black/40">
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShieldCheck size={32} className="text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-red-400 mb-2">Quyền truy cập bị từ chối</h2>
        <p className="text-gray-400 text-sm mb-6">
          Trang này chỉ dành riêng cho tài khoản Quản trị viên của hệ thống (sadoma9x@gmail.com).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neonBlue to-neonPurple inline-block mb-2 flex items-center gap-2">
            <ShieldCheck size={32} className="text-neonBlue" />
            Quản lý Đơn hàng
          </h1>
          <p className="text-gray-400">Xem và duyệt các giao dịch chuyển khoản thủ công từ học viên.</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="Tìm mã đơn, email..." 
            className="w-64 bg-black/40 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm text-gray-200 focus:outline-none focus:border-neonBlue transition-all"
          />
        </div>
      </div>

      <div className="glass rounded-xl border border-white/5 overflow-hidden shadow-2xl bg-black/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5 text-gray-300 text-sm">
                <th className="p-4 font-semibold whitespace-nowrap">Mã Đơn</th>
                <th className="p-4 font-semibold whitespace-nowrap">Học viên</th>
                <th className="p-4 font-semibold">Tên Khoá Học</th>
                <th className="p-4 font-semibold whitespace-nowrap">Ngày đặt</th>
                <th className="p-4 font-semibold whitespace-nowrap">Trạng thái</th>
                <th className="p-4 font-semibold text-right whitespace-nowrap">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Clock size={40} className="mb-3 opacity-20" />
                      <p>Chưa có đơn hàng nào.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4 font-mono text-sm text-neonBlue">{order.id}</td>
                    <td className="p-4 text-gray-300 text-sm">{order.user}</td>
                    <td className="p-4 font-medium text-white text-sm">{order.courseTitle}</td>
                    <td className="p-4 text-sm text-gray-400">
                      {new Date(order.date).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border
                        \${order.status === 'Đã duyệt' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }
                      `}>
                        {order.status === 'Đã duyệt' ? <Check size={12} /> : <Clock size={12} />}
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {order.status !== 'Đã duyệt' ? (
                        <button 
                          onClick={() => handleApprove(order.id)}
                          className="px-4 py-1.5 bg-neonBlue/10 hover:bg-neonBlue/20 text-neonBlue border border-neonBlue/30 rounded-lg text-sm font-bold transition-all shadow-[0_0_10px_rgba(0,243,255,0.1)] hover:shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:scale-105"
                        >
                          Duyệt đơn
                        </button>
                      ) : (
                        <span className="text-gray-500 text-sm px-4 py-1.5 flex items-center justify-end gap-1">
                          <Check size={14} className="text-green-500/50" /> Đã mở khoá
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
