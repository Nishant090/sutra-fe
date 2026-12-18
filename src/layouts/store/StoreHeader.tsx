import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import { PATHS } from "../../routes/paths";
import { logoutUser } from "../../features/auth/api/auth.api";
import { useAuthStore } from "../../features/auth/store/auth.store";
import { getCategories } from "../../features/categories/api/category.api";
import { useCartStore } from "../../features/cart/store/cart.store";
import type { Category } from "../../features/categories/types/category.type";

const NAV_LINKS = [
  { to: PATHS.home, label: "Home", end: true },
  { to: PATHS.products, label: "Products", end: false },
];

export default function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const cart = useCartStore((state) => state.cart);

  const cartCount =
    cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

  useEffect(() => {
    let ignore = false;

    async function loadNavCategories() {
      try {
        const list = await getCategories();
        if (!ignore) {
          setCategories(list);
        }
      } catch {
        // Silently ignore in header; /categories page handles full error states
      }
    }

    void loadNavCategories();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (user) {
      void useCartStore.getState().fetchCart().catch(() => { });
    } else {
      useCartStore.getState().resetCart();
    }
  }, [user]);

  useEffect(() => {
    if (!categoriesOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setCategoriesOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setCategoriesOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [categoriesOpen]);

  async function handleLogout() {
    try {
      // Clear the cookies on the server first
      await logoutUser();
    } finally {
      // Then clear the saved user in the browser
      logout();
      useCartStore.getState().resetCart();
      setMenuOpen(false);
    }
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm transition-colors ${isActive
      ? "bg-primary-light/70 font-semibold text-primary"
      : "text-text-secondary hover:bg-slate-100/70 hover:text-text-primary"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur-xs">
      {/* Subtle announcement bar */}
      <div className="bg-primary px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-primary-light">
        New Season 2026 · Thoughtfully Crafted Fashion Essentials
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
        {/* Brand wordmark */}
        <Link to={PATHS.home} className="group flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-display text-base font-semibold text-white transition-transform duration-300 group-hover:scale-105">
            S
          </span>
          <span className="font-display text-2xl font-semibold uppercase tracking-[0.16em] text-text-primary">
            Sutra
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={linkClass}
            >
              {link.label}
            </NavLink>
          ))}

          {/* Categories link + quick dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => {
              if (categories.length > 0) setCategoriesOpen(true);
            }}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <div className="flex items-center">
              <NavLink to={PATHS.categories} className={linkClass}>
                Categories
              </NavLink>

              {categories.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCategoriesOpen((open) => !open)}
                  aria-label="Toggle categories menu"
                  aria-expanded={categoriesOpen}
                  className="-ml-1.5 flex size-7 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-slate-100 hover:text-text-primary"
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${categoriesOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>
              )}
            </div>

            {categoriesOpen && categories.length > 0 && (
              <div className="absolute left-0 top-full pt-2">
                <div className="w-64 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-lg shadow-slate-900/10">
                  <div className="max-h-72 space-y-0.5 overflow-y-auto">
                    {categories.slice(0, 8).map((category) => (
                      <Link
                        key={category._id}
                        to={PATHS.category(category._id)}
                        onClick={() => setCategoriesOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-text-primary transition-colors hover:bg-primary-light/70 hover:text-primary"
                      >
                        {category.imageUrl ? (
                          <img
                            src={category.imageUrl}
                            alt=""
                            className="size-7 shrink-0 rounded-lg border border-border object-cover"
                          />
                        ) : (
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-light text-xs font-semibold text-primary">
                            {category.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <span className="truncate font-medium">
                          {category.name}
                        </span>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-1.5 border-t border-border pt-1.5">
                    <Link
                      to={PATHS.categories}
                      onClick={() => setCategoriesOpen(false)}
                      className="block rounded-xl px-3 py-2 text-center text-xs font-semibold text-primary transition-colors hover:bg-primary-light/70"
                    >
                      View all categories
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Desktop account area */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            to={PATHS.cart}
            aria-label={`Shopping bag with ${cartCount} items`}
            className="relative flex size-10 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-background hover:text-primary"
          >
            <ShoppingBag size={20} />

            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <>
              {user.role === "admin" && (
                <ButtonLink
                  to={PATHS.admin}
                  variant="secondary"
                  size="sm"
                  leftIcon={<LayoutDashboard size={14} />}
                >
                  Admin
                </ButtonLink>
              )}

              <ButtonLink
                to={PATHS.orders}
                variant="ghost"
                size="sm"
                leftIcon={<Package size={14} />}
              >
                My Orders
              </ButtonLink>

              <Link
                to={PATHS.account}
                title="My account"
                className="px-2 text-sm text-text-secondary hover:text-primary hover:underline"
              >
                Hi, {user.name}
              </Link>

              <Button
                variant="ghost"
                size="sm"
                leftIcon={<LogOut size={14} />}
                onClick={() => void handleLogout()}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <ButtonLink to={PATHS.login} variant="ghost" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink to={PATHS.register} size="sm">
                Sign up
              </ButtonLink>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="rounded-md p-2 text-text-secondary hover:bg-background md:hidden"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <Link
        to={PATHS.cart}
        aria-label={`Shopping bag with ${cartCount} items`}
        className="relative flex size-10 items-center justify-center rounded-lg text-text-secondary hover:bg-background md:hidden"
      >
        <ShoppingBag size={20} />

        {cartCount > 0 && (
          <span className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
            {cartCount > 99 ? "99+" : cartCount}
          </span>
        )}
      </Link>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMenuOpen(false)}
                className={linkClass}
              >
                {link.label}
              </NavLink>
            ))}

            <NavLink
              to={PATHS.categories}
              onClick={() => setMenuOpen(false)}
              className={linkClass}
            >
              Categories
            </NavLink>

            {categories.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1.5 px-3 pb-1">
                {categories.slice(0, 6).map((category) => (
                  <Link
                    key={category._id}
                    to={PATHS.category(category._id)}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-text-secondary hover:border-primary/40 hover:text-primary"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            )}
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
            {user ? (
              <>
                <p className="px-3 text-sm text-text-secondary">
                  Signed in as {user.name}
                </p>

                <ButtonLink
                  to={PATHS.account}
                  variant="secondary"
                  fullWidth
                  onClick={() => setMenuOpen(false)}
                >
                  My account
                </ButtonLink>

                <ButtonLink
                  to={PATHS.orders}
                  variant="secondary"
                  fullWidth
                  onClick={() => setMenuOpen(false)}
                >
                  My Orders
                </ButtonLink>

                {user.role === "admin" && (
                  <ButtonLink
                    to={PATHS.admin}
                    variant="secondary"
                    fullWidth
                    onClick={() => setMenuOpen(false)}
                  >
                    Admin
                  </ButtonLink>
                )}

                <Button
                  variant="ghost"
                  fullWidth
                  onClick={() => void handleLogout()}
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <ButtonLink
                  to={PATHS.login}
                  variant="secondary"
                  fullWidth
                  onClick={() => setMenuOpen(false)}
                >
                  Log in
                </ButtonLink>
                <ButtonLink
                  to={PATHS.register}
                  fullWidth
                  onClick={() => setMenuOpen(false)}
                >
                  Sign up
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}