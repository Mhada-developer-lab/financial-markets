import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { TrendingUp, Eye, EyeOff, ArrowRight } from "lucide-react";
import { auth } from "../firebase";
import { ensureUserProfile } from "../services/userProfile";
import "./Auth.css";

const dashboardPaths = {
  customer: "/customer-dashboard",
  ceo: "/ceo-dashboard",
  admin: "/admin-dashboard",
};

export default function Login({ forgot = false }) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const email = form.email.trim().toLowerCase();
      if (forgot) {
        await sendPasswordResetEmail(auth, email);
        setSuccess("Password reset email sent. Check your inbox.");
        return;
      }

      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      const credential = await signInWithEmailAndPassword(auth, email, form.password);
      const profile = await ensureUserProfile(credential.user);
      if (profile.status === "suspended") {
        await signOut(auth);
        throw new Error("This account has been suspended. Contact an administrator.");
      }

      const destination = dashboardPaths[profile.role];
      if (!destination) {
        await signOut(auth);
        throw new Error("Your account does not have a supported role.");
      }

      navigate(destination, { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to complete sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-brand"><TrendingUp /><span>FM WEALTH GAIN</span></Link>
      <div className="auth-card">
        <div className="auth-heading">
          <div className="auth-icon"><TrendingUp size={27} /></div>
          <h1>{forgot ? "Reset Password" : "Welcome Back"}</h1>
          <p>{forgot ? "Enter your email to receive a reset link." : "Login to continue your financial learning journey."}</p>
        </div>
        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input type="email" autoComplete="email" placeholder="Enter your email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {!forgot && (
            <>
              <label>Password</label>
              <div className="password-field">
                <input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff /> : <Eye />}</button>
              </div>
              <div className="auth-options">
                <label className="remember"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember me</label>
                <Link to="/forgot-password">Forgot Password?</Link>
              </div>
            </>
          )}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {success && <p className="auth-success" role="status">{success}</p>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? (forgot ? "Sending..." : "Logging in...") : (forgot ? "Send Reset Link" : "Login to Account")}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
        <p className="auth-switch">{forgot ? "Back to" : "Don't have an account?"}<Link to={forgot ? "/login" : "/register"}> {forgot ? "Login" : "Create Account"}</Link></p>
      </div>
      <p className="auth-footer">© 2026 Financial Markets for Wealth Gain. All rights reserved.</p>
    </div>
  );
}
