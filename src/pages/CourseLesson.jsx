import React, { useState, useEffect } from 'react';
import { getOrders, MOCK_COURSES, subscribeToOrders, subscribeToCourses } from '../mock/data';
import { Lock, PlayCircle, CheckCircle2, ChevronLeft, LayoutList } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const CourseLesson = () => {
  const [courses, setCourses] = useState([]);
  const [purchasedCourses, setPurchasedCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [currentUserEmail, setCurrentUserEmail] = useState('demo@example.com');
  
  // Fake state to simulate completing lessons
  const [completedLessons, setCompletedLessons] = useState(['l1']);

  useEffect(() => {
    // Listen to session changes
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

    const handleUpdate = () => {
      const orders = getOrders();
      const approvedCourseIds = orders
        .filter(o => o.user === currentUserEmail && o.status === 'Đã duyệt')
        .map(o => o.courseId);
      setPurchasedCourses(approvedCourseIds);
    };

    // Initial fetch
    handleUpdate();

    // Subscribe to changes
    const unsubscribe = subscribeToOrders(handleUpdate);

    // Subscribe to courses dynamic data
    const unsubscribeCourses = subscribeToCourses((newCourses) => {
      setCourses(newCourses);
      
      // Determine initial course if not selected
      const searchParams = new URLSearchParams(window.location.search);
      const courseIdParam = searchParams.get('id');
      
      if (newCourses.length > 0) {
        const initialCourse = courseIdParam 
          ? newCourses.find(c => c.id === courseIdParam) || newCourses[0]
          : newCourses[0];
        
        setSelectedCourse(initialCourse);
        if (initialCourse.lessons && initialCourse.lessons.length > 0) {
          setActiveLesson(initialCourse.lessons[0]);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
      unsubscribe();
      unsubscribeCourses();
    };
  }, [window.location.search, currentUserEmail]);

  const hasAccess = selectedCourse ? purchasedCourses.includes(selectedCourse.id) : false;

  // Handle course switching (for demo purposes)
  const handleCourseSwitch = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    setSelectedCourse(course);
    if (course.lessons && course.lessons.length > 0) {
      setActiveLesson(course.lessons[0]);
    }
  };

  const markLessonComplete = (lessonId) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons([...completedLessons, lessonId]);
    }
  };

  if (!selectedCourse) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] animate-in fade-in max-w-7xl mx-auto">
      
      {/* Top Header for Course */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/" className="text-gray-400 hover:text-neonBlue flex items-center gap-1 text-sm mb-2 transition-colors">
            <ChevronLeft size={16} /> Quay lại Tổng quan
          </Link>
          <h1 className="text-2xl font-bold text-white">{selectedCourse.title}</h1>
        </div>
        
        {/* Simple Course Selector for Demo */}
        <select 
          className="bg-black/50 border border-white/10 text-white rounded-lg p-2 text-sm focus:outline-none focus:border-neonBlue"
          value={selectedCourse.id}
          onChange={(e) => handleCourseSwitch(e.target.value)}
        >
          {courses.map(c => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        
        {/* Main Video Area (Left) */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="glass rounded-2xl overflow-hidden border border-white/5 flex flex-col h-full bg-black/40">
            
            {/* Video Player Box */}
            <div className="w-full aspect-video bg-black relative flex items-center justify-center shrink-0 border-b border-white/5">
              {hasAccess ? (
                activeLesson ? (
                  <iframe 
                    className="w-full h-full"
                    src={activeLesson.videoUrl} 
                    title="YouTube video player" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    allowFullScreen>
                  </iframe>
                ) : (
                  <div className="text-gray-500">Chưa chọn bài học</div>
                )
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md z-10 animate-in zoom-in-95">
                  <div className="w-20 h-20 mb-4 bg-black/50 rounded-full flex items-center justify-center border border-neonPurple/30 shadow-[0_0_30px_rgba(188,19,254,0.3)]">
                    <Lock size={40} className="text-neonPurple" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-2">Khoá học đã bị khoá</h2>
                  <p className="text-gray-400 max-w-md text-center text-sm mb-6">
                    Bạn cần đăng ký hoặc chờ Admin duyệt để có thể xem được nội dung bài giảng này.
                  </p>
                  <Link 
                    to="/"
                    className="px-6 py-2.5 bg-neonPurple hover:bg-neonPurple/80 text-white font-medium rounded-lg transition-all shadow-neon-purple"
                  >
                    Đăng ký ngay
                  </Link>
                </div>
              )}
            </div>

            {/* Lesson Details */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <h2 className="text-xl font-bold text-white mb-2">
                {activeLesson?.title || "Tổng quan khoá học"}
              </h2>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                {selectedCourse.description}
              </p>
              
              {hasAccess && activeLesson && (
                <button 
                  onClick={() => markLessonComplete(activeLesson.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                    \${completedLessons.includes(activeLesson.id) 
                      ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                      : 'bg-neonBlue/10 text-neonBlue border border-neonBlue/20 hover:bg-neonBlue/20'
                    }
                  `}
                >
                  <CheckCircle2 size={18} />
                  {completedLessons.includes(activeLesson.id) ? 'Đã hoàn thành bài học' : 'Đánh dấu hoàn thành'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Lessons List (Right Sidebar) */}
        <div className="w-full lg:w-96 flex flex-col min-h-0">
          <div className="glass rounded-2xl border border-white/5 flex flex-col h-full overflow-hidden bg-black/40">
            
            <div className="p-5 border-b border-white/5 bg-white/5">
              <h3 className="font-bold text-white flex items-center gap-2">
                <LayoutList size={20} className="text-neonBlue" />
                Nội dung khoá học
              </h3>
              
              {/* Progress Bar */}
              {hasAccess && selectedCourse.lessons && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Tiến độ học tập</span>
                    <span>{completedLessons.length}/{selectedCourse.lessons.length} bài</span>
                  </div>
                  <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-neonBlue transition-all duration-500 shadow-[0_0_10px_rgba(0,243,255,0.8)]"
                      style={{ width: `\${(completedLessons.length / selectedCourse.lessons.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
              {selectedCourse.lessons ? (
                selectedCourse.lessons.map((lesson, index) => {
                  const isActive = activeLesson?.id === lesson.id;
                  const isCompleted = completedLessons.includes(lesson.id);
                  
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        if (hasAccess) setActiveLesson(lesson);
                      }}
                      className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-3 group
                        \${isActive ? 'bg-white/10 border border-white/10' : 'hover:bg-white/5 border border-transparent'}
                        \${!hasAccess && 'opacity-60 cursor-not-allowed'}
                      `}
                    >
                      <div className={`mt-0.5 shrink-0
                        \${isCompleted && hasAccess ? 'text-green-400' : ''}
                        \${isActive && !isCompleted ? 'text-neonBlue' : ''}
                        \${!isActive && !isCompleted && hasAccess ? 'text-gray-500 group-hover:text-gray-300' : ''}
                        \${!hasAccess ? 'text-gray-600' : ''}
                      `}>
                        {!hasAccess ? (
                          <Lock size={18} />
                        ) : isCompleted ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <PlayCircle size={18} />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className={`text-sm font-medium line-clamp-2 leading-tight mb-1
                          \${isActive ? 'text-white' : 'text-gray-300 group-hover:text-white'}
                        `}>
                          {lesson.title}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-gray-500">
                          <span className="bg-black/50 px-1.5 py-0.5 rounded border border-white/5">
                            {lesson.duration}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-4 text-center text-sm text-gray-500">
                  Chưa có dữ liệu bài giảng.
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default CourseLesson;
