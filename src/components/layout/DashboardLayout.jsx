import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  FolderOpen,
  Users,
  FileText,
  Trophy,
  Calendar,
  CreditCard,
  LogOut,
  Bell, 
  Search,
  MessageCircle,
  Menu,
  X,
  ShieldCheck
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import AuthModal from '../AuthModal';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Fetch initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen to changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const navItems = [
    { name: 'Tổng quan', path: '/', icon: LayoutDashboard },
    { name: 'Khoá học', path: '/courses', icon: BookOpen },
    { name: 'Duyệt đơn (Admin)', path: '/admin/orders', icon: ShieldCheck, isAdmin: true },
    { name: 'Quản lý khoá học (Admin)', path: '/admin/courses', icon: BookOpen, isAdmin: true },
    { name: 'Tài nguyên', path: '/resources', icon: FolderOpen },
    { name: 'Cộng đồng', path: '/community', icon: Users },
    { name: 'Blog', path: '/blog', icon: FileText },
    { name: 'Bảng xếp hạng', path: '/leaderboard', icon: Trophy },
    { name: 'Sự kiện', path: '/events', icon: Calendar },
    { name: 'Gói đăng ký', path: '/subscription', icon: CreditCard },
  ];

  return (
    <div className="flex h-screen bg-darkBg text-gray-100 overflow-hidden font-sans">
      
      {/* Sidebar */}
      <aside 
        className={`${sidebarOpen ? 'w-[260px]' : 'w-20'} 
        transition-all duration-300 ease-in-out flex flex-col glass border-r border-white/5 relative z-20 shrink-0`}
      >
        {/* Academy Header */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded overflow-hidden">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" alt="Academy Logo" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">Minh AI</span>
                <span className="text-xs text-neonBlue">Academy</span>
              </div>
            </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-1 rounded-md hover:bg-white/10 transition-colors text-gray-400 hover:text-neonBlue ${!sidebarOpen && 'mx-auto'}`}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isUserAdmin = user && user.email === 'sadoma9x@gmail.com';
            if (item.isAdmin && !isUserAdmin) return null;

            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center ${sidebarOpen ? 'px-3' : 'justify-center'} py-2.5 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-neonBlue/10 text-neonBlue font-medium' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }
                `}
                title={!sidebarOpen ? item.name : ''}
              >
                <item.icon size={20} className={`\${isActive ? 'text-neonBlue' : 'text-gray-400 group-hover:text-white'} transition-colors`} />
                {sidebarOpen && <span className="ml-3 text-sm">{item.name}</span>}
              </Link>
            )
          })}

          {/* Consultation Banner */}
          {sidebarOpen && (
            <div className="mt-6 p-4 rounded-xl border border-neonPurple/20 bg-gradient-to-b from-neonPurple/5 to-transparent">
              <div className="flex items-center gap-2 text-neonPurple font-medium text-sm mb-2">
                <span>✨</span> Cần tư vấn?
              </div>
              <p className="text-xs text-gray-400 mb-3 leading-relaxed">
                Tư vấn khoá học phù hợp nhu cầu của bạn
              </p>
              <button className="w-full py-2 rounded-lg bg-neonPurple hover:bg-neonPurple/80 text-white text-sm font-bold transition-all">
                Liên hệ tư vấn
              </button>
            </div>
          )}
        </nav>

        {/* Footer Profile area */}
        <div className="border-t border-white/5 p-4 flex flex-col gap-3">
          {sidebarOpen && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-neonBlue flex items-center gap-1"><span>⚡</span> Level 1</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-white/10 text-gray-300">{user ? 'Học viên' : 'Khách'}</span>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            {user ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-neonBlue flex items-center justify-center text-black font-bold text-sm shrink-0">
                    {user.email.slice(0, 2).toUpperCase()}
                  </div>
                  {sidebarOpen && (
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-white truncate">{user.email.split('@')[0]}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                  )}
                </div>
                
                {sidebarOpen && (
                  <button 
                    onClick={() => supabase.auth.signOut()}
                    className="text-gray-400 hover:text-white p-1 rounded transition-colors" 
                    title="Đăng xuất"
                  >
                    <LogOut size={16} />
                  </button>
                )}
              </>
            ) : (
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="w-full flex items-center gap-3 py-2 px-3 rounded-lg bg-neonBlue/10 hover:bg-neonBlue/20 border border-neonBlue/20 text-neonBlue text-sm font-bold transition-all justify-center"
              >
                Đăng Nhập / Đăng Ký
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-10 overflow-hidden bg-black/40">
        
        {/* Top Notification Banner */}
        <div className="w-full bg-black/60 border-b border-white/5 py-1.5 px-4 flex justify-center items-center text-xs text-gray-300">
          <Bell size={12} className="text-neonPurple mr-2" />
          <span className="mr-1">Minh AI vừa cập nhật:</span>
          <span className="text-neonPurple font-medium bg-neonPurple/10 px-2 py-0.5 rounded mr-2 text-[10px]">Khoá học mới 🔥</span>
          <span>Lộ trình xây dựng Website All in One bằng AI Agent</span>
        </div>

        {/* Top Header */}
        <header className="h-[72px] glass border-b border-white/5 flex items-center justify-between px-8 z-10">
          
          <div className="flex flex-col justify-center">
            <h1 className="text-xl font-bold text-white">Tổng quan</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Chào mừng bạn trở lại, {user ? user.email.split('@')[0] : 'Khách'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Tìm kiếm..." 
                className="w-64 bg-black/40 border border-white/10 rounded-lg py-2 pl-10 pr-12 text-sm text-gray-200 focus:outline-none focus:border-neonBlue transition-all"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-gray-400 font-mono">⌘K</span>
              </div>
            </div>

            <button className="relative p-2 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white">
              <Bell size={20} />
            </button>
            
            <div className="w-9 h-9 rounded-full bg-neonBlue flex items-center justify-center text-black font-bold text-sm cursor-pointer hover:ring-2 ring-neonBlue/50 transition-all">
              {user ? user.email.slice(0, 2).toUpperCase() : '??'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          {/* Subtle background glow effect */}
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-neonBlue/5 rounded-full blur-[120px] pointer-events-none"></div>
          
          <div className="relative z-10 h-full max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>

        {/* Floating Chat Button */}
        <button className="absolute bottom-8 right-8 w-14 h-14 bg-neonPurple rounded-full flex items-center justify-center text-white shadow-neon-purple hover:scale-110 transition-transform z-50">
          <MessageCircle size={24} />
        </button>

      </main>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

    </div>
  );
};

export default DashboardLayout;
