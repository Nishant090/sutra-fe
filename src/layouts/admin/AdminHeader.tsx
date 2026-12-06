import { Link } from "react-router";
import { Menu, Store } from "lucide-react";

type AdminHeaderProps = {
  onMenuClick: () => void;
};

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="rounded-md p-2 text-text-secondary hover:bg-background lg:hidden"
        >
          <Menu size={20} />
        </button>

        <Link to="/admin" className="flex items-center gap-2">
          {/* Replace this block with an <img> when you have a logo file */}
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            S
          </span>
          <span className="text-lg font-semibold text-text-primary">Sutra</span>
          <span className="rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary">
            Admin
          </span>
        </Link>
      </div>

      <Link
        to="/"
        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-text-secondary hover:bg-background hover:text-text-primary"
      >
        <Store size={16} />
        <span className="hidden sm:inline">View store</span>
      </Link>
    </header>
  );
}