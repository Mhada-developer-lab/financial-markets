import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { TrendingUp, Eye, EyeOff, ArrowRight } from "lucide-react";
import { auth } from "../firebase";
import { ensureUserProfile } from "../services/userProfile";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", password_confirmation: "", terms: false });
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.password !== form.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }
    if (!form.terms) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    setLoading(true);
    let accountCreated = false;
    try {
      const email = form.email.trim().toLowerCase();
      const credential = await createUserWithEmailAndPassword(auth, email, form.password);
      accountCreated = true;
      await ensureUserProfile(credential.user, {
        name: form.name,
        phone: form.phone,
      });
      await updateProfile(credential.user, { displayName: form.name.trim() });
      navigate("/customer-dashboard", { replace: true });
    } catch (submitError) {
      if (accountCreated) {
        try {
          await signOut(auth);
        } catch (signOutError) {
          setError(`Account created, but profile setup failed: ${submitError instanceof Error ? submitError.message : "Unknown setup error."} Sign-out also failed: ${signOutError instanceof Error ? signOutError.message : "Unknown sign-out error."}`);
          setLoading(false);
          return;
        }
        setError(`Your account remains registered. Sign in to finish profile recovery. ${submitError instanceof Error ? submitError.message : ""}`);
      } else {
        setError(submitError instanceof Error ? submitError.message : "Unable to create your account.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-brand"><TrendingUp /><span>FM WEALTH GAIN</span></Link>
      <div className="auth-card register-card">
        <div className="auth-heading">
          <div className="auth-icon"><TrendingUp size={27} /></div>
          <h1>Create Account</h1>
          <p>Join our community and start learning financial markets.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <label>Full Name</label><input type="text" autoComplete="name" placeholder="Enter your full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <label>Phone Number</label><input type="tel" autoComplete="tel" placeholder="+255 7XX XXX XXX" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <label>Email Address</label><input type="email" autoComplete="email" placeholder="Enter your email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <label>Password</label>
          <div className="password-field">
            <input type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} placeholder="Create a password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff /> : <Eye />}</button>
          </div>
          <label>Confirm Password</label><input type="password" autoComplete="new-password" placeholder="Confirm your password" required value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} />
          <label className="terms"><input type="checkbox" checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })} />I agree to the Terms and Conditions.</label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" className="auth-submit" disabled={loading}>{loading ? "Creating Account..." : "Create Account"}{!loading && <ArrowRight size={17}/>}</button>
        </form>
        <p className="auth-switch">Already have an account?<Link to="/login"> Login</Link></p>
      </div>
      <p className="auth-footer">© 2026 Financial Markets for Wealth Gain.</p>
    </div>
  );
}
