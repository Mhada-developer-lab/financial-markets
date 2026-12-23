import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import {
  GraduationCap,
  PlayCircle,
  Trophy,
  Clock3,
  ArrowRight,
  Download,
  Radio,
  CalendarDays,
  Mail,
  MessageCircle,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { auth, db } from "../firebase";
import { updateOwnProfile } from "../services/rbac";

const menuItems = [
  "Dashboard Overview",
  "My Courses",
  "Free Courses",
  "Forex Signals",
  "Stock Signals",
  "Books Library",
  "Live Classes",
  "My Payments",
  "My Profile",
  "Support",
];

const courses = [
  { title: "Forex Beginner Course", type: "Forex", lessons: 18, progress: 72 },
  { title: "Risk Management", type: "Trading", lessons: 12, progress: 88 },
  { title: "Stock Market Basics", type: "DSE & US", lessons: 15, progress: 44 },
  { title: "Technical Analysis", type: "Charts", lessons: 20, progress: 36 },
];

export default function CustomerDashboard() {
  const [active, setActive] = useState("Dashboard Overview");
  const [profile, setProfile] = useState({ name: "", phone: "", email: auth.currentUser?.email || "" });
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const bars = [36, 52, 44, 67, 58, 78, 72, 88, 64, 83, 92, 74];

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    getDoc(doc(db, "users", user.uid))
      .then((snapshot) => {
        if (snapshot.exists()) {
          setProfile({ name: snapshot.data().name || "", phone: snapshot.data().phone || "", email: user.email || "" });
        }
      })
      .catch((loadError) => setProfileError(loadError instanceof Error ? loadError.message : "Unable to load your profile."))
      .finally(() => setProfileLoading(false));
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileError("");
    setProfileMessage("");
    setProfileSaving(true);
    try {
      const saved = await updateOwnProfile(profile.name, profile.phone);
      setProfile({ ...profile, ...saved });
      setProfileMessage("Your profile has been updated.");
    } catch (saveError) {
      setProfileError(saveError instanceof Error ? saveError.message : "Unable to save your profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const renderContent = () => {
    if (active === "My Courses" || active === "Free Courses") {
      return (
        <section>
          <div className="customer-section-heading">
            <div><small>ACADEMY</small><h2>{active}</h2></div>
            <button className="customer-outline-button">Browse catalogue <ArrowRight size={14}/></button>
          </div>
          <div className="course-grid">
            {(active === "Free Courses" ? courses.slice(0, 2) : courses).map((course, index) => (
              <article className="course-card" key={course.title}>
                <div className={`course-cover course-cover-${index}`}>
                  <button aria-label={`Play ${course.title}`}><PlayCircle size={32}/></button>
                  <span>{course.lessons} LESSONS</span>
                </div>
                <div className="course-card-body">
                  <small>{active === "Free Courses" ? "FREE COURSE" : course.type}</small>
                  <h3>{course.title}</h3>
                  <div className="course-progress"><span><i style={{width:`${course.progress}%`}}></i></span><b>{course.progress}%</b></div>
                </div>
              </article>
            ))}
          </div>
        </section>
      );
    }

    if (active === "Forex Signals" || active === "Stock Signals") {
      const forex = active === "Forex Signals";
      return (
        <section>
          <div className="customer-section-heading"><div><small>MARKET UPDATES</small><h2>{active}</h2></div><span className="status-badge">LIVE</span></div>
          <div className="signals-grid">
            {(forex ? ["XAU/USD","EUR/USD","GBP/USD","USD/JPY"] : ["AAPL","MSFT","NVIDIA","DSE:CRDB"]).map((symbol,index)=>(
              <article className="signal-card" key={symbol}>
                <div><small>{forex ? "FOREX" : "STOCK"}</small><strong>{symbol}</strong></div>
                <span className={index%3===1?"signal-neutral":"signal-buy"}>{index%3===1?"WAIT":"BUY"}</span>
                <p>Entry: {forex ? ["4705.20","1.1720","1.3522","159.28"][index] : ["245.40","520.10","186.20","4,800"][index]}</p>
              </article>
            ))}
          </div>
        </section>
      );
    }

    if (active === "Books Library") {
      return (
        <section>
          <div className="customer-section-heading"><div><small>LEARNING RESOURCES</small><h2>Books Library</h2></div></div>
          <div className="library-grid">
            {["Trading Psychology","Technical Analysis Guide","Risk Management","Stock Market Foundations"].map((book,index)=>(
              <article className="book-card" key={book}><div className="book-cover">FM<br/>WEALTH</div><div><small>PDF · {["5","8","6","7"][index]} MB</small><h3>{book}</h3><button><Download size={14}/>Download</button></div></article>
            ))}
          </div>
        </section>
      );
    }

    if (active === "Live Classes") {
      return (
        <section>
          <div className="customer-section-heading"><div><small>LIVE SCHEDULE</small><h2>Live Classes</h2></div></div>
          <div className="customer-live-grid">
            {["Forex Market Structure","Technical Analysis Lab","Stock Market Review"].map((name,index)=>(
              <article className="customer-live-card" key={name}><CalendarDays/><div><small>{["SAT 24 JAN · 7:30 PM","TUE 27 JAN · 8:00 PM","FRI 30 JAN · 6:30 PM"][index]}</small><h3>{name}</h3><button>Open class <ArrowRight size={14}/></button></div></article>
            ))}
          </div>
        </section>
      );
    }

    if (active === "My Payments") {
      return (
        <section>
          <div className="customer-section-heading"><div><small>BILLING</small><h2>My Payments</h2></div><button className="customer-outline-button">Download invoice</button></div>
          <table className="customer-table"><thead><tr><th>Invoice</th><th>Plan</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead><tbody>
            <tr><td>#FM-1048</td><td>Starter Course</td><td>12 Jan 2026</td><td>$97</td><td><span className="status-badge">Paid</span></td></tr>
            <tr><td>#FM-0981</td><td>Live Classes</td><td>28 Dec 2025</td><td>$45</td><td><span className="status-badge">Paid</span></td></tr>
          </tbody></table>
        </section>
      );
    }

    if (active === "My Profile") {
      return (
        <section>
          <div className="customer-section-heading"><div><small>ACCOUNT</small><h2>My Profile</h2></div></div>
          <form className="profile-form" onSubmit={saveProfile}>
            <label>Full Name<input required maxLength={100} value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })}/></label>
            <label>Email Address<input type="email" value={profile.email} readOnly/></label>
            <label>Phone Number<input required maxLength={30} type="tel" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })}/></label>
            {profileError && <p className="auth-error" role="alert">{profileError}</p>}
            {profileMessage && <p className="auth-success" role="status">{profileMessage}</p>}
            <button className="customer-primary-button" disabled={profileSaving || profileLoading}>{profileSaving ? "Saving…" : profileLoading ? "Loading…" : "Save changes"}</button>
          </form>
        </section>
      );
    }

    if (active === "Support") {
      return (
        <section>
          <div className="customer-section-heading"><div><small>HELP CENTER</small><h2>Support</h2></div></div>
          <div className="support-grid">
            <article><MessageCircle/><h3>Community Support</h3><p>Chat with our team on WhatsApp or Telegram.</p><a href="https://wa.me/" target="_blank" rel="noreferrer">Open WhatsApp <ArrowRight size={14}/></a></article>
            <article><Mail/><h3>Email Support</h3><p>Send us a detailed message and our team will respond.</p><a href="mailto:support@fmwealthgain.com">Send Email <ArrowRight size={14}/></a></article>
          </div>
        </section>
      );
    }

    return (
      <>
        <section className="customer-welcome">
          <div><small>GOOD MORNING</small><h2>FM Wealth Gain <span>Academy</span></h2><p>Continue learning and develop disciplined market skills.</p></div>
          <div className="customer-plan"><small>MEMBERSHIP</small><strong>Starter</strong><button>Explore plans</button></div>
        </section>
        <div className="metric-grid customer-metrics">
          {[ [GraduationCap,"Lessons","1,248"], [Clock3,"Hours","0h"], [Trophy,"Completed","1"], [Radio,"Signals","Appenda"] ].map(([Icon,label,value])=>(
            <article className="metric-card" key={label}><span><Icon size={18}/></span><small>{label}</small><strong>{value}</strong></article>
          ))}
        </div>
        <div className="dashboard-grid customer-dashboard-grid">
          <section className="dashboard-panel">
            <div className="customer-panel-title"><h2>Learning Progress</h2><button>View report</button></div>
            <div className="chart-bars">{bars.map((height,index)=><div key={index} style={{height:`${height}%`}}></div>)}</div>
          </section>
          <section className="dashboard-panel">
            <div className="customer-panel-title"><h2>Continue Learning</h2><button>View all</button></div>
            <div className="continue-card"><div><PlayCircle/></div><span><small>FOREX BASICS</small><strong>Market Structure</strong><b>Lesson 4 of 18</b></span><button><ArrowRight size={16}/></button></div>
          </section>
        </div>
        <section className="customer-courses">
          <div className="customer-panel-title"><h2>Courses</h2><button onClick={()=>setActive("My Courses")}>View all</button></div>
          <div className="course-grid customer-course-grid">
            {courses.map((course,index)=><article className="course-card" key={course.title}><div className={`course-cover course-cover-${index}`}><button aria-label={`Play ${course.title}`}><PlayCircle size={30}/></button><span>{course.lessons} LESSONS</span></div><div className="course-card-body"><small>{course.type}</small><h3>{course.title}</h3></div></article>)}
          </div>
        </section>
      </>
    );
  };

  return (
    <DashboardLayout
      title="FM Wealth Gain"
      role="Customer"
      menuItems={menuItems}
      activeItem={active}
      onMenuChange={setActive}
    >
      {!["My Profile", "Support"].includes(active) && (
        <p className="dashboard-data-note">Course, signal, live-class, and payment examples on this screen are previews only; they are not yet connected to production learning or payment records.</p>
      )}
      {renderContent()}
    </DashboardLayout>
  );
}
