import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  FileText,
  Layers3,
  Menu,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

const SOURCE =
  "https://drive.google.com/file/d/1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ/view?usp=drivesdk";
const page = (n: number) => `${SOURCE}#page=${n}`;

type Screen = "components" | "projects" | "learn" | "fin" | "decision" | "test" | "search";

const searchItems = [
  { title: "Fin assembly", type: "Component", description: "Four fins, rings, attachment, and historical material selection.", pages: [7, 8] },
  { title: "Why 6061-T6 aluminum?", type: "Past design decision", description: "ATLAS 2025–26 compared G10 fiberglass with aluminum against flutter, stability, and apogee goals.", pages: [8] },
  { title: "Fin assembly deflection", type: "Test / lesson", description: "FEA and physical test used different load application setups; results are not directly equivalent.", pages: [47, 48] },
  { title: "Payload deployment lesson", type: "Flight + ground-test history", description: "FT2 deployment issue and later deployment-bag-cap ground testing.", pages: [36, 46] },
  { title: "The Tome of Knowledge", type: "Reference resource", description: "Listed in the report and Drive Resources. Article contents have not been inspected here.", pages: [29] },
];

function SourceLink({ n, children }: { n: number; children?: ReactNode }) {
  return (
    <a className="et-source" href={page(n)} target="_blank" rel="noreferrer">
      <FileText size={13} aria-hidden="true" />
      {children || `Report · p. ${n}`}
      <ExternalLink size={12} aria-hidden="true" />
    </a>
  );
}

function Status({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "amber" | "purple" | "green" }) {
  return <span className={`et-status et-status-${tone}`}>{children}</span>;
}

