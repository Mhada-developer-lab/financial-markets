import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../services/useAuth";

const dashboardPaths = {
  customer: "/customer-dashboard",
  ceo: "/ceo-dashboard",
  admin: "/admin-dashboard",
};

export default function RequireRole({ role, children }) {
  const location = useLocation();
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div className="auth-page"><p className="auth-success">Checking your account access…</p></div>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  const destination = dashboardPaths[user.role];
  if (destination && user.role !== role) {
    return <Navigate to={destination} replace />;
  }
  if (user.status !== "active" || !destination) {
    const message = user.status !== "active"
      ? "This account has been suspended or deactivated. Contact an administrator."
      : "Your account has an unsupported role. Contact an administrator.";
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-heading">
            <h1>Account access issue</h1>
            <p className="auth-error">{message}</p>
          </div>
          <button className="auth-submit" type="button" onClick={() => {
            logout();
            window.location.replace("/");
          }}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return user.role === role ? children : <Navigate to="/" replace />;
}
