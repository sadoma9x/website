import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import Storefront from './pages/Storefront';
import AdminOrders from './pages/AdminOrders';
import CourseLesson from './pages/CourseLesson';
import AdminCourses from './pages/AdminCourses';

const Settings = () => <div className="text-white p-4">Settings Placeholder</div>;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Storefront />} />
          <Route path="courses" element={<CourseLesson />} />
          <Route path="admin/orders" element={<AdminOrders />} />
          <Route path="admin/courses" element={<AdminCourses />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App;
