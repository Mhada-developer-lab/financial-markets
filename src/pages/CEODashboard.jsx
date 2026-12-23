import { useEffect, useState } from "react";
import { Activity, Building2, BookOpen, ChartNoAxesCombined, Users } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import ManagedAccounts from "../components/ManagedAccounts";
import CEOContentManager from "../components/CEOContentManager";
import HomepageEditor from "../components/HomepageEditor";
import { apiRequest } from "../services/api";

const menuItems = [
  "Organisation Overview",
  "Customer Management",
  "Staff Management",
  "Revenue Reports",
  "Performance Analytics",
  "Courses Management",
  "Content Management",
  "Homepage Editor",
  "Organisation Reports",
  "Customer Activity",
];

export default function CEODashboard() {
  const [active, setActive] = useState(menuItems[0]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activity, setActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);

  useEffect(() => {
    let activeRequest = true;
    apiRequest("/users")
      .then((result) => {
        if (activeRequest) setAccounts(result.users);
      })
      .catch((loadError) => {
        if (activeRequest) setError(loadError instanceof Error ? loadError.message : "Unable to load organisation accounts.");
      })
      .finally(() => {
        if (activeRequest) setLoading(false);
      });
    return () => { activeRequest = false; };
  }, []);

  useEffect(() => {
    if (active !== "Customer Activity") return;
    let activeRequest = true;
    apiRequest("/audit-logs?limit=50")
      .then((result) => {
        if (activeRequest) {
          setActivity(result.logs);
          setError("");
        }
      })
      .catch((loadError) => {
        if (activeRequest) setError(loadError instanceof Error ? loadError.message : "Unable to load customer activity.");
      })
      .finally(() => {
        if (activeRequest) setActivityLoading(false);
      });
    return () => { activeRequest = false; };
  }, [active]);

  const customers = accounts.filter((account) => account.role === "customer");
  const staff = customers.filter((account) => account.permissions?.length > 0);
  const changeActiveView = (item) => {
    if (item === "Customer Activity") setActivityLoading(true);
    setActive(item);
  };

  const renderActiveView = () => {
    if (active === "Customer Management") {
      return <ManagedAccounts mode="ceo" />;
    }
    if (active === "Staff Management") {
      return <ManagedAccounts mode="ceo-staff" />;
    }
    if (active === "Content Management" || active === "Courses Management") {
      return <CEOContentManager key={active} initialFilter={active === "Courses Management" ? "course" : "all"} />;
    }
    if (active === "Homepage Editor") return <HomepageEditor />;
    if (active === "Customer Activity") {
      return (
        <section className="dashboard-panel">
          <div className="role-panel-heading"><div><h2><Activity size={17}/> Customer Activity</h2><p>Audit events involving shared customer accounts only.</p></div></div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {activityLoading ? <p className="dashboard-data-note">Loading customer activity…</p> : (
            <div className="role-table-wrap">
              <table className="dashboard-table">
                <thead><tr><th>Action</th><th>Actor role</th><th>Customer UID</th><th>Details</th><th>Time</th></tr></thead>
                <tbody>{activity.map((event) => (
                  <tr key={event.id}>
                    <td>{event.action}</td><td>{event.actorRole || "—"}</td><td>{event.entityId || "—"}</td>
                    <td>{JSON.stringify(event.details || {})}</td><td>{event.createdAt ? new Date(event.createdAt).toLocaleString() : "—"}</td>
                  </tr>
                ))}</tbody>
              </table>
              {activity.length === 0 && <p className="dashboard-data-note">No customer activity has been recorded.</p>}
            </div>
          )}
        </section>
      );
    }
    if (active === "Organisation Overview") {
      const metrics = [
        [Users, "Shared customer accounts", loading ? "…" : customers.length],
        [Building2, "Permitted staff", loading ? "…" : staff.length],
        [BookOpen, "Courses", "CMS enabled"],
        [ChartNoAxesCombined, "Revenue reporting", "Not connected"],
      ];
      return (
        <>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <div className="metric-grid">
            {metrics.map(([Icon, label, value]) => (
              <article className="metric-card" key={label}>
                <span><Icon size={18}/></span><small>{label}</small><strong>{value}</strong>
              </article>
            ))}
          </div>
          <section className="dashboard-panel executive-note">
            <h2>Organisation Overview</h2>
            <p>Customer accounts are shared across the CEO team. You can invite customers, grant only the listed staff capabilities, and manage customer account status.</p>
            <p>Kozi, signals, vitabu, live classes, na maudhui ya website vinasimamiwa kwenye Content Management. Revenue na ripoti za taasisi zitasalia bila takwimu hadi ziunganishwe na chanzo cha data kinachoaminika.</p>
            <button className="role-action-button" type="button" onClick={() => setActive("Customer Management")}>Manage customers</button>
          </section>
        </>
      );
    }
    return (
      <section className="dashboard-panel executive-note">
        <h2>{active}</h2>
        <p>This reporting and content area is not connected to a production data source yet. No sample values are presented as live business data.</p>
      </section>
    );
  };

  return (
    <DashboardLayout title={active} role="CEO" menuItems={menuItems} activeItem={active} onMenuChange={changeActiveView}>
      {renderActiveView()}
    </DashboardLayout>
  );
}