export function EvidenceTrail() {
  const [screen, setScreen] = useState<Screen>("components");
  const [expanded, setExpanded] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("All years");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return searchItems.filter((item) => {
      const matchesQuery = !q || `${item.title} ${item.description} ${item.type}`.toLowerCase().includes(q);
      const matchesYear = year === "All years" || item.title !== "Fin assembly deflection" || year === "2025–26";
      return matchesQuery && matchesYear;
    });
  }, [query, year]);

  const go = (to: Screen) => {
    setScreen(to);
    setMobileNav(false);
    if (to === "decision") setExpanded(true);
  };

  const searchFor = (value: string) => {
    setQuery(value);
    setScreen("search");
    setMobileNav(false);
  };

  return (
    <div className="evidence-trail">
      <style>{`
        .evidence-trail {
          --ink: #252234; --muted: #656274; --line: #e5e2eb; --paper: #fbfaf8;
          --panel: #fff; --purple: #4e2a84; --purple-soft: #f1ebf8; --plum: #36205b;
          --gold: #c68d31; --gold-soft: #fbf3e5; --sage: #e9f2ec; --sage-ink: #355b43;
          color: var(--ink); background: var(--paper); min-height: 100dvh;
          font-family: 'DM Sans', 'Aptos', sans-serif; font-size: 14px; line-height: 1.55;
        }
        .evidence-trail * { box-sizing: border-box; }
        .evidence-trail button, .evidence-trail input, .evidence-trail select { font: inherit; }
        .et-top { height: 62px; padding: 0 34px; display:flex; align-items:center; justify-content:space-between; background:var(--panel); border-bottom:1px solid var(--line); }
        .et-brand { display:flex; align-items:center; gap:12px; color:var(--ink); font-weight:700; letter-spacing:-.02em; }
        .et-mark { width:31px; height:31px; display:grid; place-items:center; background:var(--purple); color:white; border-radius:9px; font:700 12px 'Space Mono',monospace; }
        .et-brand small { display:block; color:var(--muted); font-size:10px; font-weight:500; letter-spacing:.09em; text-transform:uppercase; }
        .et-top-right { display:flex; align-items:center; gap:18px; }
        .et-search-trigger { width:min(260px, 28vw); border:1px solid var(--line); border-radius:7px; color:#807d8c; background:#fcfbfd; padding:8px 11px; display:flex; align-items:center; gap:8px; text-align:left; cursor:pointer; }
        .et-search-trigger span { flex:1; }
        .et-search-trigger kbd { font:11px 'Space Mono',monospace; color:#858292; border:1px solid var(--line); border-radius:4px; padding:1px 5px; }
        .et-context { color:var(--muted); font-size:12px; }
        .et-mobile-menu { display:none; border:0; background:none; color:var(--purple); padding:7px; cursor:pointer; }
        .et-shell { display:grid; grid-template-columns:244px minmax(0,1fr); max-width:1440px; margin:auto; min-height:calc(100dvh - 62px); }
        .et-sidebar { background:#f7f5f8; border-right:1px solid var(--line); padding:26px 16px 24px 23px; }
        .et-nav-label { color:#898695; font:10px 'Space Mono',monospace; letter-spacing:.1em; text-transform:uppercase; margin:4px 10px 10px; }
        .et-nav { display:flex; flex-direction:column; gap:3px; }
        .et-nav button { border:0; width:100%; text-align:left; display:flex; gap:10px; align-items:center; border-radius:7px; background:transparent; padding:9px 10px; color:#595666; cursor:pointer; }
        .et-nav button:hover { background:#eeebf2; }
        .et-nav button.active { color:var(--purple); font-weight:700; background:#ebe4f3; }
        .et-nav .et-count { margin-left:auto; color:#8f8b99; font:10px 'Space Mono',monospace; }
        .et-sidebar-rule { border:0; border-top:1px solid var(--line); margin:21px 5px; }
        .et-year-select { width:100%; padding:8px 9px; border:1px solid #ded9e5; border-radius:6px; color:#4e4a5c; background:white; }
        .et-side-note { margin:22px 7px 0; border-left:2px solid #c3b3d7; padding:3px 0 3px 10px; color:#757180; font-size:11px; line-height:1.55; }
        .et-main { padding:30px clamp(22px,4.5vw,64px) 70px; max-width:1140px; width:100%; }
        .et-breadcrumb { display:flex; align-items:center; gap:7px; color:#827f8c; font-size:12px; margin-bottom:22px; }
        .et-breadcrumb button { color:var(--purple); border:0; background:none; padding:0; cursor:pointer; }
        .et-title-row { display:flex; justify-content:space-between; align-items:flex-start; gap:20px; }
        .et-eyebrow { color:var(--purple); font:10px 'Space Mono',monospace; text-transform:uppercase; letter-spacing:.12em; margin-bottom:8px; }
        .et-title { font:600 clamp(28px,3.6vw,42px)/1.12 'Manrope',sans-serif; letter-spacing:-.045em; margin:0; color:#252134; }
        .et-subtitle { color:var(--muted); max-width:690px; font-size:15px; margin:11px 0 0; }
        .et-quiet-button { display:inline-flex; align-items:center; gap:7px; border:1px solid var(--line); background:#fff; color:#514d5d; border-radius:6px; padding:8px 11px; cursor:pointer; white-space:nowrap; }
        .et-quiet-button:hover { border-color:#c5b6d6; color:var(--purple); }
        .et-rule-title { display:flex; align-items:center; gap:12px; margin:28px 0 13px; color:#777382; font:10px 'Space Mono',monospace; text-transform:uppercase; letter-spacing:.1em; }
        .et-rule-title:after { content:""; height:1px; background:var(--line); flex:1; }
        .et-answer { border:1px solid #ded6e8; border-left:4px solid var(--purple); background:#fff; padding:19px 21px 18px; border-radius:8px; box-shadow:0 3px 14px rgba(48,34,69,.035); }
        .et-answer-head { display:flex; align-items:center; gap:8px; color:var(--purple); font:10px 'Space Mono',monospace; letter-spacing:.08em; text-transform:uppercase; }
        .et-answer p { font-size:15px; line-height:1.7; margin:9px 0 12px; max-width:850px; }
        .et-answer strong { color:#382254; }
        .et-answer-links { display:flex; flex-wrap:wrap; gap:8px; }
        .et-source { display:inline-flex; align-items:center; gap:5px; color:#4e2a84; font-size:11px; font-weight:700; text-decoration:none; border:1px solid #e2d8ed; padding:5px 7px; border-radius:5px; background:#fcfaff; }
        .et-source:hover { background:#f2edf8; text-decoration:underline; }
        .et-expander { width:100%; border:0; background:transparent; color:var(--purple); text-align:left; display:flex; align-items:center; justify-content:space-between; padding:13px 2px; cursor:pointer; font-weight:700; }
        .et-explainer { padding:0 1px 16px; }
        .et-explainer-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
        .et-explainer-card { border-top:2px solid #d9cde6; padding:11px 12px 9px; background:#f7f4fa; border-radius:0 0 6px 6px; }
        .et-explainer-card b { font-size:12px; display:block; margin-bottom:5px; }
        .et-explainer-card p { font-size:12px; line-height:1.55; color:#625e6d; margin:0; }
        .et-grid { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(240px,.85fr); gap:17px; }
        .et-card { border:1px solid var(--line); background:#fff; border-radius:8px; padding:17px; }
        .et-card h3 { font:600 15px 'Manrope',sans-serif; margin:0 0 12px; letter-spacing:-.02em; }
        .et-card p { color:#625f6d; margin:0; line-height:1.6; font-size:12px; }
        .et-map { display:flex; flex-direction:column; gap:8px; }
        .et-map-row { display:grid; grid-template-columns:24px 1fr auto; align-items:center; gap:10px; padding:9px 10px; background:#f8f7fa; border-radius:6px; color:#514e5c; font-size:12px; }
        .et-map-row strong { color:#332b40; font-size:12px; }
        .et-map-icon { color:var(--purple); display:grid; place-items:center; }
        .et-map-tag { color:#8a8693; font:10px 'Space Mono',monospace; }
        .et-connect { color:#918d98; font-size:11px; text-align:center; height:3px; }
        .et-callout { background:var(--gold-soft); border:1px solid #f0dfbc; border-radius:7px; padding:12px; margin-top:11px; }
        .et-callout b { color:#71551f; font-size:11px; display:flex; gap:6px; align-items:center; margin-bottom:4px; }
        .et-callout p { color:#695d48; }
        .et-cards-two { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .et-evidence-card { border:1px solid var(--line); border-radius:8px; background:#fff; padding:16px; }
        .et-evidence-card header { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:11px; }
        .et-evidence-card h3 { font:600 14px 'Manrope',sans-serif; margin:0; }
        .et-evidence-card p { font-size:12px; color:#666270; line-height:1.6; margin:9px 0; }
        .et-status { display:inline-flex; align-items:center; width:max-content; border-radius:99px; padding:3px 7px; font-size:10px; font-weight:700; }
        .et-status-neutral { background:#efedf2; color:#625e6b; }
        .et-status-amber { background:#fbf1dc; color:#765519; }
        .et-status-purple { background:#eee7f6; color:#4e2a84; }
        .et-status-green { background:var(--sage); color:var(--sage-ink); }
        .et-link-button { display:inline-flex; align-items:center; gap:6px; border:0; background:none; color:var(--purple); font-weight:700; font-size:12px; padding:3px 0; cursor:pointer; }
        .et-metric { display:flex; align-items:baseline; gap:7px; margin:7px 0 2px; color:#2e273b; }
        .et-metric strong { font:600 27px 'Manrope',sans-serif; letter-spacing:-.04em; }
        .et-metric span { color:#777281; font-size:11px; }
        .et-comparison { display:grid; grid-template-columns:1fr 1fr; gap:9px; margin:13px 0; }
        .et-measure { background:#f6f4f8; border-radius:6px; padding:10px; }
        .et-measure strong { display:block; color:#3e3450; font:600 20px 'Manrope',sans-serif; }
        .et-measure span { color:#6b6775; font-size:10px; }
        .et-search-panel { display:flex; align-items:center; gap:9px; border:1px solid #dcd6e3; background:white; border-radius:7px; padding:10px 13px; margin:24px 0 11px; }
        .et-search-panel input { flex:1; min-width:0; border:0; outline:none; color:var(--ink); background:transparent; }
        .et-search-label { font-size:10px; color:#7c7887; padding:4px 7px; background:#f5f3f7; border-radius:4px; white-space:nowrap; }
        .et-result { display:grid; grid-template-columns:1fr auto; gap:10px; border-bottom:1px solid var(--line); padding:14px 3px; }
        .et-result:last-child { border-bottom:0; }
        .et-result h3 { margin:0 0 4px; font:600 14px 'Manrope',sans-serif; }
        .et-result p { color:#6c6875; margin:0; font-size:12px; }
        .et-result-meta { display:flex; align-items:center; gap:7px; margin-top:7px; flex-wrap:wrap; }
        .et-result-pages { display:flex; gap:5px; align-items:center; }
        .et-lesson { padding:15px 17px; border:1px solid #e9dcbf; background:#fffcf5; border-radius:8px; }
        .et-lesson h3 { margin:0 0 8px; font:600 14px 'Manrope',sans-serif; }
        .et-lesson p { margin:7px 0; color:#5e584d; font-size:12px; line-height:1.65; }
        .et-lesson-row { display:flex; gap:8px; align-items:flex-start; }
        .et-lesson-row .bullet { color:#b07d26; font-size:18px; line-height:1; }
        .et-footer-source { display:flex; align-items:center; gap:8px; padding:13px 0; margin-top:10px; border-top:1px solid var(--line); color:#716d7a; font-size:11px; }
        .et-footer-source a { color:var(--purple); font-weight:700; text-decoration:none; }
        .et-tome { display:flex; align-items:center; justify-content:space-between; gap:12px; }
        .et-mobile-scrim { display:none; }
        @media(max-width:760px) {
          .et-top { height:58px; padding:0 15px; }
          .et-mobile-menu { display:block; }
          .et-top-right { gap:8px; }
          .et-context { display:none; }
          .et-search-trigger { width:42px; justify-content:center; padding:9px; }
          .et-search-trigger span,.et-search-trigger kbd { display:none; }
          .et-shell { display:block; min-height:calc(100dvh - 58px); }
          .et-sidebar { position:fixed; z-index:10; top:58px; bottom:0; left:0; width:min(280px,85vw); transform:translateX(-102%); transition:transform .2s ease; box-shadow:12px 0 30px rgba(37,30,48,.1); }
          .et-sidebar.open { transform:translateX(0); }
          .et-mobile-scrim.open { display:block; position:fixed; z-index:9; inset:58px 0 0; border:0; background:rgba(34,27,44,.22); }
          .et-main { padding:23px 17px 50px; }
          .et-title-row { display:block; }
          .et-title-row > .et-quiet-button { margin-top:14px; }
          .et-title { font-size:32px; }
          .et-subtitle { font-size:14px; }
          .et-grid,.et-cards-two { grid-template-columns:1fr; }
          .et-explainer-grid { grid-template-columns:1fr; }
          .et-answer { padding:16px; }
          .et-search-label { display:none; }
          .et-result { grid-template-columns:1fr; }
          .et-result-pages { padding-top:2px; }
          .et-tome { align-items:flex-start; flex-direction:column; }
        }
        @media(prefers-reduced-motion:reduce) { .et-sidebar { transition:none; } }
        .evidence-trail button:focus-visible,.evidence-trail a:focus-visible,.evidence-trail input:focus-visible,.evidence-trail select:focus-visible { outline:3px solid #9b79c2; outline-offset:2px; }
      `}</style>

      <header className="et-top">
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <button className="et-mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label={mobileNav ? "Close navigation" : "Open navigation"} aria-expanded={mobileNav}>
            {mobileNav ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="et-brand"><span className="et-mark">N</span><span>NUSTARS <small>Component Handbook</small></span></div>
        </div>
        <div className="et-top-right">
          <button className="et-search-trigger" onClick={() => go("search")} aria-label="Open sample search"><Search size={15} /><span>Search components, evidence…</span><kbd>/</kbd></button>
          <span className="et-context">Prototype · evidence-led</span>
        </div>
      </header>

      <button className={`et-mobile-scrim ${mobileNav ? "open" : ""}`} aria-label="Close navigation" onClick={() => setMobileNav(false)} />
      <div className="et-shell">
        <aside className={`et-sidebar ${mobileNav ? "open" : ""}`} aria-label="Handbook navigation">
          <div className="et-nav-label">Explore</div>
          <nav className="et-nav">
            <button className={screen === "components" ? "active" : ""} onClick={() => go("components")}><Layers3 size={16} />Components<span className="et-count">04</span></button>
            <button className={screen === "projects" ? "active" : ""} onClick={() => go("projects")}><FileText size={15} />Projects &amp; years</button>
            <button className={screen === "learn" ? "active" : ""} onClick={() => go("learn")}><BookOpen size={15} />Learn</button>
            <button className={screen === "fin" || screen === "decision" || screen === "test" ? "active" : ""} onClick={() => go("fin")}><ChevronRight size={15} />Fin assembly<span className="et-count">02</span></button>
            <button className={screen === "search" ? "active" : ""} onClick={() => go("search")}><Search size={15} />Search</button>
          </nav>
          <hr className="et-sidebar-rule" />
          <div className="et-nav-label">Year context</div>
          <select className="et-year-select" value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by year">
            <option>All years</option><option>2025–26</option>
          </select>
          <div className="et-side-note">Systems and components are the main route. Year is context—Drive itself is mostly arranged by academic year.</div>
          <hr className="et-sidebar-rule" />
          <div className="et-nav-label">Reference</div>
          <button className="et-link-button" onClick={() => searchFor("Tome of Knowledge")} style={{ margin: "3px 9px" }}><BookOpen size={14} />The Tome of Knowledge</button>
          <p style={{ fontSize: 10, color: "#817d8b", margin: "7px 9px" }}>Existing resource · article not inspected</p>
        </aside>

        <main className="et-main">
          {screen !== "components" && (
            <div className="et-breadcrumb"><button onClick={() => go("components")}>Components</button><ChevronRight size={13} />{screen === "search" ? "Search" : screen === "projects" ? "Projects & years" : screen === "learn" ? "Learn" : screen === "fin" ? "Fin assembly" : screen === "decision" ? "Past design decision" : "Test / lesson"}</div>
          )}

          {screen === "components" && <ComponentsHome go={go} searchFor={searchFor} />}
          {screen === "projects" && <ProjectsYears />}
          {screen === "learn" && <LearnReference go={go} />}
          {screen === "fin" && <FinOverview go={go} expanded={expanded} setExpanded={setExpanded} />}
          {screen === "decision" && <DecisionDetail expanded={expanded} setExpanded={setExpanded} go={go} />}
          {screen === "test" && <TestDetail go={go} />}
          {screen === "search" && <SearchResults query={query} setQuery={setQuery} results={results} go={go} />}
        </main>
      </div>
    </div>
  );
}

