import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, TrendingUp } from "lucide-react";
import { apiRequest } from "../services/api";
import "./Auth.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This password reset link is invalid or missing its token.");
      return;
    }
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await apiRequest("/auth/reset-password", { method: "POST", body: { token, password } });
      setSuccess(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to reset your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-brand"><TrendingUp /><span>FM WEALTH GAIN</span></Link>
      <div className="auth-card">
        <div className="auth-heading"><div className="auth-icon"><TrendingUp size={27} /></div><h1>Set a new password</h1>
          <p>{success ? "Your password has been updated." : "Choose a new password for your account."}</p></div>
        {success ? <p className="auth-success" role="status">Password updated successfully. <Link to="/login">Sign in</Link></p> : (
          <form onSubmit={submit}>
            <label>New password</label><input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
            <label>Confirm new password</label><input type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Updating..." : "Update password"}{!loading && <ArrowRight size={17} />}</button>
          </form>
        )}
      </div>
    </div>
  );
}
