import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SymposiumDataProvider } from './context/SymposiumDataContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';
import { ProtectedUserRoute } from './components/ProtectedUserRoute';
import { IntroPage } from './pages/IntroPage';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { RegisterPage } from './pages/RegisterPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <SymposiumDataProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<IntroPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/auth" element={<Navigate to="/login" replace />} />
              <Route
                path="/symposium"
                element={
                  <ProtectedUserRoute>
                    <HomePage />
                  </ProtectedUserRoute>
                }
              />
              <Route
                path="/symposium/events"
                element={
                  <ProtectedUserRoute>
                    <EventsPage />
                  </ProtectedUserRoute>
                }
              />
              <Route
                path="/symposium/events/:eventId"
                element={
                  <ProtectedUserRoute>
                    <EventDetailPage />
                  </ProtectedUserRoute>
                }
              />
              <Route path="/home" element={<Navigate to="/symposium" replace />} />
              <Route
                path="/register"
                element={
                  <ProtectedUserRoute>
                    <RegisterPage />
                  </ProtectedUserRoute>
                }
              />
              <Route
                path="/confirmation/:registrationId"
                element={
                  <ProtectedUserRoute>
                    <ConfirmationPage />
                  </ProtectedUserRoute>
                }
              />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <AdminDashboardPage />
                  </ProtectedAdminRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </SymposiumDataProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