function ProjectsYears() {
  return <>
    <div className="et-eyebrow">Browse by project · year stays contextual</div>
    <div className="et-title-row"><div><h1 className="et-title">Projects &amp; years</h1><p className="et-subtitle">The archive is year-oriented; this view keeps the year visible without making it the component handbook’s primary route.</p></div><Status tone="neutral">One mapped project</Status></div>
    <div className="et-rule-title">Known project record</div>
    <section className="et-answer"><div className="et-answer-head"><FileText size={14} />2025–26 · Project ATLAS</div><p>The cited technical report documents the fin assembly, its past material decision, FEA, and a physical deflection test. The report is the source for this prototype’s component trail.</p><div className="et-answer-links"><SourceLink n={8}>Open report · p. 8</SourceLink><SourceLink n={47}>Open report · p. 47</SourceLink></div></section>
    <div className="et-rule-title">Archive coverage</div>
    <section className="et-grid"><div className="et-card"><h3>2025–26 · mapped</h3><p>Project ATLAS is the only project/year represented in this sample. Its material rationale and test evidence are historical records, not current approved guidance.</p><div className="et-callout"><b><ShieldAlert size={14} />Unmapped history</b><p>Older rockets, years, and their component histories are not yet mapped in this prototype. No additional projects or measurements are inferred.</p></div></div><div className="et-card"><h3>Why components first?</h3><p>Use Components to find the fin assembly, follow its interfaces, and open its evidence. Use this page to see the known project-year context—not as a substitute route through every archive folder.</p><div className="et-footer-source"><BookOpen size={14} />Drive’s archive is mainly arranged by academic year.</div></div></section>
  </>;
}

