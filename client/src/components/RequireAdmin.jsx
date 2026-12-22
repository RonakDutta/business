import { Link } from "react-router-dom";
import { CompassArt } from "./ClayArt.jsx";
import RequireUser from "./RequireUser.jsx";
import { EmptyState } from "./ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";

/** Route guard for /admin. The server checks again on every request. */
export default function RequireAdmin({ children }) {
  const { user, isAdmin } = useAuth();

  return (
    <RequireUser>
      {isAdmin ? (
        children
      ) : (
        <div className="mx-auto max-w-[620px] px-4 py-20">
          <EmptyState
            art={CompassArt}
            title="Organisers only"
            action={
              <Link to="/" className="btn btn-primary">
                Back home
              </Link>
            }
          >
            You're signed in as {user?.email}, which doesn't have access to the
            organiser console. If that's the wrong account, sign out and use the
            other one.
          </EmptyState>
        </div>
      )}
    </RequireUser>
  );
}
