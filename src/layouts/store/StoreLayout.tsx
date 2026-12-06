import { Outlet } from "react-router";
import StoreHeader from "./StoreHeader";
import StoreFooter from "./StoreFooter";

// Wraps every public storefront page: header on top, footer at the bottom.
export default function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <StoreHeader />

      <main className="flex-1">
        <Outlet />
      </main>

      <StoreFooter />
    </div>
  );
}