function LearnReference({ go }: { go: (s: Screen) => void }) {
  return <>
    <div className="et-eyebrow">Learn · existing references</div>
    <div className="et-title-row"><div><h1 className="et-title">Learn from the archive</h1><p className="et-subtitle">A small orientation layer around sources that are known to exist. Unread material stays clearly marked as unread.</p></div><Status tone="amber">Article not inspected</Status></div>
    <div className="et-rule-title">Reference resource</div>
    <section className="et-answer"><div className="et-answer-head"><BookOpen size={14} />The Tome of Knowledge</div><p>The Tome of Knowledge is listed as an existing reference resource in the report and Drive Resources. Its article contents have <strong>not</strong> been inspected for this prototype, so no lessons or claims are attributed to it here.</p><div className="et-answer-links"><SourceLink n={29}>Report reference · p. 29</SourceLink><a className="et-source" href={SOURCE} target="_blank" rel="noreferrer"><ExternalLink size={12} />Open source PDF</a></div></section>
    <div className="et-rule-title">Learn by following evidence</div>
    <section className="et-cards-two"><article className="et-evidence-card"><header><h3>Start with the part</h3><Status tone="purple">Component route</Status></header><p>Read the fin assembly overview, then expand the material rationale to separate the project’s answer from its reasoning.</p><button className="et-link-button" onClick={() => go("components")}>Components overview <ArrowRight size={13} /></button></article><article className="et-evidence-card"><header><h3>Check test limits</h3><Status tone="amber">Different setups</Status></header><p>Compare the FEA prediction with the single-fin physical test; neither should be presented as flight validation.</p><SourceLink n={47}>FEA · p. 47</SourceLink><span style={{ display: "inline-block", width: 7 }} /><SourceLink n={48}>Physical test · p. 48</SourceLink></article></section>
    <section className="et-footer-source"><FileText size={15} />Primary project context: Project ATLAS, 2025–26. <SourceLink n={8}>Report · p. 8</SourceLink></section>
  </>;
}

