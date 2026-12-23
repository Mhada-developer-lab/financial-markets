import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

const initialForm = { userId: "", amount: "", currency: "USD", method: "", reference: "", description: "" };

export default function AdminPayments() {
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = useCallback(() => Promise.all([
    apiRequest("/users"),
    apiRequest("/payments"),
  ]), []);

  const loadData = useCallback(async () => {
    try {
      const [userResult, paymentResult] = await fetchData();
      setError("");
      setUsers(userResult.users.filter((user) => user.role === "customer"));
      setPayments(paymentResult.payments);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load payment records.");
    } finally {
      setLoading(false);
    }
  }, [fetchData]);

  useEffect(() => {
    let active = true;
    fetchData()
      .then(([userResult, paymentResult]) => {
        if (active) {
          setError("");
          setUsers(userResult.users.filter((user) => user.role === "customer"));
          setPayments(paymentResult.payments);
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load payment records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchData]);

  const createPayment = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await apiRequest("/payments", {
        method: "POST",
        body: { ...form, amount: Number(form.amount) },
      });
      setForm(initialForm);
      setSuccess("Payment record created.");
      await loadData();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to create payment record.");
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (payment, status) => {
    setError("");
    setSuccess("");
    try {
      const result = await apiRequest(`/payments/${encodeURIComponent(payment.id)}`, {
        method: "PATCH",
        body: { status },
      });
      setPayments((current) => current.map((item) => item.id === payment.id ? result.payment : item));
      setSuccess(`Payment ${payment.id} updated.`);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Unable to update payment status.");
    }
  };

  return (
    <div className="account-management">
      <section className="dashboard-panel">
        <div className="role-panel-heading"><div><h2>Create payment record</h2><p>Record a payment status; no payment processor is connected.</p></div></div>
        <form className="invite-form" onSubmit={createPayment}>
          <label>Customer<select required value={form.userId} onChange={(event) => setForm({ ...form, userId: event.target.value })}>
            <option value="">Select customer</option>
            {users.map((user) => <option value={user.id} key={user.id}>{user.name} — {user.email}</option>)}
          </select></label>
          <label>Amount<input required type="number" min="0" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
          <label>Currency<input required maxLength={8} value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value.toUpperCase() })} /></label>
          <label>Method<input maxLength={80} value={form.method} onChange={(event) => setForm({ ...form, method: event.target.value })} /></label>
          <label>Reference<input maxLength={150} value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} /></label>
          <label>Description<input maxLength={500} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <button className="role-action-button" type="submit" disabled={saving}>{saving ? "Saving…" : "Create record"}</button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {success && <p className="auth-success" role="status">{success}</p>}
      </section>
      <section className="dashboard-panel">
        <div className="role-panel-heading"><div><h2>Payments</h2><p>{payments.length} payment records</p></div><button type="button" onClick={() => { setError(""); setLoading(true); loadData(); }}>Refresh</button></div>
        {loading ? <p className="dashboard-data-note">Loading payments…</p> : (
          <div className="role-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Customer</th><th>Description</th><th>Amount</th><th>Reference</th><th>Status</th></tr></thead>
              <tbody>{payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{users.find((user) => user.id === payment.userId)?.email || payment.userId}</td>
                  <td>{payment.description || "—"}</td>
                  <td>{payment.amount} {payment.currency}</td>
                  <td>{payment.reference || "—"}</td>
                  <td><select className="role-select" value={payment.status} onChange={(event) => changeStatus(payment, event.target.value)} aria-label={`Set payment status for ${payment.id}`}>
                    {["pending", "paid", "failed", "refunded"].map((status) => <option value={status} key={status}>{status}</option>)}
                  </select></td>
                </tr>
              ))}</tbody>
            </table>
            {payments.length === 0 && <p className="dashboard-data-note">No payment records yet.</p>}
          </div>
        )}
      </section>
    </div>
  );
}
