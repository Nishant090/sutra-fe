import { Navigate, Outlet, Route, Routes } from "react-router";

import { useAuthStore } from "../features/auth/store/auth.store";
import { ROLE_HOME } from "../features/auth/constants";
import { PATHS } from "./paths";

// Layouts
import StoreLayout from "../layouts/store/StoreLayout";
import AdminLayout from "../layouts/admin/AdminLayout";

// Storefront pages
import HomePage from "../pages/user/HomePage";
import ProductsCatalogPage from "../pages/store/ProductsCatalogPage";
import ProductDetailPage from "../pages/store/ProductDetailPage";
import CategoriesCatalogPage from "../pages/store/CategoriesCatalogPage";
import CategoryDetailPage from "../pages/store/CategoryDetailPage";
import CartPage from "../pages/store/CartPage";
import CheckoutPage from "../pages/store/CheckoutPage";
import OrdersPage from "../pages/store/OrdersPage";
import AccountPage from "../pages/store/AccountPage";
import OrderDetailPage from "../pages/store/OrderDetailPage";
import KhaltiReturnPage from "../pages/store/KhaltiReturnPage";
import PaybridgeReturnPage from "../pages/store/PaybridgeReturnPage";

// Auth pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import VerifyEmail from "../pages/auth/VerifyEmail";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";

// Admin pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import CategoriesPage from "../pages/admin/CategoriesPage";
import ProductsPage from "../pages/admin/ProductsPage";
import AdminOrdersPage from "../pages/admin/AdminOrdersPage";
import AdminOrderDetailPage from "../pages/admin/AdminOrderDetailPage";
import AdminReviewsPage from "../pages/admin/AdminReviewsPage";
import AdminCustomersPage from "../pages/admin/AdminCustomersPage";

/* ------------------------------------------------------------------
   Route guards
   A guard decides if a visitor may see the pages inside it.
   It renders <Outlet /> (the child pages) or redirects somewhere else.
------------------------------------------------------------------- */

// Only logged-out visitors (login, register).
// A logged-in user is sent to their own home instead.
function GuestOnly() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return <p className="p-8 text-center">Checking session...</p>;
  }

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return <Outlet />;
}

// Only logged-in customers (checkout and orders)
function LoggedInOnly() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return <p className="p-8 text-center">Checking session...</p>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={PATHS.login} replace />;
  }

  return <Outlet />;
}

// Only admins
function AdminOnly() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return <p className="p-8 text-center">Checking session...</p>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={PATHS.login} replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to={PATHS.home} replace />;
  }

  return <Outlet />;
}

/* ------------------------------------------------------------------
   All routes
   1. Storefront  -> anyone
   2. Auth        -> logged-out visitors only (+ email verification, open to all)
   3. Admin       -> admins only
------------------------------------------------------------------- */
export default function AppRoutes() {
  return (
    <Routes>
      {/* 1. Storefront (public) */}
      <Route element={<StoreLayout />}>
        <Route path={PATHS.home} element={<HomePage />} />
        <Route path={PATHS.products} element={<ProductsCatalogPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path={PATHS.categories} element={<CategoriesCatalogPage />} />
        <Route path="/categories/:id" element={<CategoryDetailPage />} />
        <Route path={PATHS.cart} element={<CartPage />} />

        {/* Logged-in customers only */}
        <Route element={<LoggedInOnly />}>
          <Route path={PATHS.checkout} element={<CheckoutPage />} />
          <Route path={PATHS.orders} element={<OrdersPage />} />
          <Route path={PATHS.account} element={<AccountPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailPage />} />
          <Route path={PATHS.khaltiReturn} element={<KhaltiReturnPage />} />
          <Route
            path={PATHS.paybridgeReturn}
            element={<PaybridgeReturnPage />}
          />
        </Route>
      </Route>

      {/* 2. Login and registration */}
      <Route element={<GuestOnly />}>
        <Route path={PATHS.login} element={<Login />} />
        <Route path={PATHS.register} element={<Register />} />
        <Route path={PATHS.forgotPassword} element={<ForgotPassword />} />
      </Route>

      {/* Email verification: open to everyone, because the link comes from an email */}
      <Route path={PATHS.verifyEmail} element={<VerifyEmail />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />

      {/* Reset link from the email. Works whether or not you are logged in. */}
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* 3. Admin pages */}
      <Route element={<AdminOnly />}>
        <Route element={<AdminLayout />}>
          <Route path={PATHS.admin} element={<AdminDashboard />} />
          <Route path={PATHS.adminCategories} element={<CategoriesPage />} />
          <Route path={PATHS.adminProducts} element={<ProductsPage />} />
          <Route path={PATHS.adminOrders} element={<AdminOrdersPage />} />
          <Route path={PATHS.adminReviews} element={<AdminReviewsPage />} />
          <Route path={PATHS.adminCustomers} element={<AdminCustomersPage />} />
          <Route
            path="/admin/orders/:orderId"
            element={<AdminOrderDetailPage />}
          />
        </Route>
      </Route>

      {/* Unknown URLs go home */}
      <Route path="*" element={<Navigate to={PATHS.home} replace />} />
    </Routes>
  );
}