function ComponentsHome({ go, searchFor }: { go: (s: Screen) => void; searchFor: (q: string) => void }) {
  return <>
    <div className="et-eyebrow">Orientation · start with the hardware</div>
    <div className="et-title-row"><div><h1 className="et-title">Components</h1><p className="et-subtitle">Find a part first. Then follow its connections, design history, and the evidence we have.</p></div><button className="et-quiet-button" onClick={() => searchFor("")}><Search size={15} />Search handbook</button></div>
    <div className="et-rule-title">A quick answer, with its trail</div>
    <section className="et-answer">
      <div className="et-answer-head"><Check size={14} />Fin assembly · plain-language orientation</div>
      <p>The fin assembly is the rocket’s removable tail structure: <strong>four fins attach to three centering rings</strong>, and the assembly slides into or out of the aft airframe. The rings also center and secure the motor; the thrust plate transfers motor thrust into the airframe.</p>
      <div className="et-answer-links"><SourceLink n={7}>Report · pp. 7–8</SourceLink><button className="et-link-button" onClick={() => go("fin")}>Open Fin assembly <ArrowRight size={13} /></button></div>
    </section>
    <div className="et-rule-title">Browse by system · provisional groupings</div>
    <section className="et-grid">
      <div className="et-card">
        <h3>Component map</h3>
        <div className="et-map">
          <button className="et-map-row" onClick={() => go("fin")}><span className="et-map-icon"><Layers3 size={16} /></span><span><strong>Fin assembly</strong><br />fin can · rings · fasteners</span><span className="et-map-tag">AFT</span></button>
          <div className="et-connect">↕ integrated interfaces</div>
          <div className="et-map-row"><span className="et-map-icon"><CircleHelp size={16} /></span><span><strong>Airframe &amp; structures</strong><br />aft airframe receives assembly</span><span className="et-map-tag">MAPPED</span></div>
          <div className="et-map-row"><span className="et-map-icon"><CircleHelp size={16} /></span><span><strong>Propulsion</strong><br />75 mm motor mount arrangement</span><span className="et-map-tag">MAPPED</span></div>
          <div className="et-map-row"><span className="et-map-icon"><CircleHelp size={16} /></span><span><strong>Avionics</strong><br />No component evidence in this sample</span><span className="et-map-tag">NOT YET MAPPED</span></div>
          <div className="et-map-row"><span className="et-map-icon"><Layers3 size={16} /></span><span><strong>Integration &amp; interfaces</strong><br />fin can ↔ aft airframe ↔ motor</span><span className="et-map-tag">MAPPED</span></div>
          <div className="et-map-row"><span className="et-map-icon"><CircleHelp size={16} /></span><span><strong>Recovery</strong><br />No component evidence in this sample</span><span className="et-map-tag">NOT YET MAPPED</span></div>
          <div className="et-map-row"><span className="et-map-icon"><CircleHelp size={16} /></span><span><strong>Payload</strong><br />No component grouping mapped here</span><span className="et-map-tag">NOT YET MAPPED</span></div>
          <div className="et-map-row"><span className="et-map-icon"><CircleHelp size={16} /></span><span><strong>Communications &amp; video</strong><br />No component evidence in this sample</span><span className="et-map-tag">NOT YET MAPPED</span></div>
        </div>
        <p style={{ marginTop: 12 }}>These system groupings are provisional; follow a component’s connections rather than assuming a final taxonomy.</p>
      </div>
      <div className="et-card">
        <h3>Evidence in this trail</h3>
        <p>Start with the answer. Expand for context. Open the cited report page to inspect the original source.</p>
        <div className="et-callout"><b><ShieldAlert size={14} />One important boundary</b><p>ATLAS 2025–26 report evidence is historical. Approval or current guidance status is not stated here.</p></div>
        <button className="et-link-button" style={{ marginTop: 13 }} onClick={() => go("test")}>See the test discrepancy <ArrowRight size={13} /></button>
      </div>
    </section>
    <div className="et-rule-title">Traceable findings</div>
    <section className="et-cards-two">
      <article className="et-evidence-card"><header><h3>Why aluminum?</h3><Status tone="purple">Past design decision</Status></header><p>For ATLAS 2025–26, the report records why G10 fiberglass did not meet the combined goals.</p><button className="et-link-button" onClick={() => go("decision")}>Answer → explanation → source <ArrowRight size={13} /></button><div style={{ marginTop: 7 }}><SourceLink n={8}>Report · p. 8</SourceLink></div></article>
      <article className="et-evidence-card"><header><h3>Fin deflection evidence</h3><Status tone="amber">Different test setups</Status></header><div className="et-metric"><strong>0.238 in</strong><span>FEA prediction</span></div><p>At 128 lbf, physical test measured 0.542 in maximum deflection. Different setups; not flight validation.</p><button className="et-link-button" onClick={() => go("test")}>Open test and lesson <ArrowRight size={13} /></button></article>
    </section>
    <section className="et-footer-source"><FileText size={15} /> Primary source: <a href={page(8)} target="_blank" rel="noreferrer">Project ATLAS technical report, 2025–26</a> · report review status not stated.</section>
  </>;
}

