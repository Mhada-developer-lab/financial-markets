import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
  TrendingUp,
  LayoutDashboard,
  BookOpen,
  Radio,
  CalendarDays,
  Library,
  CreditCard,
  UserCircle,
  Headphones,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  DollarSign,
  ChartNoAxesCombined,
  Building2,
  GraduationCap,
  ClipboardCheck,
  ShieldCheck,
  UserCog,
  BookMarked,
  Video,
  Globe,
  ScrollText,
  Users,
  Activity,
} from "lucide-react";
import "./Dashboard.css";
import { auth } from "../firebase";

const defaultLabels = ["Overview", "My Courses", "Signals", "Live Classes", "IT Services", "Community", "Settings"];
const menuIcons = {
  "Dashboard Overview": LayoutDashboard,
  "Executive Overview": LayoutDashboard,
  "System Overview": LayoutDashboard,
  "My Courses": BookOpen,
  "Free Courses": GraduationCap,
  "Forex Signals": Radio,
  "Stock Signals": ChartNoAxesCombined,
  "Signals Performance": Radio,
  "Books Library": Library,
  "Live Classes": Video,
  "Live Classes Reports": CalendarDays,
  "My Payments": CreditCard,
  "Financial Reports": DollarSign,
  "Revenue Analytics": ChartNoAxesCombined,
  "User Analytics": Users,
  "Department Management": Building2,
  "Team Management": UserCog,
  "Course Performance": GraduationCap,
  "Payment Reports": CreditCard,
  "Organisation Settings": Settings,
  "Audit Reports": ClipboardCheck,
  "Users Management": Users,
  "Roles & Permissions": ShieldCheck,
  "Courses Management": BookOpen,
  "Lessons Management": BookMarked,
  "Signals Management": Radio,
  "Books Management": Library,
  "Payments Management": CreditCard,
  "Live Classes Management": CalendarDays,
  "Website Management": Globe,
  "Support Management": Headphones,
  "System Settings": Settings,
  "Activity Logs": ScrollText,
  "Customer Activity": Activity,
  "My Profile": UserCircle,
  Support: Headphones,
};

export default function DashboardLayout({ title, role, children, menuItems, activeItem, onMenuChange }) {
  const [open, setOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();
  const user = auth.currentUser;
  const dashboardTheme = role === "System Admin" ? "admin" : role === "CEO" ? "ceo" : "customer";

  const logout = async () => {
    setLogoutError("");
    try {
      await signOut(auth);
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Unable to sign out.");
    }
  };

  return (
    <div className={`dashboard-shell dashboard-shell-${dashboardTheme}`}>
      <aside className={open ? "dashboard-sidebar open" : "dashboard-sidebar"}>
        <Link to="/" className="dashboard-brand"><TrendingUp /><span><strong>FM WEALTH</strong><small>GAIN</small></span></Link>
        <nav>
          {(menuItems || defaultLabels).map((label, index) => {
            const Icon = menuIcons[label] || defaultLabels[index] && [LayoutDashboard, BookOpen, Radio, CalendarDays, Settings, Users, Settings][index] || LayoutDashboard;
            return <button
              className={(activeItem || "Overview") === label ? "active" : ""}
              key={label}
              onClick={() => {
                onMenuChange?.(label);
                setOpen(false);
              }}
            >
              <Icon size={17}/><span>{label}</span>
            </button>;
          })}
        </nav>
        <button className="sidebar-logout" onClick={logout}><LogOut size={17}/>Logout</button>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-header">
          <button className="dashboard-menu" type="button" onClick={() => setOpen(!open)} aria-label="Toggle dashboard menu">{open?<X/>:<Menu/>}</button>
          <div><small>{role} dashboard</small><h1>{title}</h1></div>
          <div className="dashboard-actions">
            <button aria-label="Notifications"><Bell size={18}/><span></span></button>
            <div className="dashboard-avatar">{(user?.displayName || user?.email || "M").charAt(0).toUpperCase()}</div>
            <div className="dashboard-user"><strong>{user?.displayName || user?.email || "Member"}</strong><small>{role}</small></div>
          </div>
        </header>
        {open && <button className="sidebar-overlay" aria-label="Close menu" onClick={()=>setOpen(false)}></button>}
        {logoutError && <p className="dashboard-logout-error" role="alert">{logoutError}</p>}
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
