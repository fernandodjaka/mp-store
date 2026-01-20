import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

// Public pages
import RecaptchaPage from "./components/RecaptchaPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";

// Shared pages (ADMIN & STAFF)
import Dashboard from "./pages/Dashboard.jsx";
import ProductManagement from "./pages/ProductManagement.jsx";
import AvailableProducts from "./pages/AvailableProducts.jsx";
import StockMovementPage from "./pages/StockMovementPage.jsx";
import AnalysisPage from "./pages/AnalysisPage.jsx";
import CategoriesPage from "./pages/CategoriesPage.jsx";
import NotificationsPage from "./pages/NotificationsPage.jsx";
import AccountSettingsPage from "./pages/AccountSettingsPage.jsx";

// Admin only
import UserManagementPage from "./pages/UserManagementPage.jsx";

// Owner
import OwnerDashboard from "./pages/OwnerDashboard.jsx";

// Optional unauthorized page
const UnauthorizedPage = () => (
  <div className="h-screen flex items-center justify-center">
    <h1 className="text-2xl font-bold text-red-500">
      403 | Akses Ditolak
    </h1>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* ================= PUBLIC ROUTES ================= */}
          <Route path="/" element={<RecaptchaPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* ================= ADMIN & STAFF ================= */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/products"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <ProductManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/available-products"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <AvailableProducts />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/stock-in"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <StockMovementPage type="in" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/stock-out"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <StockMovementPage type="out" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <AnalysisPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/account"
            element={
              <ProtectedRoute roles={["admin", "staff"]}>
                <AccountSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* ================= ADMIN ONLY ================= */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["admin"]}>
                <UserManagementPage />
              </ProtectedRoute>
            }
          />

          {/* ================= OWNER ONLY ================= */}
          <Route
            path="/owner-dashboard"
            element={
              <ProtectedRoute roles={["owner"]}>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />

          {/* ================= FALLBACK ================= */}
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="*" element={<h1>404 | Halaman Tidak Ditemukan</h1>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