function FinOverview({ go, expanded, setExpanded }: { go: (s: Screen) => void; expanded: boolean; setExpanded: (v: boolean) => void }) {
  return <>
    <div className="et-eyebrow">Component · Aft structure · 2025–26 context</div>
    <div className="et-title-row"><div><h1 className="et-title">Fin assembly</h1><p className="et-subtitle">A removable fin can and motor-support structure, documented in the Project ATLAS report.</p></div><Status tone="neutral">Review status not stated</Status></div>
    <div className="et-rule-title">Answer · what it does</div>
    <section className="et-answer"><div className="et-answer-head"><Check size={14} />Four fins · three rings · one removable assembly</div><p>Four fins are secured at their roots with <strong>#10-32 steel fasteners</strong>. The assembly slides into or out of the aft airframe. Its three centering rings are the thrust plate, split-ring “bananas,” and forward centering ring. Together, the rings center and secure the motor; the thrust plate carries thrust into the airframe. The report describes an integrated 75 mm motor mounting arrangement.</p><div className="et-answer-links"><SourceLink n={7}>Report · pp. 7–8</SourceLink><button className="et-link-button" onClick={() => go("decision")}>Why this material? <ArrowRight size={13} /></button></div></section>
    <button className="et-expander" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}><span>{expanded ? "Hide" : "Explain"} the material choice · ATLAS 2025–26</span>{expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>
    {expanded && <section className="et-explainer"><div className="et-explainer-grid"><div className="et-explainer-card"><b>1 · Starting point</b><p>G10 fiberglass was initially considered for the fins.</p></div><div className="et-explainer-card"><b>2 · Constraint</b><p>No G10 design met the apogee and stability goals while also achieving the required 50% fin-flutter margin.</p></div><div className="et-explainer-card"><b>3 · Recorded choice</b><p>The report selected 6061-T6 aluminum, citing 3770 ksi shear modulus (five times higher), more predictable properties, and cost-effectiveness.</p></div></div><p style={{ color: "#726e7b", fontSize: 11, margin: "10px 0 0" }}>This is a past project decision—not a statement of current approved guidance.</p><SourceLink n={8}>Open source evidence · p. 8</SourceLink></section>}
    <div className="et-rule-title">Connections · provisional map</div>
    <section className="et-grid">
      <div className="et-card"><h3>Where it meets the vehicle</h3><div className="et-map"><div className="et-map-row"><span className="et-map-icon"><Layers3 size={15} /></span><span><strong>Fin can</strong><br />This handbook’s route to Fin assembly</span><span className="et-map-tag">PART</span></div><div className="et-connect">↓ slides into / out of</div><div className="et-map-row"><span className="et-map-icon"><CircleHelp size={15} /></span><span><strong>Aft airframe</strong><br />Receives the assembly and thrust</span><span className="et-map-tag">STRUCTURE</span></div><div className="et-connect">↔ supports / centers</div><div className="et-map-row"><span className="et-map-icon"><CircleHelp size={15} /></span><span><strong>75 mm motor mount</strong><br />Integrated arrangement in the report</span><span className="et-map-tag">PROPULSION</span></div></div></div>
      <div className="et-card"><h3>Evidence boundary</h3><p>Report content covers configuration, a material selection rationale, FEA, and physical deflection testing. It does not by itself establish current approval or flight validation.</p><div className="et-callout"><b><ShieldAlert size={14} />Keep the setups distinct</b><p>FEA: 127.7 lbf normal load on two collinear fins. Physical test: load at a single fin tip. The measured result is not a like-for-like reproduction of the model.</p></div><button className="et-link-button" onClick={() => go("test")} style={{ marginTop: 9 }}>Review test details <ArrowRight size={13} /></button></div>
    </section>
    <div className="et-rule-title">More in this component trail</div>
    <section className="et-cards-two"><article className="et-evidence-card"><header><h3>Past design decision</h3><Status tone="purple">Historical evidence</Status></header><p>Why G10 was set aside for this project’s fin design.</p><button className="et-link-button" onClick={() => go("decision")}>Open decision <ArrowRight size={13} /></button></article><article className="et-evidence-card"><header><h3>Test / lesson</h3><Status tone="amber">Evidence limits visible</Status></header><p>0.238 in predicted versus 0.542 in measured at 128 lbf—with setup mismatch explained.</p><button className="et-link-button" onClick={() => go("test")}>Open test details <ArrowRight size={13} /></button></article></section>
  </>;
}

