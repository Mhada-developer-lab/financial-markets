import { useCallback, useEffect, useState } from "react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { Activity, BookOpen, ShieldCheck, Users } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import ManagedAccounts from "../components/ManagedAccounts";
import { db } from "../firebase";

const menuItems = [
  "System Overview",
  "CEO Management",
  "Users Management",
  "Roles & Permissions",
  "Courses Management",
  "Signals Management",
  "Payments Management",
  "Books Management",
  "Website Management",
  "Activity Logs",
  "Financial Reports",
];

function formatTime(timestamp) {
  if (!timestamp?.toDate) return "Just now";
  return timestamp.toDate().toLocaleString();
}

async function fetchUsers() {
  const snapshot = await getDocs(collection(db, "users"));
  return snapshot.docs.map((userDoc) => userDoc.data());
}

async function fetchAuditLogs() {
  const snapshot = await getDocs(query(collection(db, "auditLogs"), orderBy("createdAt", "desc"), limit(50)));
  return snapshot.docs.map((log) => ({ id: log.id, ...log.data() }));
}

export default function AdminDashboard() {
  const [active, setActive] = useState(menuItems[0]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [error, setError] = useState("");

  const loadLogs = useCallback(async () => {
    try {
      setLogs(await fetchAuditLogs());
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load activity logs.");
    } finally {
      setLogsLoading(false);
    }
  }, []);

  const changeActiveView = (item) => {
    if (item === "Activity Logs") setLogsLoading(true);
    setActive(item);
  };

  useEffect(() => {
    let activeRequest = true;
    fetchUsers()
      .then((loadedUsers) => {
        if (activeRequest) setUsers(loadedUsers);
      })
      .catch((loadError) => {
        if (activeRequest) setError(loadError instanceof Error ? loadError.message : "Unable to load system accounts.");
      })
      .finally(() => {
        if (activeRequest) setLoading(false);
      });
    return () => { activeRequest = false; };
  }, []);

  useEffect(() => {
    if (active !== "Activity Logs") return;
    let activeRequest = true;
    fetchAuditLogs()
      .then((loadedLogs) => {
        if (activeRequest) {
          setLogs(loadedLogs);
          setError("");
        }
      })
      .catch((loadError) => {
        if (activeRequest) setError(loadError instanceof Error ? loadError.message : "Unable to load activity logs.");
      })
      .finally(() => {
        if (activeRequest) setLogsLoading(false);
      });
    return () => { activeRequest = false; };
  }, [active]);

  const renderActiveView = () => {
    if (active === "CEO Management") return <ManagedAccounts mode="admin" />;
    if (active === "Users Management" || active === "Roles & Permissions") return <ManagedAccounts mode="admin-users" />;
    if (active === "Activity Logs") {
      return (
        <section className="dashboard-panel">
          <div className="role-panel-heading">
            <div><h2>System Activity Logs</h2><p>Server-recorded account invitations, role changes, status changes, and profile updates.</p></div>
            <button type="button" onClick={() => {
              setLogsLoading(true);
              loadLogs();
            }}>Refresh</button>
          </div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {logsLoading ? <p className="dashboard-data-note">Loading audit history…</p> : (
            <div className="role-table-wrap">
              <table className="dashboard-table">
                <thead><tr><th>Action</th><th>Actor UID</th><th>Target UID</th><th>Details</th><th>Time</th></tr></thead>
                <tbody>{logs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.action}</td><td>{log.actorUid || "—"}</td><td>{log.targetUid || "—"}</td>
                    <td>{JSON.stringify(log.details || {})}</td><td>{formatTime(log.createdAt)}</td>
                  </tr>
                ))}</tbody>
              </table>
              {logs.length === 0 && <p className="dashboard-data-note">No audit events have been recorded.</p>}
            </div>
          )}
        </section>
      );
    }
    if (active === "System Overview") {
      const customers = users.filter((user) => user.role === "customer").length;
      const ceos = users.filter((user) => user.role === "ceo").length;
      const metrics = [
        [Users, "Total accounts", loading ? "…" : users.length],
        [ShieldCheck, "CEO accounts", loading ? "…" : ceos],
        [Activity, "Customer accounts", loading ? "…" : customers],
        [BookOpen, "Content services", "Not connected"],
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
          <div className="dashboard-grid role-dashboard-grid">
            <section className="dashboard-panel executive-note">
              <h2>System access controls</h2>
              <p>Role and account-status changes are enforced by Firebase Admin-backed callable endpoints. Client-side profile writes cannot grant roles or permissions.</p>
              <button className="role-action-button" type="button" onClick={() => setActive("CEO Management")}>Manage accounts</button>
            </section>
            <section className="dashboard-panel executive-note">
              <h2>Content and reports</h2>
              <p>Course, signal, payment, storage-health, and financial metrics need dedicated production data sources. They are intentionally not shown as fabricated live data.</p>
            </section>
          </div>
        </>
      );
    }
    return (
      <section className="dashboard-panel executive-note">
        <h2>{active}</h2>
        <p>This management area is not connected to a production data source yet. No sample content or financial figures are presented as operational data.</p>
      </section>
    );
  };

  return (
    <DashboardLayout title="System Administration" role="System Admin" menuItems={menuItems} activeItem={active} onMenuChange={changeActiveView}>
      {renderActiveView()}
    </DashboardLayout>
  );
}
