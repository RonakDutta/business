import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ServerLoader } from "./ServerLoader.jsx";

/** Sends people to log in first, then brings them back. */
export default function RequireUser({ children }) {
  const { user, ready } = useAuth();
  const { pathname } = useLocation();

  if (!ready) {
    return (
      <div className="mx-auto max-w-shell px-4 pt-10 sm:px-6 md:px-10">
        <ServerLoader message="One moment" />
      </div>
    );
  }
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  return children;
}