function DecisionDetail({ expanded, setExpanded, go }: { expanded: boolean; setExpanded: (v: boolean) => void; go: (s: Screen) => void }) {
  return <>
    <div className="et-eyebrow">Fin assembly · historical record</div><div className="et-title-row"><div><h1 className="et-title">Why 6061-T6?</h1><p className="et-subtitle">A past design choice recorded for Project ATLAS, 2025–26—not current approved guidance.</p></div><Status tone="purple">Historical evidence</Status></div>
    <div className="et-rule-title">Answer</div><section className="et-answer"><div className="et-answer-head"><Check size={14} />The report selected 6061-T6 aluminum for ATLAS fins</div><p>G10 fiberglass was initially considered, but no G10 design met the project’s apogee and stability goals while also achieving its required <strong>50% fin-flutter margin</strong>.</p><div className="et-answer-links"><SourceLink n={8}>Original report · p. 8</SourceLink></div></section>
    <button className="et-expander" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}><span>{expanded ? "Collapse" : "Expand"} the reasoning</span>{expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>
    {expanded && <section className="et-explainer"><div className="et-explainer-grid"><div className="et-explainer-card"><b>Design constraint</b><p>The selected design had to satisfy apogee, stability, and the required flutter margin together.</p></div><div className="et-explainer-card"><b>Material property cited</b><p>The report says aluminum’s shear modulus is five times higher: 3770 ksi.</p></div><div className="et-explainer-card"><b>Other stated reasons</b><p>More predictable material properties and cost-effectiveness.</p></div></div></section>}
    <div className="et-rule-title">Source, status, and limits</div><section className="et-grid"><div className="et-card"><h3>Read the cited page</h3><p>The report’s material rationale and flutter-margin comparison are on page 8. See surrounding assembly description on pages 7–8.</p><div style={{ display:"flex",gap:8,flexWrap:"wrap",marginTop:12 }}><SourceLink n={8}>Open p. 8</SourceLink><SourceLink n={7}>Open p. 7</SourceLink></div></div><div className="et-card"><h3>How to use this evidence</h3><p>This explains a documented historical decision in one project year. It does not establish a current standard, approval, or recommendation for a new design.</p><div className="et-callout"><b><CircleHelp size={14} />Still open</b><p>Current review / approval status is not stated in the cited report excerpt.</p></div></div></section>
    <div className="et-rule-title">Related evidence</div><section className="et-evidence-card"><header><h3>Fin assembly deflection</h3><Status tone="amber">Separate test setup</Status></header><p>The report includes FEA and physical deflection test results. The load application differs; see the comparison before drawing conclusions.</p><button className="et-link-button" onClick={() => go("test")}>Open test / lesson <ArrowRight size={13} /></button></section>
  </>;
}

