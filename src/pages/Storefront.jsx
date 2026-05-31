import React, { useState, useEffect } from 'react';
import { MOCK_COURSES, getOrders, addOrder, subscribeToOrders, subscribeToCourses } from '../mock/data';
import { useNavigate } from 'react-router-dom';
import CheckoutModal from '../components/CheckoutModal';
import { supabase } from '../supabaseClient';

const Storefront = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState('demo@example.com');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUserEmail(session.user.email);
      } else {
        setCurrentUserEmail('demo@example.com');
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setCurrentUserEmail(session.user.email);
      } else {
        setCurrentUserEmail('demo@example.com');
      }
    });

    setOrders(getOrders());
    const unsubscribe = subscribeToOrders((newOrders) => {
      setOrders(newOrders);
    });

    const unsubscribeCourses = subscribeToCourses((newCourses) => {
      setCourses(newCourses);
    });

    return () => {
      subscription.unsubscribe();
      unsubscribe();
      unsubscribeCourses();
    };
  }, []);

  const handleCourseClick = (course, e) => {
    e.preventDefault();
    const order = orders.find(o => o.courseId === course.id && o.user === currentUserEmail);
    if (order) {
      if (order.status === 'Đã duyệt') {
        navigate(`/courses?id=${course.id}`);
      } else {
        alert('Khóa học đang chờ duyệt thanh toán. Bạn vui lòng sang mục "Duyệt đơn (Admin)" ở menu bên trái để duyệt đơn hàng này!');
      }
    } else {
      setSelectedCourse(course);
      setIsCheckoutOpen(true);
    }
  };

  const handleConfirmPurchase = (course) => {
    addOrder(course);
    setIsCheckoutOpen(false);
    alert('Đăng ký mua khóa học thành công! Đơn hàng của bạn đang ở trạng thái "Chờ duyệt". Bạn hãy click vào mục "Duyệt đơn (Admin)" ở menu bên trái để duyệt đơn hàng.');
  };

  // count purchased approved courses
  const approvedCoursesCount = orders.filter(o => o.user === currentUserEmail && o.status === 'Đã duyệt').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Welcome Card */}
        <div className="glass p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-32 h-32 bg-neonBlue/10 rounded-full blur-3xl group-hover:bg-neonBlue/20 transition-all"></div>
          <h2 className="text-2xl font-bold text-white mb-2">Xin chào, SaDoMa Designer! 👋</h2>
          <p className="text-gray-400 text-sm mb-6">Tiếp tục hành trình học tập của bạn hôm nay.</p>
          
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <span className="text-neonBlue">📚</span>
              <span className="text-sm font-medium text-gray-300">{approvedCoursesCount} khoá đã kích hoạt</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-neonPurple">⚡</span>
              <span className="text-sm font-medium text-gray-300">1 ngày liên tiếp</span>
            </div>
          </div>
        </div>

        {/* Level Card */}
        <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs text-gray-400 mb-1">Cấp độ của bạn</p>
              <h2 className="text-2xl font-bold text-white">Level {approvedCoursesCount > 0 ? 2 : 1}</h2>
            </div>
            <span className="px-3 py-1 rounded bg-white/5 text-xs text-gray-300 border border-white/10">Free</span>
          </div>

          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-2">
              <span>{approvedCoursesCount * 100} XP</span>
              <span>200 XP</span>
            </div>
            <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-neonBlue shadow-[0_0_10px_rgba(0,243,255,0.8)] rounded-full transition-all duration-500"
                style={{ width: `${Math.min((approvedCoursesCount * 100 / 200) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500">
              {approvedCoursesCount >= 2 ? 'Chúc mừng bạn đã đạt Level tối đa!' : `Cần thêm ${200 - approvedCoursesCount * 100} XP để lên Level kế tiếp`}
            </p>
          </div>
        </div>
      </div>

      {/* Courses Section */}
      <div>
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <span className="text-neonBlue">✨</span> KHOÁ HỌC MỚI NHẤT
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => {
            const order = orders.find(o => o.courseId === course.id && o.user === currentUserEmail);
            const statusText = order ? order.status : null;

            return (
              <a 
                href="#" 
                onClick={(e) => handleCourseClick(course, e)} 
                key={course.id} 
                className="block group"
              >
                <div className="glass rounded-2xl overflow-hidden border border-white/5 transition-all duration-300 hover:border-white/20 hover:shadow-2xl hover:shadow-neonBlue/10 flex flex-col h-full bg-black/20">
                  
                  {/* Thumbnail */}
                  <div className="aspect-video relative overflow-hidden bg-black/60 p-2">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                    
                    {/* Status Tag */}
                    <div className="absolute top-4 left-4 z-20 flex gap-2">
                      {statusText === 'Đã duyệt' ? (
                        <span className="px-2 py-1 rounded text-[10px] font-bold bg-green-500 text-white uppercase shadow-sm">
                          ĐÃ KÍCH HOẠT
                        </span>
                      ) : statusText === 'Chờ duyệt' ? (
                        <span className="px-2 py-1 rounded text-[10px] font-bold bg-amber-500 text-white uppercase shadow-sm">
                          CHỜ DUYỆT
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded text-[10px] font-bold bg-neonPurple text-white uppercase shadow-sm">
                          CHƯA ĐĂNG KÝ
                        </span>
                      )}
                    </div>
                    
                    <img 
                      src={course.image} 
                      alt={course.title} 
                      className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-700"
                    />
                    
                    <div className="absolute bottom-4 left-4 z-20 flex gap-2">
                      {course.tags.map(tag => (
                        <span key={tag} className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-black/60 text-neonBlue border border-neonBlue/30 backdrop-blur-md">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-base font-bold text-white mb-2 group-hover:text-neonBlue transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-gray-400 line-clamp-2 mb-6">
                      {course.description}
                    </p>
                    
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-neonBlue">
                          {course.price.toLocaleString('vi-VN')}đ
                        </span>
                        <span className="text-xs text-gray-500 line-through">
                          {(course.price * 5).toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                      
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all
                        ${statusText === 'Đã duyệt' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : statusText === 'Chờ duyệt'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-neonBlue/10 text-neonBlue border-neonBlue/20 group-hover:bg-neonBlue group-hover:text-black'
                        }
                      `}>
                        {statusText === 'Đã duyệt' ? 'Vào học ngay' : statusText === 'Chờ duyệt' ? 'Chờ Admin duyệt' : 'Đăng ký ngay'}
                      </span>
                    </div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Quick Access Section Placeholder */}
      <div>
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
          TRUY CẬP NHANH
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Tài liệu hướng dẫn', icon: '📄' },
            { label: 'Cộng đồng Discord', icon: '💬' },
            { label: 'Lịch khai giảng', icon: '📅' },
            { label: 'Hỗ trợ kỹ thuật', icon: '🛠️' },
          ].map((item, i) => (
             <div key={i} className="glass p-4 rounded-xl border border-white/5 flex items-center gap-4 hover:bg-white/5 transition-colors cursor-pointer">
               <div className="w-10 h-10 rounded bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
                 {item.icon}
               </div>
               <div className="text-sm font-medium text-gray-300">{item.label}</div>
             </div>
          ))}
        </div>
      </div>

      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        course={selectedCourse}
        onConfirm={handleConfirmPurchase}
      />

    </div>
  );
};

export default Storefront;
