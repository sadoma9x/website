import React from 'react';
import { X, CheckCircle, QrCode } from 'lucide-react';

const CheckoutModal = ({ isOpen, onClose, course, onConfirm }) => {
  if (!isOpen || !course) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="w-full max-w-md glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-white/5">
          <h2 className="text-xl font-bold text-white">Thanh toán khóa học</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="flex items-center space-x-4 p-3 bg-white/5 rounded-lg border border-white/5">
            <img 
              src={course.image} 
              alt={course.title} 
              className="w-16 h-16 object-cover rounded-md"
            />
            <div>
              <h3 className="font-medium text-white line-clamp-1">{course.title}</h3>
              <p className="text-neonBlue font-bold">{course.price.toLocaleString('vi-VN')}đ</p>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-gray-300 text-center">
              Vui lòng chuyển khoản đúng số tiền bằng cách quét mã QR hoặc chuyển khoản thủ công bên dưới.
            </p>
            
            <div className="flex justify-center">
              <div className="p-4 bg-white rounded-xl shadow-neon-blue relative group">
                <QrCode size={150} className="text-black" />
                <div className="absolute inset-0 bg-neonBlue/10 rounded-xl group-hover:bg-transparent transition-colors"></div>
              </div>
            </div>

            <div className="bg-black/30 p-4 rounded-lg border border-white/5 text-sm">
              <p className="text-gray-400 mb-1">Cú pháp chuyển khoản (Bắt buộc):</p>
              <div className="font-mono text-neonPurple font-bold bg-black/50 p-2 rounded text-center select-all">
                MUA {course.id} demo@example.com
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-white/5 bg-black/20">
          <button 
            onClick={() => onConfirm(course)}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-neonBlue to-neonPurple text-white font-bold hover:shadow-neon-blue hover:scale-[1.02] transition-all flex justify-center items-center gap-2"
          >
            <CheckCircle size={18} />
            Tôi đã chuyển khoản thành công
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
