// All page URLs in one place.
// Use these instead of typing "/products" by hand, so a typo can't break a link.
//
//   <Link to={PATHS.products}>Shop</Link>
//   <Link to={PATHS.product(item._id)}>View</Link>

export const PATHS = {
  // Storefront (anyone can visit)
  home: "/",
  products: "/products",
  product: (id: string) => `/products/${id}`,
  categories: "/categories",
  category: (id: string) => `/categories/${id}`,
  cart: "/cart",

  // Checkout and orders (logged-in customers only)
  checkout: "/checkout",
  orders: "/orders",
  account: "/account", // profile, saved addresses, password
  order: (id: string) => `/orders/${id}`,
  khaltiReturn: "/payment/khalti/return", // Khalti sends customers back here
  paybridgeReturn: "/payment/paybridge/return", // PayBridgeNP sends customers back here

  // Auth (only for logged-out visitors)
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email", // also used as /verify-email/:token
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password", // also used as /reset-password/:token

  // Admin (only for admins)
  admin: "/admin",
  adminCategories: "/admin/categories",
  adminProducts: "/admin/products",
  adminOrders: "/admin/orders",
  adminReviews: "/admin/reviews",
  adminCustomers: "/admin/customers",
  adminOrder: (id: string) => `/admin/orders/${id}`,
} as const;