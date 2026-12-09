import { Link } from "react-router";
import { PATHS } from "../../routes/paths";

export default function StoreFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-12 lg:px-6">
        <div className="sm:col-span-6">
          <Link
            to={PATHS.home}
            className="inline-flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-display text-base font-semibold text-white">
              S
            </span>
            <span className="font-display text-2xl font-semibold uppercase tracking-[0.16em] text-text-primary">
              Sutra
            </span>
          </Link>

          <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-secondary">
            Contemporary fashion crafted around breathable natural fabrics,
            versatile silhouettes, and quiet everyday elegance.
          </p>
        </div>

        <div className="sm:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-primary">
            Explore
          </p>
          <nav className="mt-3 flex flex-col gap-2.5 text-sm text-text-secondary">
            <Link to={PATHS.home} className="hover:text-primary">
              Home
            </Link>
            <Link to={PATHS.products} className="hover:text-primary">
              Products
            </Link>
            <Link to={PATHS.categories} className="hover:text-primary">
              Categories
            </Link>
          </nav>
        </div>

        <div className="sm:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-primary">
            Account
          </p>
          <nav className="mt-3 flex flex-col gap-2.5 text-sm text-text-secondary">
            <Link to={PATHS.login} className="hover:text-primary">
              Log in
            </Link>
            <Link to={PATHS.register} className="hover:text-primary">
              Create account
            </Link>
          </nav>
        </div>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-text-secondary">
        © {new Date().getFullYear()} Sutra Atelier. All rights reserved.
      </div>
    </footer>
  );
}
