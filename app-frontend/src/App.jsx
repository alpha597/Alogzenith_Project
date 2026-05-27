import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Home         from './pages/home';
import Courses      from './pages/courses';
import CourseDashboard from './pages/allCourses';
import AuthFormPage from './pages/authPage';

// Protected route wrapper — redirects to /login if not authenticated
const Protected = ({ children }) => {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  const { isLoggedIn } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={isLoggedIn ? <Navigate to="/" replace /> : <AuthFormPage />} />

      {/* Protected */}
      <Route path="/" element={<Protected><Home /></Protected>} />
      <Route path="/dashboard" element={<Protected><CourseDashboard /></Protected>} />
      <Route path="/course/:courseId" element={<Protected><Courses /></Protected>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
