import { useState } from "react";
import { Link, NavLink } from "react-router";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import { PATHS } from "../../routes/paths";
import { logoutUser } from "../../features/auth/api/auth.api";
import { useAuthStore } from "../../features/auth/store/auth.store";

const NAV_LINKS = [
  { to: PATHS.home, label: "Home", end: true },
  { to: PATHS.products, label: "Shop", end: false },
];

export default function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  async function handleLogout() {
    try {
      // Clear the cookies on the server first
      await logoutUser();
    } finally {
      // Then clear the saved user in the browser
      logout();
      setMenuOpen(false);
    }
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm transition-colors ${
      isActive
        ? "font-medium text-primary"
        : "text-text-secondary hover:text-text-primary"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
        {/* Logo */}
        <Link to={PATHS.home} className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            S
          </span>
          <span className="text-lg font-semibold text-text-primary">Sutra</span>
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
        </nav>

        {/* Desktop account area */}
        <div className="hidden items-center gap-2 md:flex">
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

              <span className="px-2 text-sm text-text-secondary">
                Hi, {user.name}
              </span>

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

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 md:hidden">
          <nav className="flex flex-col">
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
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
            {user ? (
              <>
                <p className="px-3 text-sm text-text-secondary">
                  Signed in as {user.name}
                </p>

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
