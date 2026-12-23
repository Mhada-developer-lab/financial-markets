import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import {
  TrendingUp,
  Menu,
  ArrowRight,
  Globe,
  ChartNoAxesCombined,
  BookOpen,
  GraduationCap,
  Users,
  X,
  ShieldCheck,
  Target,
  Award,
  CalendarDays,
  Video,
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
import usePublishedContent from "./hooks/usePublishedContent";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const CustomerDashboard = lazy(() => import("./pages/CustomerDashboard"));
const CEODashboard = lazy(() => import("./pages/CEODashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const RequireRole = lazy(() => import("./components/RequireRole"));

const navItems = ["Home", "Kozi", "Signals", "Vitabu", "Live Classes", "IT Solutions", "Timu Yetu", "Wasiliana"];

export function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { content, error: contentError } = usePublishedContent();
  const contentOfType = (type) => content.filter((item) => item.type === type);
  const siteEntries = contentOfType("siteContent");
  const siteCopy = Object.fromEntries(siteEntries.map((item) => [
    item.key,
    item.key === "heroImage" ? item.imageUrl : item.value,
  ]));
  const text = (key, fallback) => siteCopy[key] || fallback;
  const homepageHero = siteEntries.find((item) => item.key === "homepageHero");
  const marketInfo = siteEntries.find((item) => item.key === "marketInfo");
  const footerContacts = siteEntries.find((item) => item.key === "footerContacts") || {};
  const homepageBanners = siteEntries.filter((item) => item.section === "banners");
  const homepageVideos = siteEntries.filter((item) => item.section === "videos");
  const announcements = siteEntries.filter((item) => item.section === "announcements");
  const courses = contentOfType("course");
  const signals = contentOfType("signal");
  const books = contentOfType("book");
  const liveClasses = contentOfType("liveClass");
  const publishedTestimonials = contentOfType("testimonial");
  const publishedTeam = contentOfType("teamMember");
  const tickerSignals = signals.filter((signal) => signal.market);

  return (
    <main className="website">
      {contentError && <p className="website-content-error" role="status">Baadhi ya maudhui mapya ya website hayakuweza kupakiwa kwa sasa.</p>}
      {tickerSignals.length > 0 && <div className="ticker" aria-label="Published market signals">
        <div className="ticker-track">
          {[...tickerSignals, ...tickerSignals].map((signal, index) => (
            <div className="ticker-item" key={`${signal.id}-${index}`}>
              <span className="market-name">{signal.market}</span>
              <span>{signal.direction || "SIGNAL"}</span>
              {signal.entry && <span>Entry {signal.entry}</span>}
            </div>
          ))}
        </div>
      </div>}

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

      {announcements.map((announcement) => (
        <aside className="homepage-announcement" key={announcement.id}>
          <div><strong>{announcement.title}</strong><p>{announcement.description}</p></div>
          {announcement.buttonLink && <a href={announcement.buttonLink}>{announcement.buttonText || "Learn more"} <ArrowRight size={14} /></a>}
        </aside>
      ))}

      <section className="hero" id="home">
        <div className="hero-background" style={(homepageHero?.imageUrl || siteCopy.heroImage) ? { backgroundImage: `linear-gradient(rgba(9,9,6,.45), rgba(9,9,6,.65)), url("${homepageHero?.imageUrl || siteCopy.heroImage}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}></div>
        <div className="hero-content">
          <div className="market-status">
            <span className="status-dot"></span>
            FINANCIAL EDUCATION · WEALTH BUILDING
          </div>

          <h1>
            {homepageHero?.heading || text("heroTitle", "Master the art of")}
            <br />
            <span>{homepageHero?.accent || text("heroAccent", "financial markets.")}</span>
          </h1>

          <p className="hero-description">{homepageHero?.description || text("heroDescription", "Jifunze Forex + Stock Market kwa Kiswahili.\nBuild your knowledge. Develop your strategy.\nTengeneza Wealth Gain.")}</p>

          <div className="hero-actions">
            <a href={homepageHero?.buttonLink || "/register"} className="primary-button">
              {homepageHero?.buttonText || "Anza Bure"} <ArrowRight size={17} />
            </a>
            <a href="#kozi" className="secondary-button">Angalia Kozi</a>
          </div>

          <div className="stats">
            <div className="stat-card"><GraduationCap size={20} /><strong>{courses.length}</strong><small>COURSES</small></div>
            <div className="stat-card"><ChartNoAxesCombined size={20} /><strong>{signals.length}</strong><small>SIGNALS</small></div>
            <div className="stat-card"><BookOpen size={20} /><strong>{books.length}</strong><small>BOOKS</small></div>
            <div className="stat-card"><CalendarDays size={20} /><strong>{liveClasses.length}</strong><small>LIVE CLASSES</small></div>
          </div>
        </div>

        <div className="hero-bottom">
          FINANCIAL KNOWLEDGE · DISCIPLINE · STRATEGY · WEALTH GAIN
        </div>
      </section>

      {homepageBanners.length > 0 && <section className="content-section homepage-banners" id="banners">
        {homepageBanners.map((banner) => (
          <article className="homepage-banner" key={banner.id}>
            {banner.imageUrl && <img src={banner.imageUrl} alt={banner.title || ""} />}
            <div><h2>{banner.title}</h2><p>{banner.description}</p>
              {banner.link && <a className="text-link" href={banner.link}>Learn more <ArrowRight size={15} /></a>}
            </div>
          </article>
        ))}
      </section>}

      {marketInfo?.description && <section className="content-section homepage-market-info" id="market-information">
        <span className="eyebrow">MARKET INFORMATION</span>
        <h2>{marketInfo.title}</h2>
        <p>{marketInfo.description}</p>
      </section>}

      <section className="content-section why-section" id="why-us">
        <div className="section-heading">
          <span className="eyebrow">KWANINI SISI?</span>
          <h2>{text("whyTitle", "Elimu inayokujenga, si ahadi za haraka.")}</h2>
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

      <section className="content-section catalog-section" id="kozi">
        <div className="section-heading">
          <span className="eyebrow">KOZI ZETU</span>
          <h2>Kozi zilizochapishwa.</h2>
        </div>
        {courses.length ? (
          <div className="catalog-grid">
            {courses.map((course) => (
              <article className="course-card" key={course.id}>
                <div className="course-cover">
                  {course.imageUrl ? <img src={course.imageUrl} alt={course.title} /> : <GraduationCap size={38} />}
                  {course.category && <span>{course.category}</span>}
                </div>
                <div className="course-card-body">
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  <div className="catalog-card-footer">
                    <strong>{course.price || "Wasiliana nasi"}</strong>
                    {course.videoUrl && <a href={course.videoUrl} target="_blank" rel="noreferrer">Tazama video</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="catalog-empty">Kozi mpya zitaonekana hapa mara zitakapochapishwa.</p>}
      </section>

      <section className="content-section trades-section" id="signals">
        <div className="section-heading section-heading-row">
          <div>
            <span className="eyebrow">WINNING TRADES</span>
            <h2>{text("signalsTitle", "Signals na uchambuzi wa soko.")}</h2>
          </div>
          <a className="text-link" href="#live-classes">Angalia Live <ArrowRight size={16} /></a>
        </div>
        {signals.length ? (
          <div className="catalog-grid signals-catalog">
            {signals.map((signal) => (
              <article className="signal-public-card" key={signal.id}>
                <div className="trade-topline"><span>{signal.market || signal.title}</span><span className={signal.direction === "SELL" ? "signal-sell" : "signal-buy"}>{signal.direction || "NEUTRAL"}</span></div>
                <h3>{signal.title}</h3>
                <dl>
                  <div><dt>Entry</dt><dd>{signal.entry || "—"}</dd></div>
                  <div><dt>Stop loss</dt><dd>{signal.stopLoss || "—"}</dd></div>
                  <div><dt>Take profit</dt><dd>{signal.takeProfit || "—"}</dd></div>
                </dl>
                {signal.analysis && <p>{signal.analysis}</p>}
              </article>
            ))}
          </div>
        ) : <p className="catalog-empty">Hakuna signal iliyochapishwa kwa sasa.</p>}
        <p className="trade-disclaimer">Signals ni kwa madhumuni ya elimu pekee; biashara ya masoko ina hatari ya kupoteza mtaji.</p>
      </section>

      <section className="content-section catalog-section" id="vitabu">
        <div className="section-heading">
          <span className="eyebrow">MAKTABA</span>
          <h2>{text("booksTitle", "Vitabu vya kujifunzia.")}</h2>
        </div>
        {books.length ? (
          <div className="catalog-grid books-catalog">
            {books.map((book) => (
              <article className="book-public-card" key={book.id}>
                {book.imageUrl ? <img src={book.imageUrl} alt={book.title} /> : <div className="book-public-placeholder"><BookOpen size={32} /></div>}
                <div><h3>{book.title}</h3><p>{book.description}</p><strong>{book.price || "Pakua sasa"}</strong>
                  {book.pdfUrl && <a href={book.pdfUrl} target="_blank" rel="noreferrer">Fungua / pakua PDF <ExternalLink size={14} /></a>}
                </div>
              </article>
            ))}
          </div>
        ) : <p className="catalog-empty">Vitabu vilivyochapishwa vitaonekana hapa.</p>}
      </section>

      <section className="content-section testimonials-section" id="testimonials">
        <div className="section-heading">
          <span className="eyebrow">WANAfunzi WETU</span>
          <h2>{text("testimonialsTitle", "Uzoefu kutoka kwa wanafunzi.")}</h2>
        </div>
        <div className="testimonials-grid">
          {publishedTestimonials.map((testimonial) => (
            <article className="testimonial-card" key={testimonial.name}>
              <Quote className="quote-icon" size={25} />
              <p>{testimonial.text}</p>
              <div className="testimonial-person">
                {testimonial.imageUrl
                  ? <img className="testimonial-avatar" src={testimonial.imageUrl} alt={testimonial.name} />
                  : <span>{testimonial.name.charAt(0)}</span>}
                <div><strong>{testimonial.name}</strong><small>{testimonial.role}</small></div>
              </div>
              <div className="stars" aria-label="Rating 5 out of 5">
                {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} fill="currentColor" />)}
              </div>
              {testimonial.videoUrl && <a className="testimonial-video-link" href={testimonial.videoUrl} target="_blank" rel="noreferrer">Watch testimonial video <ExternalLink size={14} /></a>}
            </article>
          ))}
        </div>
        {publishedTestimonials.length === 0 && <p className="catalog-empty">Ushuhuda utaonekana hapa utakapochapishwa.</p>}
      </section>

      <section className="content-section live-section" id="live-classes">
        <div className="live-copy">
          <span className="eyebrow">LIVE CLASS</span>
          <h2>{text("liveTitle", "Jifunze moja kwa moja na wachambuzi.")}</h2>
          <p>{text("liveDescription", "Jiunge na mafunzo ya moja kwa moja, maswali na majibu, uchambuzi wa soko na usimamizi wa risk.")}</p>
          <div className="live-features">
            <span><Video size={17} /> Live screen share</span>
            <span><Users size={17} /> Interactive Q&A</span>
            <span><Award size={17} /> Recorded replay</span>
          </div>
        </div>
        <div className="live-event-list">
          {liveClasses.length ? liveClasses.map((liveClass) => (
            <article className="live-event-card" key={liveClass.id}>
              <CalendarDays size={20} />
              <div><small>{liveClass.date || "Tarehe itatangazwa"}{liveClass.time ? ` · ${liveClass.time}` : ""}</small><h3>{liveClass.title}</h3><p>{liveClass.description}</p>
                {liveClass.liveUrl && <a href={liveClass.liveUrl} target="_blank" rel="noreferrer" className="live-button">Jiunge na darasa <ExternalLink size={15} /></a>}
              </div>
            </article>
          )) : <p className="catalog-empty">Madarasa yajayo yatatangazwa hapa.</p>}
        </div>
      </section>

      {homepageVideos.length > 0 && <section className="content-section homepage-videos" id="homepage-videos">
        <div className="section-heading"><span className="eyebrow">VIDEOS & LINKS</span><h2>Explore FM Wealth Gain.</h2></div>
        <div className="catalog-grid">
          {homepageVideos.map((item) => (
            <article className="homepage-video-card" key={item.id}>
              <Video size={24} />
              <div><h3>{item.title}</h3><p>{item.description}</p>
                {(item.videoUrl || item.buttonLink) && <a href={item.videoUrl || item.buttonLink} target="_blank" rel="noreferrer">{item.buttonText || "Watch / open link"} <ExternalLink size={14} /></a>}
              </div>
            </article>
          ))}
        </div>
      </section>}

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
          <h2>{text("teamTitle", "Watu nyuma ya FM Wealth Gain.")}</h2>
        </div>
        <div className="team-grid">
          {publishedTeam.map((member) => (
            <article className="team-card" key={member.name}>
              <div className="team-photo">
                {member.imageUrl ? <img src={member.imageUrl} alt={member.name} /> : <span>{member.name?.charAt(0) || "F"}</span>}
              </div>
              <div className="team-content">
                <h3>{member.name}</h3>
                <strong>{member.role}</strong>
                <p>{member.description}</p>
                <div className="team-links">
                  {member.instagramUrl && <a href={member.instagramUrl} target="_blank" rel="noreferrer" aria-label={`Instagram ${member.name}`}><Camera size={16} /></a>}
                  {member.whatsappUrl && <a href={member.whatsappUrl} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${member.name}`}><MessageCircle size={16} /></a>}
                </div>
              </div>
            </article>
          ))}
        </div>
        {publishedTeam.length === 0 && <p className="catalog-empty">Taarifa za timu zitaonekana hapa zikichapishwa.</p>}
      </section>

      <section className="content-section contact-section" id="wasiliana">
        <div className="contact-card" id="register">
          <div>
            <span className="eyebrow">CONTACT</span>
            <h2>{footerContacts.contactTitle || text("contactTitle", "Tuanze safari yako ya kujifunza.")}</h2>
            <p>{footerContacts.contactDescription || text("contactDescription", "Wasiliana nasi kwa kozi, live classes, signals au IT solutions.")}</p>
          </div>
          <div className="contact-actions">
            <a href={footerContacts.whatsappUrl || "https://wa.me/"} target="_blank" rel="noreferrer" className="primary-button"><MessageCircle size={17} /> WhatsApp</a>
            <a href={footerContacts.telegramUrl || "https://t.me/"} target="_blank" rel="noreferrer" className="secondary-button"><Send size={17} /> Telegram</a>
            <a href={`mailto:${footerContacts.email || "hello@fmwealthgain.com"}`} className="secondary-button"><Mail size={17} /> {footerContacts.email || "Email"}</a>
            {footerContacts.phone && <a href={`tel:${footerContacts.phone}`} className="secondary-button">{footerContacts.phone}</a>}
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
            <a href={footerContacts.instagramUrl || "https://instagram.com/"} target="_blank" rel="noreferrer" aria-label="Instagram"><Camera /></a>
            <a href={footerContacts.tiktokUrl || "https://tiktok.com/"} target="_blank" rel="noreferrer" aria-label="TikTok"><span className="tiktok-icon">TT</span></a>
            <a href={footerContacts.telegramUrl || "https://t.me/"} target="_blank" rel="noreferrer" aria-label="Telegram"><Send /></a>
            <a href={`mailto:${footerContacts.email || "hello@fmwealthgain.com"}`} aria-label="Email"><Mail /></a>
          </div>
        </div>
        <p className="footer-disclaimer">
          Disclaimer: Trading and investing in financial markets carry risk. You may lose part or all of your capital.
          Education and trade examples do not guarantee profit or represent personalized financial advice.
        </p>
        <p className="copyright">© 2026 FM Wealth Gain. All rights reserved.</p>
      </footer>

      <a className="floating-whatsapp" href={footerContacts.whatsappUrl || "https://wa.me/"} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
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
          <Route path="/reset-password" element={<ResetPassword />} />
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
