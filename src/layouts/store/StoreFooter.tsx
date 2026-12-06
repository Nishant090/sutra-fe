import { Link } from "react-router";
import { PATHS } from "../../routes/paths";

export default function StoreFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <div>
          <p className="text-base font-semibold text-text-primary">Sutra</p>
          <p className="mt-1 text-sm text-text-secondary">
            Quality products, simple shopping.
          </p>
        </div>

        <nav className="flex gap-5 text-sm text-text-secondary">
          <Link to={PATHS.home} className="hover:text-text-primary">
            Home
          </Link>
          <Link to={PATHS.products} className="hover:text-text-primary">
            Shop
          </Link>
          <Link to={PATHS.login} className="hover:text-text-primary">
            Log in
          </Link>
        </nav>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-text-secondary">
        © {new Date().getFullYear()} Sutra. All rights reserved.
      </div>
    </footer>
  );
}
