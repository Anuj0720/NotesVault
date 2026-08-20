import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import ErrorBoundary from "./components/shared/ErrorBoundary";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SubjectDetailPage from "./pages/SubjectDetailPage";
import MyRequestsPage from "./pages/MyRequestsPage";
import PdfViewerPage from "./pages/PdfViewerPage";
import ComingSoonPage from "./pages/ComingSoonPage";

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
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
              path="/notes/:id/view"
              element={
                <ProtectedRoute>
                  <PdfViewerPage />
                </ProtectedRoute>
              }
            />

            {/* Built in Day 7-8 */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <ComingSoonPage title="Admin dashboard" />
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
