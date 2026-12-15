import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "../../lib/auth";

const banks = [
  { icon: "✦", title: "Reading & Writing", desc: "Build confidence with comprehension, grammar, and expression.", count: "Practice bank" },
  { icon: "∑", title: "Math", desc: "Sharpen algebra, advanced math, and problem-solving skills.", count: "Practice bank" },
  { icon: "◈", title: "Full-length SAT", desc: "Bring it all together with a complete timed practice test.", count: "Mock exams" },
];

export default async function DashboardPage() {
  const token = (await cookies()).get("session")?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) redirect("/login");

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">p.</span> prepbase</div>
      <div className="nav-label">Workspace</div>
      <nav className="nav-list">
        <a className="nav-item active" href="/dashboard"><span className="nav-icon">⌂</span> Overview</a>
        <a className="nav-item" href="#banks"><span className="nav-icon">▦</span> Question banks</a>
        <a className="nav-item" href="#practice"><span className="nav-icon">◷</span> My practice</a>
        <a className="nav-item" href="#progress"><span className="nav-icon">↗</span> Progress</a>
      </nav>
      <div className="nav-label" style={{marginTop:32}}>Your account</div>
      <nav className="nav-list"><a className="nav-item" href="#settings"><span className="nav-icon">⚙</span> Settings</a></nav>
      <div className="sidebar-bottom"><div className="profile-mini"><div className="avatar">S</div><div><strong>Student account</strong><small>{session.role}</small></div></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace&nbsp; / &nbsp;Overview</div><div className="top-actions"><button className="icon-btn mobile-menu" aria-label="Menu">☰</button><button className="icon-btn" aria-label="Notifications">♧</button><div className="avatar">S</div></div></header>
      <div className="page-heading"><div><div className="eyebrow">YOUR LEARNING SPACE</div><h1>Good to have you back.</h1><p>Small steps today. A stronger score tomorrow.</p></div><div className="date-chip">✳ &nbsp; Your SAT workspace</div></div>
      <section className="welcome-card"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>Your next study session starts here.</h2><p>Pick a subject, find your rhythm, and keep moving forward.</p></div><div className="welcome-spark">✳</div><a className="welcome-cta" href="#banks">Explore question banks&nbsp; →</a></section>
      <section className="stat-grid">
        <div className="stat-card"><div className="stat-top"><span>Practice sessions</span><span>◷</span></div><div className="stat-value">—</div><div className="stat-foot">Your journey starts here</div></div>
        <div className="stat-card"><div className="stat-top"><span>Questions answered</span><span>✳</span></div><div className="stat-value">—</div><div className="stat-foot">Every question counts</div></div>
        <div className="stat-card"><div className="stat-top"><span>Study streak</span><span>↗</span></div><div className="stat-value">—</div><div className="stat-foot">Build your daily habit</div></div>
      </section>
      <section id="banks"><div className="section-head"><h2>Explore question banks</h2><a href="#banks">View all ↗</a></div><div className="bank-grid">{banks.map(bank=><article className="bank-card" key={bank.title}><div className="bank-icon">{bank.icon}</div><h3>{bank.title}</h3><p>{bank.desc}</p><div className="bank-meta"><span>{bank.count}</span><span className="free-tag">FREE</span></div></article>)}</div></section>
      <div className="lower-grid">
        <section className="panel" id="practice"><h3>Continue your practice</h3><div className="empty-state">Your practice history will appear here.<br/>Start with a question bank to create your first session.</div></section>
        <section className="panel" id="progress"><h3>Your progress</h3><div className="empty-state">Your progress is waiting to be measured.<br/>Complete a practice session to see your stats.</div></section>
      </div>
    </main>
  </div>;
}
