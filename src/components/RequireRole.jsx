import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase";
import { ensureUserProfile } from "../services/userProfile";

const dashboardPaths = {
  customer: "/customer-dashboard",
  ceo: "/ceo-dashboard",
  admin: "/admin-dashboard",
};

export default function RequireRole({ role, children }) {
  const [status, setStatus] = useState("loading");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    let currentRole = "";
    let unsubscribeProfile = () => {};
    const authorize = async (user) => {
      try {
        let token = await user.getIdTokenResult(true);
        if (!token.claims.role) {
          await ensureUserProfile(user);
          token = await user.getIdTokenResult(true);
        }
        const roleFromClaims = token.claims.role;
        currentRole = roleFromClaims;
        if (token.claims.status !== "active") {
          setStatus("suspended");
          return;
        }
        const target = dashboardPaths[roleFromClaims];
        if (!target) {
          setStatus("invalid-role");
          return;
        }
        setDestination(target);
        setStatus(roleFromClaims === role ? "authorized" : "redirect");
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Unable to verify your account.");
        setStatus("error");
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!active) return;
      unsubscribeProfile();
      if (!user) {
        setStatus("unauthenticated");
        return;
      }
      authorize(user).then(() => {
        if (!active || !user) return;
        unsubscribeProfile = onSnapshot(doc(db, "users", user.uid), (snapshot) => {
          if (!active) return;
          if (!snapshot.exists()) {
            setStatus("missing-profile");
            return;
          }
          const accountStatus = snapshot.data().status;
          if (accountStatus !== "active") {
            setStatus("suspended");
            signOut(auth).catch((signOutError) => {
              setError(signOutError instanceof Error ? signOutError.message : "Unable to sign out suspended account.");
            });
            return;
          }
          const profileRole = snapshot.data().role;
          if (profileRole !== currentRole) {
            user.getIdTokenResult(true).then((refreshedToken) => {
              if (!active) return;
              currentRole = refreshedToken.claims.role;
              const nextPath = dashboardPaths[currentRole];
              if (!nextPath) {
                setStatus("invalid-role");
                return;
              }
              setDestination(nextPath);
              setStatus(currentRole === role ? "authorized" : "redirect");
            }).catch((refreshError) => {
              if (!active) return;
              setError(refreshError instanceof Error ? refreshError.message : "Unable to refresh account permissions.");
              setStatus("error");
            });
          }
        }, (loadError) => {
          if (!active) return;
          setError(loadError instanceof Error ? loadError.message : "Unable to monitor account status.");
          setStatus("error");
        });
      });
    });

    return () => {
      active = false;
      unsubscribeProfile();
      unsubscribe();
    };
  }, [role]);

  if (status === "loading") {
    return <div className="auth-page"><p className="auth-success">Checking your account access…</p></div>;
  }
  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (status === "redirect") {
    return <Navigate to={destination} replace />;
  }
  if (status !== "authorized") {
    const message = status === "missing-profile"
      ? "Your account profile is missing. Sign in again or contact an administrator."
      : status === "suspended"
        ? "This account has been suspended or deactivated. Contact an administrator."
        : status === "invalid-role"
          ? "Your account has an unsupported role. Contact an administrator."
          : error;

    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-heading">
            <h1>Account access issue</h1>
            <p className="auth-error">{message}</p>
          </div>
          <button className="auth-submit" type="button" onClick={async () => {
            try {
              await signOut(auth);
              navigate("/", { replace: true });
            } catch (signOutError) {
              setError(signOutError instanceof Error ? signOutError.message : "Unable to sign out.");
            }
          }}>
            Sign out
          </button>
          {error && <p className="auth-error">{error}</p>}
        </div>
      </div>
    );
  }

  return children;
}