function TestDetail({ go }: { go: (s: Screen) => void }) {
  return <>
    <div className="et-eyebrow">Fin assembly · test / lesson</div><div className="et-title-row"><div><h1 className="et-title">Two setups, one caution</h1><p className="et-subtitle">The report compares a model with a physical test, but the load application was not the same.</p></div><Status tone="amber">Not flight validation</Status></div>
    <div className="et-rule-title">Answer · keep the results separate</div><section className="et-answer"><div className="et-answer-head"><ShieldAlert size={14} />Do not treat these as matching measurements</div><p>FEA predicted <strong>0.238 in</strong> maximum assembly deformation under a 127.7 lbf normal load on two collinear fins. In a separate physical test, at 128 lbf applied to a single fin tip, the maximum measured deflection was <strong>0.542 in</strong>, measured 1 in from the leading edge. Different setups; this is not proof of flight validation.</p><div className="et-answer-links"><SourceLink n={47}>FEA source · p. 47</SourceLink><SourceLink n={48}>Physical test · p. 48</SourceLink></div></section>
    <div className="et-rule-title">Side-by-side evidence</div><section className="et-cards-two">
      <article className="et-evidence-card"><header><h3>FEA prediction</h3><Status tone="purple">Analysis</Status></header><div className="et-metric"><strong>0.238 in</strong><span>maximum assembly deformation</span></div><p>127.7 lbf normal load applied to two collinear fins.</p><SourceLink n={47}>Report · p. 47</SourceLink></article>
      <article className="et-evidence-card"><header><h3>Physical measurement</h3><Status tone="amber">Test result</Status></header><div className="et-metric"><strong>0.542 in</strong><span>maximum measured at 128 lbf</span></div><p>Load applied to one fin tip; maximum was measured 1 in from the leading edge.</p><SourceLink n={48}>Report · p. 48</SourceLink></article>
    </section>
    <div className="et-rule-title">What the report says—and does not say</div><section className="et-grid">
      <div className="et-card"><h3>Test series and inspection</h3><p>Physical deflection test loads were 0, 53, 100, 137, and 151.5 lbf, applied at a single fin tip, with deflection measured at three points.</p><div className="et-callout"><b><Check size={14} />Post-test inspection</b><p>No plastic deformation was found; measured flatness was within ±0.005 in.</p></div><p style={{ marginTop: 9 }}>This inspection result is not flight validation.</p><SourceLink n={48}>Report · p. 48</SourceLink></div>
      <div className="et-card"><h3>Why the values differ</h3><p>The report attributes the difference in part to fixture tilt and differing load application:</p><div className="et-comparison"><div className="et-measure"><strong>Fin edge</strong><span>Physical test load</span></div><div className="et-measure"><strong>Surface center</strong><span>FEA load</span></div></div><p>The test applied force at the fin edge; FEA applied it at the center of the fin surface. The setups are not directly interchangeable.</p></div>
    </section>
    <div className="et-rule-title">Adjacent lesson · payload deployment</div><section className="et-lesson"><header style={{ display:"flex",justifyContent:"space-between",gap:8,alignItems:"center" }}><h3>Flight event and later ground test are different evidence</h3><Status tone="green">Ground test only</Status></header><div className="et-lesson-row"><span className="bullet">•</span><p><strong>FT2 · 2026-04-19:</strong> vehicle launched and recovered, but payload deployment failed. The payload parachute opened early and tangled with drogue shock cords; a damaged slip ring interrupted electrical continuity to Piranha line cutters. <SourceLink n={36}>p. 36</SourceLink></p></div><div className="et-lesson-row"><span className="bullet">•</span><p><strong>2026-04-29:</strong> payload deployment bag-cap ground test reported two tests with no tangle and the cap separating as intended. This is not flight validation; FT3 was still planned in the report. <SourceLink n={46}>p. 46</SourceLink></p></div></section>
    <div className="et-rule-title">Where next?</div><section className="et-cards-two"><article className="et-evidence-card"><header><h3>Return to component</h3><Status>Fin assembly</Status></header><p>Review configuration, connections, and material rationale.</p><button className="et-link-button" onClick={() => go("fin")}>Fin assembly overview <ArrowRight size={13} /></button></article><article className="et-evidence-card"><header><h3>Open original report</h3><Status tone="neutral">Primary source</Status></header><p>Use original PDF pages for context; this interface is an orientation layer, not a substitute.</p><SourceLink n={47}>Start at p. 47</SourceLink></article></section>
  </>;
}

function SearchResults({ query, setQuery, results, go }: { query: string; setQuery: (v: string) => void; results: typeof searchItems; go: (s: Screen) => void }) {
  return <>
    <div className="et-eyebrow">Local prototype behavior</div><div className="et-title-row"><div><h1 className="et-title">Search the handbook</h1><p className="et-subtitle">Search this small sample index of component and evidence entries.</p></div><Status tone="amber">Not connected to Drive</Status></div>
    <label className="et-search-panel"><Search size={17} /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “fin”, “aluminum”, “deflection”…" aria-label="Search sample handbook" /><span className="et-search-label">SAMPLE SEARCH · LOCAL</span>{query && <button className="et-link-button" aria-label="Clear search" onClick={() => setQuery("")}><X size={15} /></button>}</label>
    <p style={{ color:"#7c7885",fontSize:11,margin:"0 0 13px" }}>{results.length} sample {results.length === 1 ? "result" : "results"} · no Google Drive query is sent.</p>
    <section className="et-card" aria-live="polite">
      {results.length ? results.map((item) => <article className="et-result" key={item.title}><div><h3>{item.title}</h3><p>{item.description}</p><div className="et-result-meta"><Status tone={item.type.includes("Past") ? "purple" : item.type.includes("test") || item.type.includes("Flight") ? "amber" : "neutral"}>{item.type}</Status><span style={{ fontSize:10,color:"#7d7987" }}>2025–26 context</span></div></div><div className="et-result-pages">{item.pages.map((n) => <SourceLink key={n} n={n}>p. {n}</SourceLink>)}<a className="et-link-button" aria-label={`Open original source for ${item.title}`} href={page(item.pages[0])} target="_blank" rel="noreferrer"><ArrowRight size={15} /></a></div></article>) : <div style={{ padding:"34px 12px",textAlign:"center" }}><Search size={22} color="#786891" /><h3 style={{ fontFamily:"Manrope",fontSize:15 }}>No matching sample entries</h3><p style={{ color:"#777382",fontSize:12 }}>Try a component name or evidence term. This index is intentionally limited.</p></div>}
    </section>
    <div className="et-footer-source"><BookOpen size={15} />The Tome of Knowledge is listed as an existing reference resource. Its article content has not been inspected. <SourceLink n={29}>Report · p. 29</SourceLink></div>
  </>;
}
