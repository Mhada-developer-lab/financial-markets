import { useCallback, useEffect, useState } from "react";
import { BookOpen, CalendarDays, ChartNoAxesCombined, GraduationCap, Headphones, UserRound } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { apiRequest } from "../services/api";
import useAuth from "../services/useAuth";

const menuItems = [
  "Dashboard Overview",
  "My Courses",
  "Forex Signals",
  "Stock Signals",
  "Books Library",
  "Live Classes",
  "Payment History",
  "My Profile",
  "Support",
];

function CatalogCard({ item, kind }) {
  const title = item.title || item.name || "Untitled";
  return (
    <article className="catalog-card">
      {item.imageUrl && <img className="catalog-card-image" src={item.imageUrl} alt="" />}
      <div className="catalog-card-content">
        <span className="catalog-card-kind">{kind}</span>
        <h3>{title}</h3>
        <p>{item.description || "More information will be added soon."}</p>
        {item.price != null && <strong>{item.currency || "USD"} {item.price}</strong>}
        {item.pdfUrl && <a className="role-action-button" href={item.pdfUrl} target="_blank" rel="noreferrer">Open book</a>}
        {item.videoUrl && <a href={item.videoUrl} target="_blank" rel="noreferrer">Watch video</a>}
      </div>
    </article>
  );
}

export default function CustomerDashboard() {
  const [active, setActive] = useState(menuItems[0]);
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
  const [content, setContent] = useState({ course: [], signal: [], book: [], liveClass: [] });
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchDashboardData = useCallback(() => Promise.all([
    apiRequest("/content?type=course"),
    apiRequest("/content?type=signal"),
    apiRequest("/content?type=book"),
    apiRequest("/content?type=liveClass"),
    apiRequest("/payments"),
  ]), []);

  const loadDashboardData = useCallback(async () => {
    try {
      const [courses, signals, books, liveClasses, paymentResult] = await fetchDashboardData();
      setError("");
      setContent({
        course: courses.items,
        signal: signals.items,
        book: books.items,
        liveClass: liveClasses.items,
      });
      setPayments(paymentResult.payments);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let activeRequest = true;
    fetchDashboardData()
      .then(([courses, signals, books, liveClasses, paymentResult]) => {
        if (activeRequest) {
          setError("");
          setContent({
            course: courses.items,
            signal: signals.items,
            book: books.items,
            liveClass: liveClasses.items,
          });
          setPayments(paymentResult.payments);
        }
      })
      .catch((loadError) => {
        if (activeRequest) setError(loadError instanceof Error ? loadError.message : "Unable to load your dashboard.");
      })
      .finally(() => {
        if (activeRequest) setLoading(false);
      });
    return () => { activeRequest = false; };
  }, [fetchDashboardData]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest(`/users/${encodeURIComponent(user.id)}`, {
        method: "PATCH",
        body: { name: profile.name, phone: profile.phone },
      });
      updateProfile(result.user);
      setProfile({ name: result.user.name || "", email: result.user.email || "", phone: result.user.phone || "" });
      setNotice("Profile updated.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const renderCatalog = (items, kind, emptyMessage) => (
    <section className="dashboard-panel">
      <div className="role-panel-heading"><div><h2>{active}</h2><p>{items.length} published items</p></div><button type="button" onClick={() => { setError(""); setLoading(true); loadDashboardData(); }}>Refresh</button></div>
      {items.length > 0
        ? <div className="catalog-grid">{items.map((item) => <CatalogCard key={item.id} item={item} kind={kind} />)}</div>
        : <p className="dashboard-data-note">{emptyMessage}</p>}
    </section>
  );

  const renderContent = () => {
    if (active === "Dashboard Overview") {
      return (
        <div className="role-metric-grid">
          <article className="role-metric-card"><GraduationCap /><strong>{content.course.length}</strong><span>Published courses</span></article>
          <article className="role-metric-card"><ChartNoAxesCombined /><strong>{content.signal.length}</strong><span>Published signals</span></article>
          <article className="role-metric-card"><BookOpen /><strong>{content.book.length}</strong><span>Books available</span></article>
          <article className="role-metric-card"><CalendarDays /><strong>{content.liveClass.length}</strong><span>Live classes</span></article>
        </div>
      );
    }
    if (active === "My Courses") return renderCatalog(content.course, "Course", "No courses have been published yet.");
    if (active === "Forex Signals") {
      const forex = content.signal.filter((item) => /forex|fx/i.test(item.category || "") || (!item.category && /\/|EUR|GBP|USD|JPY|XAU|BTC|ETH/i.test(item.market || "")));
      return renderCatalog(forex, "Forex signal", "No Forex signals have been published yet.");
    }
    if (active === "Stock Signals") {
      const stocks = content.signal.filter((item) => /stock|share|equity/i.test(item.category || "") || (!item.category && !/\/|EUR|GBP|USD|JPY|XAU|BTC|ETH/i.test(item.market || "")));
      return renderCatalog(stocks, "Stock signal", "No stock signals have been published yet.");
    }
    if (active === "Books Library") return renderCatalog(content.book, "Book", "No books have been published yet.");
    if (active === "Live Classes") return renderCatalog(content.liveClass, "Live class", "No live classes have been published yet.");
    if (active === "Payment History") {
      return <section className="dashboard-panel"><div className="role-panel-heading"><div><h2>Payment History</h2><p>Your account payment records</p></div></div>
        <div className="role-table-wrap"><table className="dashboard-table"><thead><tr><th>Description</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>{payments.map((payment) => <tr key={payment.id}><td>{payment.description || "—"}</td><td>{payment.amount} {payment.currency}</td><td>{payment.method || "—"}</td><td>{payment.status}</td><td>{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : "—"}</td></tr>)}</tbody>
        </table>{payments.length === 0 && <p className="dashboard-data-note">No payment records found.</p>}</div>
      </section>;
    }
    if (active === "My Profile") {
      return <section className="dashboard-panel"><div className="role-panel-heading"><div><h2>My Profile</h2><p>Keep your account details up to date.</p></div></div>
        <form className="invite-form" onSubmit={saveProfile}>
          <label>Full name<input required maxLength={120} value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
          <label>Email<input value={profile.email} readOnly /></label>
          <label>Phone<input maxLength={40} value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></label>
          <button className="role-action-button" type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
        </form>
      </section>;
    }
    return <section className="dashboard-panel"><div className="role-panel-heading"><div><h2>Support</h2><p>Contact FM WEALTH GAIN for account and learning support.</p></div></div>
      <a className="role-action-button" href="mailto:support@fmwealthgain.com"><Headphones size={16} /> Contact support</a>
    </section>;
  };

  return (
    <DashboardLayout role="customer" title="Customer Dashboard" icon={UserRound} menuItems={menuItems} active={active} onNavigate={setActive}>
      <div className="role-dashboard">
        <section className="role-welcome">
          <div className="role-welcome-icon"><UserRound size={25} /></div>
          <div><p className="role-eyebrow">CUSTOMER PORTAL</p><h1>Karibu, {user?.name || "Mwanafunzi"}</h1><p>Access published learning resources and manage your account.</p></div>
        </section>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-success" role="status">{notice}</p>}
        {loading ? <p className="dashboard-data-note">Loading your dashboard…</p> : renderContent()}
      </div>
    </DashboardLayout>
  );
}
