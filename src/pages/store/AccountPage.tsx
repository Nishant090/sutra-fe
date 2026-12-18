import { Link, useSearchParams } from "react-router";
import { KeyRound, MapPin, Package, UserRound } from "lucide-react";

import AddressesSection from "../../features/account/components/AddressesSection";
import PasswordSection from "../../features/account/components/PasswordSection";
import ProfileSection from "../../features/account/components/ProfileSection";
import { useAuthStore } from "../../features/auth/store/auth.store";
import { PATHS } from "../../routes/paths";

type Tab = "profile" | "addresses" | "password";

const TABS: { value: Tab; label: string; icon: typeof UserRound }[] = [
  { value: "profile", label: "Profile", icon: UserRound },
  { value: "addresses", label: "Addresses", icon: MapPin },
  { value: "password", label: "Password", icon: KeyRound },
];

// /account, /account?tab=addresses, /account?tab=password
export default function AccountPage() {
  const user = useAuthStore((state) => state.user);

  const [searchParams, setSearchParams] = useSearchParams();

  const tab: Tab =
    TABS.find((item) => item.value === searchParams.get("tab"))?.value ??
    "profile";

  const itemClass = (active: boolean) =>
    [
      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
      active
        ? "bg-primary-light font-medium text-primary"
        : "text-text-secondary hover:bg-slate-50",
    ].join(" ");

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-text-primary">
        My account
      </h1>

      <p className="mt-1 text-sm text-text-secondary">
        {user?.name} · {user?.email}
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-4">
        <nav aria-label="Account sections" className="md:col-span-1">
          <ul className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
            {TABS.map((item) => (
              <li key={item.value} className="shrink-0 md:shrink">
                <button
                  type="button"
                  onClick={() => setSearchParams({ tab: item.value })}
                  aria-current={tab === item.value ? "page" : undefined}
                  className={itemClass(tab === item.value)}
                >
                  <item.icon size={16} />
                  {item.label}
                </button>
              </li>
            ))}

            <li className="shrink-0 md:mt-2 md:shrink md:border-t md:border-border md:pt-2">
              <Link to={PATHS.orders} className={itemClass(false)}>
                <Package size={16} />
                My orders
              </Link>
            </li>
          </ul>
        </nav>

        <div className="md:col-span-3">
          {tab === "profile" && <ProfileSection />}
          {tab === "addresses" && <AddressesSection />}
          {tab === "password" && <PasswordSection />}
        </div>
      </div>
    </section>
  );
}