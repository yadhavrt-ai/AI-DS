import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { SymposiumDataProvider } from './context/SymposiumDataContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedUserRoute } from './components/ProtectedUserRoute';
import { IntroPage } from './pages/IntroPage';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';

const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const EventDetailPage = lazy(() =>
  import('./pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const MyRegistrationsPage = lazy(() =>
  import('./pages/MyRegistrationsPage').then((m) => ({ default: m.MyRegistrationsPage }))
);
const ConfirmationPage = lazy(() =>
  import('./pages/ConfirmationPage').then((m) => ({ default: m.ConfirmationPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const RouteLoader: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#02040a] text-white">
    <Loader2 className="h-7 w-7 animate-spin text-cyan-300" />
  </div>
);

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <SymposiumDataProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteLoader />}>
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
                  path="/my-registrations"
                  element={
                    <ProtectedUserRoute>
                      <MyRegistrationsPage />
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
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </SymposiumDataProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
