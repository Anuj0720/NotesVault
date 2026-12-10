import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import ErrorBoundary from "./components/shared/ErrorBoundary";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SubjectDetailPage from "./pages/SubjectDetailPage";
import MyRequestsPage from "./pages/MyRequestsPage";
import ProfilePage from "./pages/ProfilePage";
import PdfViewerPage from "./pages/PdfViewerPage";
import ComingSoonPage from "./pages/ComingSoonPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminRequestsPage from "./pages/admin/AdminRequestsPage";
import AdminUploadPage from "./pages/admin/AdminUploadPage";
import AdminSubjectsPage from "./pages/admin/AdminSubjectsPage";
import AdminSubjectDetailPage from "./pages/admin/AdminSubjectDetailPage";

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/subject/:id" element={<SubjectDetailPage />} />

            <Route
              path="/my-requests"
              element={
                <ProtectedRoute>
                  <MyRequestsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/notes/:id/view"
              element={
                <ProtectedRoute>
                  <PdfViewerPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/requests"
              element={
                <ProtectedRoute adminOnly>
                  <AdminRequestsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/upload"
              element={
                <ProtectedRoute adminOnly>
                  <AdminUploadPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/subjects"
              element={
                <ProtectedRoute adminOnly>
                  <AdminSubjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/subjects/:id"
              element={
                <ProtectedRoute adminOnly>
                  <AdminSubjectDetailPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<ComingSoonPage title="Page not found" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
