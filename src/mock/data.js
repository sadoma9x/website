import { supabase } from '../supabaseClient';

export let MOCK_COURSES = [];
let courseSubscribers = [];

export const fetchCoursesAndLessons = async () => {
  try {
    // Fetch courses
    const { data: coursesData, error: coursesError } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: true });
    
    if (coursesError) throw coursesError;

    // Fetch lessons
    const { data: lessonsData, error: lessonsError } = await supabase
      .from('lessons')
      .select('*')
      .order('order_index', { ascending: true });

    if (lessonsError) throw lessonsError;

    // Assemble lessons into courses
    const assembledCourses = (coursesData || []).map(course => {
      const courseLessons = (lessonsData || [])
        .filter(lesson => lesson.course_id === course.id)
        .map(lesson => ({
          id: lesson.id,
          title: lesson.title,
          duration: lesson.duration,
          videoUrl: lesson.video_url,
          orderIndex: lesson.order_index
        }));

      return {
        id: course.id,
        title: course.title,
        description: course.description || '',
        price: Number(course.price) || 0,
        image: course.image || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800',
        tags: course.tags || [],
        lessons: courseLessons
      };
    });

    MOCK_COURSES = assembledCourses;
    notifyCourseSubscribers();
  } catch (err) {
    console.error("Error fetching courses and lessons:", err.message);
  }
};

// Initial fetch
fetchCoursesAndLessons();

// Subscribe to Postgres Realtime changes for courses & lessons
supabase
  .channel('public:courses')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, () => {
    fetchCoursesAndLessons();
  })
  .subscribe();

supabase
  .channel('public:lessons')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'lessons' }, () => {
    fetchCoursesAndLessons();
  })
  .subscribe();

export const subscribeToCourses = (callback) => {
  courseSubscribers.push(callback);
  callback([...MOCK_COURSES]);
  return () => {
    courseSubscribers = courseSubscribers.filter(cb => cb !== callback);
  };
};

const notifyCourseSubscribers = () => {
  courseSubscribers.forEach(cb => cb([...MOCK_COURSES]));
};

// Course CRUD Operations
export const addSupabaseCourse = async (course) => {
  try {
    const { error } = await supabase
      .from('courses')
      .insert([{
        id: course.id || `course-${Math.floor(Math.random() * 100000)}`,
        title: course.title,
        description: course.description,
        price: course.price,
        image: course.image,
        tags: course.tags || []
      }]);
    if (error) throw error;
    await fetchCoursesAndLessons();
  } catch (err) {
    console.error("Error adding course to Supabase:", err.message);
    throw err;
  }
};

export const updateSupabaseCourse = async (courseId, courseData) => {
  try {
    const { error } = await supabase
      .from('courses')
      .update({
        title: courseData.title,
        description: courseData.description,
        price: courseData.price,
        image: courseData.image,
        tags: courseData.tags || []
      })
      .eq('id', courseId);
    if (error) throw error;
    await fetchCoursesAndLessons();
  } catch (err) {
    console.error("Error updating course in Supabase:", err.message);
    throw err;
  }
};

export const deleteSupabaseCourse = async (courseId) => {
  try {
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', courseId);
    if (error) throw error;
    await fetchCoursesAndLessons();
  } catch (err) {
    console.error("Error deleting course from Supabase:", err.message);
    throw err;
  }
};

// Lesson CRUD Operations
export const addSupabaseLesson = async (lesson) => {
  try {
    const { error } = await supabase
      .from('lessons')
      .insert([{
        id: lesson.id || `lesson-${Math.floor(Math.random() * 100000)}`,
        course_id: lesson.courseId,
        title: lesson.title,
        duration: lesson.duration || '10:00',
        video_url: lesson.videoUrl,
        order_index: lesson.orderIndex || 0
      }]);
    if (error) throw error;
    await fetchCoursesAndLessons();
  } catch (err) {
    console.error("Error adding lesson to Supabase:", err.message);
    throw err;
  }
};

export const updateSupabaseLesson = async (lessonId, lessonData) => {
  try {
    const { error } = await supabase
      .from('lessons')
      .update({
        title: lessonData.title,
        duration: lessonData.duration,
        video_url: lessonData.videoUrl,
        order_index: lessonData.orderIndex
      })
      .eq('id', lessonId);
    if (error) throw error;
    await fetchCoursesAndLessons();
  } catch (err) {
    console.error("Error updating lesson in Supabase:", err.message);
    throw err;
  }
};

export const deleteSupabaseLesson = async (lessonId) => {
  try {
    const { error } = await supabase
      .from('lessons')
      .delete()
      .eq('id', lessonId);
    if (error) throw error;
    await fetchCoursesAndLessons();
  } catch (err) {
    console.error("Error deleting lesson from Supabase:", err.message);
    throw err;
  }
};

// Orders CRUD Operations
let cacheOrders = [];
let orderSubscribers = [];

export const fetchOrders = async () => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    
    cacheOrders = (data || []).map(item => ({
      id: item.id,
      courseId: item.course_id,
      courseTitle: item.course_title,
      price: item.price,
      date: item.created_at,
      status: item.status,
      user: item.user_email
    }));
    
    notifySubscribers();
  } catch (err) {
    console.error("Error fetching orders:", err.message);
  }
};

// Fetch orders immediately
fetchOrders();

// Subscribe to Postgres Realtime changes for orders
supabase
  .channel('public:orders')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
    fetchOrders();
  })
  .subscribe();

export const getOrders = () => [...cacheOrders];

export const addOrder = async (course) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    const userEmail = user?.email || 'demo@example.com';
    
    const newOrder = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      course_id: course.id,
      course_title: course.title,
      price: course.price,
      status: 'Chờ duyệt',
      user_email: userEmail
    };

    const { error } = await supabase
      .from('orders')
      .insert([newOrder]);
      
    if (error) throw error;
    await fetchOrders();
  } catch (err) {
    console.error("Error adding order:", err.message);
    throw err;
  }
};

export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);
      
    if (error) throw error;
    await fetchOrders();
  } catch (err) {
    console.error("Error updating order status:", err.message);
    throw err;
  }
};

export const subscribeToOrders = (callback) => {
  orderSubscribers.push(callback);
  callback([...cacheOrders]);
  return () => {
    orderSubscribers = orderSubscribers.filter(cb => cb !== callback);
  };
};

const notifySubscribers = () => {
  orderSubscribers.forEach(cb => cb([...cacheOrders]));
};
