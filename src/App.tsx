import { useEffect } from "react";

import AppRoutes from "./routes/AppRoutes";
import { useAuthStore } from "./features/auth/store/auth.store";
const App = () => {
    const checkAuth = useAuthStore((state) => state.checkAuth);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  // lib/axios.ts fires this when the login session cannot be renewed
  useEffect(() => {
    const handleExpired = () => logout();

    window.addEventListener("auth:expired", handleExpired);

    return () => window.removeEventListener("auth:expired", handleExpired);
  }, [logout]);
  return <AppRoutes />;
};

export default App;