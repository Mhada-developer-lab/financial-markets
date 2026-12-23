import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import {
  TrendingUp,
  Menu,
  ArrowRight,
  Globe,
  ChartNoAxesCombined,
  GraduationCap,
  Users,
  X,
  ShieldCheck,
  Target,
  Award,
  CalendarDays,
  Video,
  Clock3,
  MonitorCog,
  Star,
  Quote,
  Camera,
  MessageCircle,
  Send,
  Mail,
  ExternalLink,
} from "lucide-react";
import "./App.css";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const CustomerDashboard = lazy(() => import("./pages/CustomerDashboard"));
const CEODashboard = lazy(() => import("./pages/CEODashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const RequireRole = lazy(() => import("./components/RequireRole"));

const markets = [
  { name: "EUR/USD", price: "1.1720", change: "+0.24%", up: true },
  { name: "GBP/USD", price: "1.3522", change: "+0.41%", up: true },
  { name: "USD/JPY", price: "159.28", change: "-0.22%", up: false },
  { name: "XAU/USD", price: "4,709.75", change: "+0.33%", up: true },
  { name: "BTC/USD", price: "77,792", change: "+0.42%", up: true },
  { name: "USD/CAD", price: "1.3665", change: "-0.18%", up: false },
];

const navItems = ["Home", "Kozi", "Signals", "Vitabu", "Live Classes", "IT Solutions", "Timu Yetu", "Wasiliana"];

const team = [
  {
    name: "Founder / CEO",
    role: "Mwanzilishi na Mkurugenzi Mkuu",
    description: "Anaongoza maono ya taasisi na kukuza utamaduni wa elimu ya kifedha yenye nidhamu.",
  },
  {
    name: "Head of Forex",
    role: "Forex, Signals na Live Trading",
    description: "Anaendesha uchambuzi wa soko, signals na mafunzo ya biashara ya Forex.",
  },
  {
    name: "Head of Stock Market",
    role: "DSE na Hisa za Marekani",
    description: "Anafundisha uchambuzi wa hisa za DSE na soko la Marekani kwa mtazamo wa muda mrefu.",
  },
  {
    name: "Head of Education",
    role: "Kozi na Vitabu",
    description: "Anaandaa mitaala, vitabu na uzoefu wa kujifunzia unaowaongoza wanafunzi hatua kwa hatua.",
  },
  {
    name: "Head of IT Solutions",
    role: "Website, App na Mifumo",
    description: "Anajenga suluhisho za kidijitali, mifumo na programu kwa biashara na taasisi.",
  },
  {
    name: "Community Manager",
    role: "WhatsApp na Telegram",
    description: "Anajibu maswali na kuratibu jamii kwa mawasiliano ya haraka na ya kirafiki.",
  },
];

const testimonials = [
  {
    name: "Joseph M.",
    role: "Forex Learner",
    text: "Nilijifunza jinsi ya kusoma chart kwa utaratibu badala ya kufuatisha señales tu. Nidhamu yangu imeimarika.",
  },
  {
    name: "Aisha K.",
    role: "Stock Market Student",
    text: "Madarasa ya Kiswahili yalinifanya kuelewa uchambuzi wa hisa na kufanya maamuzi kwa msingi mzuri.",
  },
  {
    name: "Baraka N.",
    role: "Community Member",
    text: "Live classes na msaada wa timu zimeleta uelewa mkubwa kuhusu risk management na biashara.",
  },
];

export function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="website">
      <div className="ticker" aria-label="Market prices">
        <div className="ticker-track">
          {[...markets, ...markets].map((market, index) => (
            <div className="ticker-item" key={`${market.name}-${index}`}>
              <span className="market-name">{market.name}</span>
              <span>{market.price}</span>
              <span className={market.up ? "positive" : "negative"}>
                {market.change}
              </span>
            </div>
          ))}
        </div>
      </div>

      <nav className="navbar">
        <a href="#home" className="brand" aria-label="FM Wealth Gain home">
          <span className="brand-icon"><TrendingUp size={25} /></span>
          <span className="brand-text">
            <strong>FM WEALTH GAIN</strong>
            <small>FINANCIAL MARKETS ACADEMY</small>
          </span>
        </a>

        <div className="nav-links">
          {navItems.map((item, index) => (
            <a className={index === 0 ? "active" : ""} href={`#${index === 0 ? "home" : item.toLowerCase().replaceAll(" ", "-")}`} key={item}>
              {item}
            </a>
          ))}
        </div>

        <a href="/register" className="nav-button">
          Jisajili Bure <ArrowRight size={15} />
        </a>

        <button
          className="mobile-menu"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        {menuOpen && (
          <div className="mobile-nav">
            {navItems.map((item, index) => (
              <a
                href={`#${index === 0 ? "home" : item.toLowerCase().replaceAll(" ", "-")}`}
                key={item}
                onClick={() => setMenuOpen(false)}
              >
                {item}
              </a>
            ))}
            <a href="/register" className="mobile-register" onClick={() => setMenuOpen(false)}>
              Jisajili Bure <ArrowRight size={15} />
            </a>
          </div>
        )}
      </nav>

      <section className="hero" id="home">
        <div className="hero-background"></div>
        <div className="hero-content">
          <div className="market-status">
            <span className="status-dot"></span>
            FINANCIAL EDUCATION · WEALTH BUILDING
          </div>

          <h1>
            Master the art of
            <br />
            <span>financial markets.</span>
          </h1>

          <p className="hero-description">
            Jifunze Forex + Stock Market kwa Kiswahili.
            <br />
            Build your knowledge. Develop your strategy.
            <br />
            <span>Tengeneza Wealth Gain.</span>
          </p>

          <div className="hero-actions">
            <a href="/register" className="primary-button">
              Anza Bure <ArrowRight size={17} />
            </a>
            <a href="#kozi" className="secondary-button">Angalia Kozi</a>
          </div>

          <div className="stats">
            <div className="stat-card"><Users size={20} /><strong>1,200+</strong><small>LEARNERS</small></div>
            <div className="stat-card"><GraduationCap size={20} /><strong>10+</strong><small>COURSES</small></div>
            <div className="stat-card"><ChartNoAxesCombined size={20} /><strong>2</strong><small>MARKETS</small></div>
            <div className="stat-card"><Globe size={20} /><strong>24/7</strong><small>LEARNING</small></div>
          </div>
        </div>

        <div className="hero-bottom">
          FINANCIAL KNOWLEDGE · DISCIPLINE · STRATEGY · WEALTH GAIN
        </div>
      </section>

      <section className="content-section why-section" id="kozi">
        <div className="section-heading">
          <span className="eyebrow">KWANINI SISI?</span>
          <h2>Elimu inayokujenga, si ahadi za haraka.</h2>
        </div>
        <div className="why-grid">
          <article className="why-card">
            <span className="why-icon"><TrendingUp /></span>
            <h3>Forex Market</h3>
            <p>Jifunze technical analysis, risk management, chart patterns na execution kwa lugha unayoielewa.</p>
          </article>
          <article className="why-card">
            <span className="why-icon"><ChartNoAxesCombined /></span>
            <h3>Stock Market</h3>
            <p>Elewa hisa za DSE na Marekani, uchambuzi wa kampuni na mikakati ya uwekezaji wa muda mrefu.</p>
          </article>
          <article className="why-card">
            <span className="why-icon"><ShieldCheck /></span>
            <h3>Risk & Discipline</h3>
            <p>Weka mfumo wenye kanuni, usimamizi wa mtaji na mazoea yanayokuza ukuaji wa kudumu.</p>
          </article>
          <article className="why-card">
            <span className="why-icon"><Users /></span>
            <h3>Msaada wa Jamii</h3>
            <p>Pata mentorship, maswali ya moja kwa moja na community inayokushirikisha katika safari ya kujifunza.</p>
          </article>
        </div>
      </section>

      <section className="content-section trades-section" id="signals">
        <div className="section-heading section-heading-row">
          <div>
            <span className="eyebrow">WINNING TRADES</span>
            <h2>Mifano ya biashara na uchambuzi.</h2>
          </div>
          <a className="text-link" href="#live-classes">Angalia Live <ArrowRight size={16} /></a>
        </div>
        <div className="trades-grid">
          {[1, 2, 3, 4].map((trade) => (
            <article className="trade-card" key={trade}>
              <div className="trade-topline">
                <span>TRADE #{String(trade).padStart(2, "0")}</span>
                <span className="trade-result">WIN</span>
              </div>
              <div className="chart-placeholder" aria-label="Biashara ya mifano">
                <div className="chart-line"></div>
                <div className="candle-grid"></div>
              </div>
              <div className="trade-details">
                <div><small>PAIR</small><strong>{["XAU/USD", "EUR/USD", "NASDAQ", "GBP/USD"][trade - 1]}</strong></div>
                <div><small>RETURN</small><strong className="positive">+{[4.8, 3.2, 5.6, 2.9][trade - 1]}%</strong></div>
              </div>
            </article>
          ))}
        </div>
        <p className="trade-disclaimer">Mifano hii ni ya kielimu tu; matokeo ya zamani hayahakikishi faida ya baadaye.</p>
      </section>

      <section className="content-section testimonials-section" id="vitabu">
        <div className="section-heading">
          <span className="eyebrow">WANAfunzi WETU</span>
          <h2>Uzoefu kutoka kwa wanafunzi.</h2>
        </div>
        <div className="testimonials-grid">
          {testimonials.map((testimonial) => (
            <article className="testimonial-card" key={testimonial.name}>
              <Quote className="quote-icon" size={25} />
              <p>{testimonial.text}</p>
              <div className="testimonial-person">
                <span>{testimonial.name.charAt(0)}</span>
                <div><strong>{testimonial.name}</strong><small>{testimonial.role}</small></div>
              </div>
              <div className="stars" aria-label="Rating 5 out of 5">
                {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} fill="currentColor" />)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section live-section" id="live-classes">
        <div className="live-copy">
          <span className="eyebrow">LIVE CLASS</span>
          <h2>Jifunze moja kwa moja na wachambuzi.</h2>
          <p>Jiunge na mafunzo ya moja kwa moja, maswali na majibu, uchambuzi wa soko na usimamizi wa risk.</p>
          <div className="live-features">
            <span><Video size={17} /> Live screen share</span>
            <span><Users size={17} /> Interactive Q&A</span>
            <span><Award size={17} /> Recorded replay</span>
          </div>
        </div>
        <article className="live-card">
          <div className="live-date">
            <span>JAN</span>
            <strong>24</strong>
          </div>
          <div className="live-info">
            <small><CalendarDays size={14} /> Saturday · 7:30 PM EAT</small>
            <h3>Forex Market Structure</h3>
            <p><Clock3 size={14} /> Duration: 90 minutes</p>
            <a href="https://meet.google.com/" target="_blank" rel="noreferrer" className="live-button">
              Jiunge Zoom / Meet <ExternalLink size={15} />
            </a>
          </div>
        </article>
      </section>

      <section className="content-section it-section" id="it-solutions">
        <div className="it-copy">
          <span className="eyebrow">IT SOLUTIONS</span>
          <h2>Tunajenga suluhisho za kidijitali.</h2>
          <p>Miradi ya kisasa, salama na inayoweza kukua kwa biashara na taasisi zako.</p>
        </div>
        <div className="it-services">
          <article><MonitorCog /><h3>Websites</h3><p>Sites za biashara, elimu na huduma za kisasa.</p></article>
          <article><Target /><h3>Mobile Apps</h3><p>Programu za simu zinazotatua changamoto halisi.</p></article>
          <article><Globe /><h3>Business Systems</h3><p>Mifumo ya uendeshaji, data na automation.</p></article>
        </div>
      </section>

      <section className="content-section team-section" id="timu-yetu">
        <div className="section-heading">
          <span className="eyebrow">TIMU YETU</span>
          <h2>Watu nyuma ya FM Wealth Gain.</h2>
        </div>
        <div className="team-grid">
          {team.map((member, index) => (
            <article className="team-card" key={member.name}>
              <div className="team-photo">
                <img
                  src={`https://images.unsplash.com/photo-${[
                    "1500648767791-00dcc994a43e",
                    "1560250097-0b93528c311a",
                    "1573496359142-b8d87734a5a2",
                    "1580489944761-15a19d654956",
                    "1506794778202-cad84cf45f1d",
                    "1534528741775-53994a69daeb",
                  ][index]}?auto=format&fit=crop&w=600&q=85`}
                  alt={member.name}
                />
              </div>
              <div className="team-content">
                <h3>{member.name}</h3>
                <strong>{member.role}</strong>
                <p>{member.description}</p>
                <div className="team-links">
                  <a href="https://instagram.com/" target="_blank" rel="noreferrer" aria-label={`Instagram ${member.name}`}><Camera size={16} /></a>
                  <a href="https://wa.me/" target="_blank" rel="noreferrer" aria-label={`WhatsApp ${member.name}`}><MessageCircle size={16} /></a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section contact-section" id="wasiliana">
        <div className="contact-card" id="register">
          <div>
            <span className="eyebrow">CONTACT</span>
            <h2>Tuanze safari yako ya kujifunza.</h2>
            <p>Wasiliana nasi kwa kozi, live classes, signals au IT solutions.</p>
          </div>
          <div className="contact-actions">
            <a href="https://wa.me/" target="_blank" rel="noreferrer" className="primary-button"><MessageCircle size={17} /> WhatsApp</a>
            <a href="https://t.me/" target="_blank" rel="noreferrer" className="secondary-button"><Send size={17} /> Telegram</a>
            <a href="mailto:hello@fmwealthgain.com" className="secondary-button"><Mail size={17} /> Email</a>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-main">
          <a href="#home" className="brand">
            <span className="brand-icon"><TrendingUp size={25} /></span>
            <span className="brand-text"><strong>FM WEALTH GAIN</strong><small>FINANCIAL MARKETS ACADEMY</small></span>
          </a>
          <div className="footer-socials">
            <a href="https://instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Camera /></a>
            <a href="https://tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok"><span className="tiktok-icon">TT</span></a>
            <a href="https://t.me/" target="_blank" rel="noreferrer" aria-label="Telegram"><Send /></a>
            <a href="mailto:hello@fmwealthgain.com" aria-label="Email"><Mail /></a>
          </div>
        </div>
        <p className="footer-disclaimer">
          Disclaimer: Trading and investing in financial markets carry risk. You may lose part or all of your capital.
          Education and trade examples do not guarantee profit or represent personalized financial advice.
        </p>
        <p className="copyright">© 2026 FM Wealth Gain. All rights reserved.</p>
      </footer>

      <a className="floating-whatsapp" href="https://wa.me/" target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
        <MessageCircle size={24} />
        <span>WhatsApp</span>
      </a>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="auth-page"><p className="auth-success">Loading…</p></div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/customer-dashboard" element={<RequireRole role="customer"><CustomerDashboard /></RequireRole>} />
          <Route path="/ceo-dashboard" element={<RequireRole role="ceo"><CEODashboard /></RequireRole>} />
          <Route path="/admin-dashboard" element={<RequireRole role="admin"><AdminDashboard /></RequireRole>} />
          <Route path="/forgot-password" element={<Login forgot />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
