import React, { useState, useEffect } from 'react';
import { 
  subscribeToCourses, 
  addSupabaseCourse, 
  updateSupabaseCourse, 
  deleteSupabaseCourse,
  addSupabaseLesson,
  updateSupabaseLesson,
  deleteSupabaseLesson
} from '../mock/data';
import { supabase } from '../supabaseClient';
import { BookOpen, Plus, Edit2, Trash2, Video, ListPlus, X, Save, Clock, Film } from 'lucide-react';

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  
  // Modals state
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [selectedCourseForLessons, setSelectedCourseForLessons] = useState(null);

  // Course Form State
  const [courseId, setCourseId] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [coursePrice, setCoursePrice] = useState('');
  const [courseImage, setCourseImage] = useState('');
  const [courseTags, setCourseTags] = useState('');

  // Lesson Form State
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonOrderIndex, setLessonOrderIndex] = useState(0);

  useEffect(() => {
    // Check Admin rights
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(session?.user?.email === 'sadoma9x@gmail.com');
      setCheckingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(session?.user?.email === 'sadoma9x@gmail.com');
    });

    // Subscribe to courses data
    const unsubscribe = subscribeToCourses((newCourses) => {
      setCourses(newCourses);
      // Keep selected course data updated
      if (selectedCourseForLessons) {
        const updated = newCourses.find(c => c.id === selectedCourseForLessons.id);
        setSelectedCourseForLessons(updated || null);
      }
    });

    return () => {
      subscription.unsubscribe();
      unsubscribe();
    };
  }, [selectedCourseForLessons]);

  const handleOpenAddCourse = () => {
    setEditingCourse(null);
    setCourseId('');
    setCourseTitle('');
    setCourseDescription('');
    setCoursePrice('');
    setCourseImage('');
    setCourseTags('');
    setIsCourseModalOpen(true);
  };

  const handleOpenEditCourse = (course) => {
    setEditingCourse(course);
    setCourseId(course.id);
    setCourseTitle(course.title);
    setCourseDescription(course.description);
    setCoursePrice(course.price.toString());
    setCourseImage(course.image);
    setCourseTags(course.tags.join(', '));
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    const tagsArray = courseTags.split(',').map(t => t.trim()).filter(Boolean);
    const courseData = {
      id: courseId.trim() || `c-${Math.floor(Math.random() * 10000)}`,
      title: courseTitle,
      description: courseDescription,
      price: Number(coursePrice) || 0,
      image: courseImage.trim() || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800',
      tags: tagsArray
    };

    try {
      if (editingCourse) {
        await updateSupabaseCourse(editingCourse.id, courseData);
      } else {
        await addSupabaseCourse(courseData);
      }
      setIsCourseModalOpen(false);
    } catch (err) {
      alert("Lỗi khi lưu khóa học: " + err.message);
    }
  };

  const handleDeleteCourse = async (id) => {
    if (confirm("Bạn có chắc chắn muốn xóa khóa học này và tất cả bài giảng liên quan?")) {
      try {
        await deleteSupabaseCourse(id);
        if (selectedCourseForLessons?.id === id) {
          setSelectedCourseForLessons(null);
        }
      } catch (err) {
        alert("Lỗi khi xóa khóa học: " + err.message);
      }
    }
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!selectedCourseForLessons) return;

    const lessonData = {
      courseId: selectedCourseForLessons.id,
      title: lessonTitle,
      duration: lessonDuration || '15:00',
      videoUrl: lessonVideoUrl.trim() || 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      orderIndex: Number(lessonOrderIndex) || 0
    };

    try {
      await addSupabaseLesson(lessonData);
      setIsLessonModalOpen(false);
      // reset form
      setLessonTitle('');
      setLessonDuration('');
      setLessonVideoUrl('');
      setLessonOrderIndex(selectedCourseForLessons.lessons.length + 1);
    } catch (err) {
      alert("Lỗi khi lưu bài giảng: " + err.message);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (confirm("Bạn muốn xóa bài giảng này?")) {
      try {
        await deleteSupabaseLesson(lessonId);
      } catch (err) {
        alert("Lỗi khi xóa bài giảng: " + err.message);
      }
    }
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
          <BookOpen size={32} className="text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-red-400 mb-2">Quyền truy cập bị từ chối</h2>
        <p className="text-gray-400 text-sm mb-6">
          Trang này chỉ dành riêng cho tài khoản Quản trị viên của hệ thống (sadoma9x@gmail.com).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neonBlue to-neonPurple inline-block mb-2 flex items-center gap-2">
            <BookOpen size={32} className="text-neonBlue" />
            Quản lý Khóa học & Bài giảng
          </h1>
          <p className="text-gray-400">Thêm, sửa, xóa các khóa học và bài giảng lưu trữ trên Supabase.</p>
        </div>
        <button 
          onClick={handleOpenAddCourse}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-neonBlue to-neonPurple hover:shadow-neon-blue rounded-xl text-white font-bold transition-all hover:scale-105"
        >
          <Plus size={18} /> Thêm khóa học
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Course List Dashboard */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <span>📚</span> Danh sách Khóa học ({courses.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map(course => (
              <div key={course.id} className="glass p-4 rounded-xl border border-white/5 bg-black/20 flex flex-col justify-between group">
                <div>
                  <img src={course.image} alt={course.title} className="w-full aspect-video object-cover rounded-lg mb-3 border border-white/5" />
                  <h3 className="font-bold text-white line-clamp-1 group-hover:text-neonBlue transition-colors">{course.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 mb-2 font-mono">ID: {course.id}</p>
                  <p className="text-xs text-gray-400 line-clamp-2 mb-3 h-8">{course.description}</p>
                  <p className="text-sm font-bold text-neonBlue mb-4">{course.price.toLocaleString('vi-VN')}đ</p>
                </div>
                
                <div className="flex gap-2 border-t border-white/5 pt-3">
                  <button 
                    onClick={() => {
                      setSelectedCourseForLessons(course);
                      setLessonTitle('');
                      setLessonDuration('');
                      setLessonVideoUrl('');
                      setLessonOrderIndex(course.lessons.length + 1);
                    }}
                    className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold transition-all flex items-center justify-center gap-1 border border-white/5"
                  >
                    <Video size={14} /> Bài giảng ({course.lessons.length})
                  </button>
                  <button 
                    onClick={() => handleOpenEditCourse(course)}
                    className="p-2 rounded-lg bg-neonBlue/10 hover:bg-neonBlue/20 text-neonBlue text-xs transition-all border border-neonBlue/20"
                    title="Sửa khóa học"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={() => handleDeleteCourse(course.id)}
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs transition-all border border-red-500/20"
                    title="Xóa khóa học"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lessons List on Sidebar */}
        <div className="glass p-5 rounded-2xl border border-white/5 bg-black/40 flex flex-col h-fit">
          {selectedCourseForLessons ? (
            <>
              <div className="flex justify-between items-start border-b border-white/5 pb-4 mb-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-neonBlue bg-neonBlue/10 px-2 py-0.5 rounded border border-neonBlue/20">ĐANG CHỌN</span>
                  <h3 className="font-bold text-white mt-2 line-clamp-2">{selectedCourseForLessons.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedCourseForLessons(null)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex justify-between items-center mb-3">
                <span className="text-xs text-gray-400">Danh sách bài giảng ({selectedCourseForLessons.lessons.length})</span>
                <button 
                  onClick={() => setIsLessonModalOpen(true)}
                  className="text-xs text-neonBlue hover:text-neonBlue/80 font-bold flex items-center gap-1 bg-neonBlue/10 px-2.5 py-1 rounded-lg border border-neonBlue/20 transition-all"
                >
                  <Plus size={12} /> Thêm bài
                </button>
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {selectedCourseForLessons.lessons.length === 0 ? (
                  <p className="text-xs text-gray-500 text-center py-6">Khóa học chưa có bài giảng nào.</p>
                ) : (
                  selectedCourseForLessons.lessons.map(lesson => (
                    <div key={lesson.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-start justify-between gap-3 group">
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{lesson.title}</h4>
                        <div className="flex items-center gap-3 text-[10px] text-gray-500 mt-1">
                          <span className="flex items-center gap-0.5"><Clock size={10} /> {lesson.duration}</span>
                          <span className="truncate flex items-center gap-0.5"><Film size={10} /> {lesson.videoUrl.slice(0, 20)}...</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteLesson(lesson.id)}
                        className="text-gray-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Xóa bài"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <Video size={20} className="text-gray-400" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Quản lý Bài Giảng</h3>
              <p className="text-xs text-gray-500 max-w-[200px] mx-auto leading-relaxed">
                Chọn nút "Bài giảng" trên bất kỳ khóa học nào để bắt đầu xem và thêm bớt các video bài học.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Course Modal Form */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-white/5">
              <h2 className="text-xl font-bold text-white">
                {editingCourse ? 'Chỉnh Sửa Khóa Học' : 'Thêm Khóa Học Mới'}
              </h2>
              <button onClick={() => setIsCourseModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>

            <form onSubmit={handleSaveCourse} className="p-6 space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Mã Khóa học</label>
                  <input 
                    type="text" 
                    required
                    disabled={!!editingCourse}
                    placeholder="c4" 
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-neonBlue disabled:opacity-50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tên Khóa học</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Tên khóa học..." 
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Mô tả ngắn</label>
                <textarea 
                  required
                  placeholder="Mô tả khóa học..." 
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-neonBlue h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Giá tiền (VND)</label>
                  <input 
                    type="number" 
                    required
                    placeholder="100000" 
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Từ khóa (Tags, phân tách bằng dấu phẩy)</label>
                  <input 
                    type="text" 
                    placeholder="React, Design, AI" 
                    value={courseTags}
                    onChange={(e) => setCourseTags(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Link Ảnh Banner</label>
                <input 
                  type="text" 
                  placeholder="https://images.unsplash.com/..." 
                  value={courseImage}
                  onChange={(e) => setCourseImage(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-bold border border-white/5"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-neonBlue to-neonPurple text-white text-sm font-bold flex items-center gap-1.5"
                >
                  <Save size={16} /> Lưu khóa học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Modal Form */}
      {isLessonModalOpen && selectedCourseForLessons && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-white/5">
              <h2 className="text-xl font-bold text-white">Thêm Bài Giảng Mới</h2>
              <button onClick={() => setIsLessonModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>

            <form onSubmit={handleSaveLesson} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tên bài giảng</label>
                <input 
                  type="text" 
                  required
                  placeholder="Bài 1: Giới thiệu..." 
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Thời lượng (mút:giây)</label>
                  <input 
                    type="text" 
                    required
                    placeholder="15:30" 
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Thứ tự hiển thị (Order Index)</label>
                  <input 
                    type="number" 
                    required
                    placeholder="1" 
                    value={lessonOrderIndex}
                    onChange={(e) => setLessonOrderIndex(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Link Video Embed (Ví dụ: YouTube Embed URL)</label>
                <input 
                  type="text" 
                  required
                  placeholder="https://www.youtube.com/embed/..." 
                  value={lessonVideoUrl}
                  onChange={(e) => setLessonVideoUrl(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-sm text-gray-200 focus:outline-none focus:border-neonBlue"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => setIsLessonModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-bold border border-white/5"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-neonBlue to-neonPurple text-white text-sm font-bold flex items-center gap-1.5"
                >
                  <Plus size={16} /> Thêm bài
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourses;
