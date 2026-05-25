import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminPage from './pages/AdminPage';
import AffiliateRedirect from './pages/AffiliateRedirect';

// Protected route pour affiliés
const UserRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return user ? children : <Navigate to="/login" replace />;
};

// Protected route pour admins
const AdminRoute = ({ children }) => {
  const { admin, loading } = useAuth();
  if (loading) return <Loader />;
  return admin ? children : <Navigate to="/admin/login" replace />;
};

const Loader = () => (
  <div className="min-h-screen hero-bg flex items-center justify-center">
    <div className="text-center">
      <p className="font-serif text-2xl tracking-widest text-gold mb-4">RIDIX ÉLIXIR</p>
      <div className="loader-ring w-8 h-8 mx-auto"/>
    </div>
  </div>
);

function AppRoutes() {
  const { user, admin } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/ref/:code" element={<AffiliateRedirect />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/dashboard" element={<UserRoute><DashboardPage /></UserRoute>} />
      <Route path="/admin/login" element={admin ? <Navigate to="/admin" replace /> : <AdminLoginPage />} />
      <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#161616',
              border: '1px solid rgba(212,175,55,0.25)',
              color: '#FAFAF8',
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '15px',
            },
            success: {
              iconTheme: { primary: '#D4AF37', secondary: '#0A0A0A' }
            },
            error: {
              iconTheme: { primary: '#F87171', secondary: '#0A0A0A' }
            }
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
