import { useState } from "react";
import {
  ArrowLeft,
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

type View = "components" | "projects" | "learn" | "fin" | "decision" | "test" | "search" | "resources";
type BlueprintPart = "nose" | "payload" | "avionics" | "communications" | "recovery" | "airframe" | "finAssembly" | "motorMount";

const REPORT =
  "https://drive.google.com/file/d/1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ/view?usp=drivesdk";
const pageUrl = (page: number) => `${REPORT}#page=${page}`;

const systems = [
  { name: "Structures", note: "Fin assembly · aft-airframe interface", part: "finAssembly" as BlueprintPart },
  { name: "Propulsion", note: "Motor mount · thrust path example", part: "motorMount" as BlueprintPart },
  { name: "Avionics", note: "Electronics · power · flight data", part: "avionics" as BlueprintPart },
  { name: "Recovery", note: "Parachutes · deployment · harnesses", part: "recovery" as BlueprintPart },
  { name: "Payload", note: "Payload bay · deployment hardware", part: "payload" as BlueprintPart },
  { name: "Communications & video", note: "Communications and video systems", part: "communications" as BlueprintPart },
  { name: "Integration & interfaces", note: "Connections between systems · fin-can interface example", part: "airframe" as BlueprintPart },
];

const blueprintPartDetails: Record<BlueprintPart, { label: string; available: boolean }> = {
  nose: { label: "Nose cone", available: false },
  payload: { label: "Payload bay", available: false },
  avionics: { label: "Avionics bay", available: false },
  communications: { label: "Communications & video", available: false },
  recovery: { label: "Recovery system", available: false },
  airframe: { label: "Aft airframe interface", available: true },
  finAssembly: { label: "Fin assembly", available: true },
  motorMount: { label: "Motor mount", available: true },
};

const searchEntries = [
  { title: "Fin assembly overview", type: "Component", year: "2025–26", page: 7, view: "fin" as View },
  { title: "Why ATLAS selected 6061-T6 aluminum", type: "Design decision", year: "2025–26", page: 8, view: "decision" as View },
  { title: "Fin assembly deflection: FEA and physical test", type: "Test & lesson", year: "2025–26", page: 47, view: "test" as View },
  { title: "Payload deployment: flight report", type: "Flight lesson", year: "2025–26", page: 36, view: "test" as View },
  { title: "Deployment bag-cap ground test", type: "Ground test", year: "2025–26", page: 46, view: "test" as View },
];

export function GuidedPath() {
  const [view, setView] = useState<View>("components");
  const [menuOpen, setMenuOpen] = useState(false);
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [unmappedPart, setUnmappedPart] = useState<BlueprintPart | null>(null);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("All years");
  const [searchSubmitted, setSearchSubmitted] = useState(false);

  const go = (next: View) => {
    setView(next);
    setMenuOpen(false);
    setUnmappedPart(null);
    if (next !== "search") setSearchSubmitted(false);
  };

  const selectBlueprintPart = (part: BlueprintPart) => {
    if (blueprintPartDetails[part].available) {
      go("fin");
      return;
    }
    setUnmappedPart(part);
  };

  const filteredResults = searchEntries.filter((entry) => {
    const matchesText = `${entry.title} ${entry.type} ${entry.year}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (year === "All years" || entry.year === year);
  });

  const nav = (
    <nav className="gp-nav" aria-label="Handbook">
      <button className={`gp-navitem ${view === "components" || view === "fin" ? "active" : ""}`} onClick={() => go("components")}>
        <Layers3 size={17} strokeWidth={1.8} /> <span>Components</span>
      </button>
      <button className={`gp-navitem ${view === "projects" ? "active" : ""}`} onClick={() => go("projects")}>
        <FileText size={17} strokeWidth={1.8} /> <span>Projects &amp; years</span>
      </button>
      <button className={`gp-navitem ${view === "learn" || view === "resources" ? "active" : ""}`} onClick={() => go("learn")}>
        <BookOpen size={17} strokeWidth={1.8} /> <span>Learn</span>
      </button>
      <button className={`gp-navitem ${view === "search" ? "active" : ""}`} onClick={() => go("search")}>
        <Search size={17} strokeWidth={1.8} /> <span>Search archive</span>
        <small>sample</small>
      </button>
      <button className={`gp-navitem ${view === "resources" ? "active" : ""}`} onClick={() => go("resources")}>
        <BookOpen size={17} strokeWidth={1.8} /> <span>Reference shelf</span>
      </button>
    </nav>
  );

  const sourceLink = (page: number, label = `Report · p. ${page}`) => (
    <a className="gp-source-link" href={pageUrl(page)} target="_blank" rel="noreferrer">
      <FileText size={14} /> {label} <ExternalLink size={12} />
    </a>
  );

  return (
    <div className="guided-path">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap');
        .guided-path{--ink:#252333;--muted:#6f6d7d;--purple:#4e2a84;--purple-deep:#38205f;--lav:#f0ebf7;--lav2:#e4d9f1;--paper:#fbfaf8;--line:#e7e3e9;--mint:#e9f2ed;--green:#315f49;--amber:#f8f0df;--amber-ink:#755b25;min-height:100dvh;background:var(--paper);color:var(--ink);font-family:'DM Sans',sans-serif;font-size:14px;line-height:1.55}
        .guided-path *{box-sizing:border-box}
        .gp-shell{min-height:100dvh;display:grid;grid-template-columns:238px minmax(0,1fr)}
        .gp-sidebar{background:#f4f1f7;border-right:1px solid #e4deea;padding:23px 16px 20px;display:flex;flex-direction:column;gap:29px}
        .gp-brand{display:flex;align-items:center;gap:11px;padding:0 8px;color:var(--purple-deep)}
        .gp-mark{width:33px;height:33px;border-radius:11px;background:var(--purple);display:grid;place-items:center;color:#fff;font-family:Manrope,sans-serif;font-weight:800;font-size:15px;letter-spacing:-1px}
        .gp-brand-name{font:800 14px Manrope,sans-serif;letter-spacing:-.3px;color:#302340}
        .gp-brand-sub{font:10px 'DM Mono',monospace;color:#777181;letter-spacing:.04em}
        .gp-nav{display:grid;gap:5px}
        .gp-navitem{border:0;background:transparent;text-align:left;color:#615d6b;padding:10px 11px;border-radius:9px;display:flex;align-items:center;gap:11px;font:600 13px 'DM Sans',sans-serif;cursor:pointer;transition:background .18s,color .18s}
        .gp-navitem:hover{background:#eae4f0;color:var(--purple-deep)}
        .gp-navitem.active{background:#e9e2f1;color:var(--purple-deep);box-shadow:inset 3px 0 var(--purple)}
        .gp-navitem small{margin-left:auto;font:10px 'DM Mono',monospace;color:#857a91}
        .gp-sidebar-bottom{margin-top:auto;border-top:1px solid #e1dce6;padding:17px 8px 2px}
        .gp-sidebar-bottom strong{font:700 11px Manrope,sans-serif;display:block;color:#51495d;margin-bottom:5px}
        .gp-sidebar-bottom p{font-size:11px;color:#797483;margin:0}
        .gp-sidebar-bottom a{display:inline-flex;gap:5px;align-items:center;margin-top:10px;color:var(--purple);font-size:11px;font-weight:700;text-decoration:none}
        .gp-workspace{min-width:0}
        .gp-topbar{height:61px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 36px;background:rgba(251,250,248,.92)}
        .gp-breadcrumb{display:flex;gap:9px;align-items:center;color:#898593;font-size:12px}
        .gp-breadcrumb strong{color:#3f3b48;font-weight:600}
        .gp-top-actions{display:flex;align-items:center;gap:15px}
        .gp-top-note{font:10px 'DM Mono',monospace;color:#827e89}
        .gp-search-trigger{height:33px;padding:0 10px;border:1px solid var(--line);background:#fff;border-radius:7px;color:#656170;display:flex;align-items:center;gap:8px;font:12px 'DM Sans',sans-serif;cursor:pointer}
        .gp-search-trigger kbd{font:10px 'DM Mono',monospace;color:#8b8791;background:#f7f6f8;padding:2px 5px;border-radius:3px}
        .gp-mobile-menu{display:none}
        .gp-main{max-width:1110px;margin:0 auto;padding:39px 44px 64px}
        .gp-eyebrow{font:500 10px 'DM Mono',monospace;letter-spacing:.11em;text-transform:uppercase;color:var(--purple);display:flex;align-items:center;gap:8px}
        .gp-eyebrow:before{content:"";display:block;width:17px;height:1px;background:#9c82bd}
        .gp-heading{font:700 clamp(28px,3.5vw,39px)/1.15 Manrope,sans-serif;letter-spacing:-1.3px;margin:11px 0 9px;color:#292634}
        .gp-lede{font-size:14px;max-width:600px;color:#696675;margin:0}
        .gp-blueprint-panel{margin-top:26px;overflow:hidden;border-radius:14px;background:#10254d;color:#eef4ff;box-shadow:0 12px 28px rgba(31,43,73,.12)}
        .gp-blueprint-head{padding:19px 21px 12px;display:flex;justify-content:space-between;align-items:flex-start;gap:14px}
        .gp-blueprint-head small{display:block;color:#a7bddf;font:10px 'DM Mono',monospace;letter-spacing:.1em;text-transform:uppercase;margin-bottom:5px}
        .gp-blueprint-head h2{font:700 17px Manrope,sans-serif;letter-spacing:-.3px;margin:0;color:#fff}
        .gp-blueprint-head p{font-size:11px;color:#c1cee2;margin:4px 0 0}
        .gp-blueprint-legend{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:flex-end;color:#c5d2e7;font:9px 'DM Mono',monospace;padding-top:4px}
        .gp-blueprint-legend span{display:inline-flex;align-items:center;gap:5px}
        .gp-blueprint-legend i{width:8px;height:8px;border-radius:50%;background:#8de1d6;display:inline-block}
        .gp-blueprint-legend .unmapped-dot{background:#7c8da8}
        .gp-blueprint-canvas{padding:0 10px 7px}
        .gp-blueprint-svg{display:block;width:100%;height:auto}
        .gp-blueprint-grid{fill:url(#blueprint-grid)}
        .gp-blueprint-outline{fill:#18345e;stroke:#d4e3ff;stroke-width:2.2}
        .gp-blueprint-detail{fill:none;stroke:#a7bedf;stroke-width:1.2}
        .gp-blueprint-muted{fill:#a8bddb;font:10px 'DM Mono',monospace;letter-spacing:.06em}
        .gp-blueprint-label{fill:#f4f7ff;font:600 12px 'DM Sans',sans-serif}
        .gp-blueprint-status{fill:#9fe4dc;font:9px 'DM Mono',monospace;letter-spacing:.03em}
        .gp-blueprint-zone{cursor:pointer}
        .gp-blueprint-zone .blueprint-hit{fill:#162e55;stroke:#4b6590;stroke-width:1}
        .gp-blueprint-zone.available .blueprint-hit{stroke:#64bcb7}
        .gp-blueprint-zone:hover .blueprint-hit,.gp-blueprint-zone:focus-visible .blueprint-hit{fill:#264879;stroke:#d3e4ff;stroke-width:2}
        .gp-blueprint-zone:focus-visible{outline:none}
        .gp-blueprint-zone.unmapped .gp-blueprint-status{fill:#b3c0d4}
        .gp-blueprint-leader{stroke:#7996c1;stroke-width:1;fill:none}
        .gp-blueprint-unmapped{margin:0 19px 17px;padding:10px 12px;border:1px solid rgba(226,234,248,.22);border-radius:8px;background:rgba(255,255,255,.07);color:#e4ebf6;font-size:11px}
        .gp-blueprint-caption{padding:0 20px 17px;color:#aebed6;font-size:10px}
        .gp-blueprint-caption strong{color:#dce7f8}
        .gp-blueprint-mobile-list{display:none}
        .gp-section-heading{display:flex;justify-content:space-between;align-items:end;margin:33px 0 12px}
        .gp-section-heading h2{font:700 17px Manrope,sans-serif;letter-spacing:-.35px;margin:0;color:#312e3b}
        .gp-section-heading p{font-size:11px;color:#817d89;margin:4px 0 0}
        .gp-muted-label{font:10px 'DM Mono',monospace;letter-spacing:.04em;color:#898491}
        .gp-system-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
        .gp-system{min-height:92px;text-align:left;display:flex;align-items:flex-start;gap:12px;padding:14px 14px;border:1px solid var(--line);background:#fff;border-radius:10px;cursor:pointer;color:inherit;font:inherit;transition:border-color .18s,background .18s}
        .gp-system:hover{border-color:#c4b3d6;background:#fdfbff}
        .gp-system-icon{width:29px;height:29px;border-radius:8px;display:grid;place-items:center;background:#f0ebf6;color:var(--purple);flex:none}
        .gp-system strong{display:block;font:700 13px Manrope,sans-serif;color:#34313d;margin:1px 0 3px}
        .gp-system span{display:block;color:#777381;font-size:10px;line-height:1.4}
        .gp-system em{margin-left:auto;font:9px 'DM Mono',monospace;color:#84739a;font-style:normal;white-space:nowrap}
        .gp-feature-row{margin-top:24px;display:grid;grid-template-columns:1.05fr .95fr;gap:14px}
        .gp-panel{border:1px solid var(--line);border-radius:11px;background:#fff;padding:18px}
        .gp-panel-kicker{font:10px 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.08em;color:#8a8492}
        .gp-component-link{width:100%;text-align:left;border:0;background:none;padding:13px 0 3px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;color:inherit}
        .gp-component-link strong{display:block;font:700 15px Manrope,sans-serif;color:#3c3150}
        .gp-component-link span{font-size:11px;color:#777381}
        .gp-link-arrow{color:var(--purple)}
        .gp-flow{display:flex;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap}
        .gp-flow-item{font-size:10px;padding:6px 8px;background:#f3f0f6;border-radius:5px;color:#5d5369}
        .gp-flow-arrow{color:#a39ca9;font-size:12px}
        .gp-year-line{display:flex;align-items:center;gap:9px;margin-top:17px;padding-top:13px;border-top:1px solid #f0edf1;color:#746f7c;font-size:11px}
        .gp-year-pill{font:10px 'DM Mono',monospace;color:var(--purple);background:#f0ebf6;padding:4px 7px;border-radius:4px}
        .gp-tome{background:#faf8fc}
        .gp-tome p{font-size:12px;color:#6f6b78;margin:10px 0 12px}
        .gp-inline-link{color:var(--purple);font-weight:700;text-decoration:none;display:inline-flex;align-items:center;gap:6px;font-size:11px}
        .gp-inline-link:hover{text-decoration:underline}
        .gp-path{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:27px 0 26px}
        .gp-path-step{position:relative;padding:0 11px 0 0}
        .gp-path-step:not(:last-child):after{content:"";position:absolute;top:14px;left:34px;right:7px;height:1px;background:#d9d3df}
        .gp-step-button{position:relative;z-index:1;border:0;background:transparent;padding:0;text-align:left;cursor:pointer;color:#777381;display:flex;align-items:center;gap:9px}
        .gp-step-number{width:28px;height:28px;border:1px solid #dcd6e2;border-radius:50%;display:grid;place-items:center;background:var(--paper);font:11px 'DM Mono',monospace;flex:none}
        .gp-step-button.current{color:var(--purple);font-weight:700}
        .gp-step-button.current .gp-step-number{border-color:var(--purple);background:var(--purple);color:#fff}
        .gp-step-button.done .gp-step-number{border-color:#93b59d;color:#315f49;background:#edf5ef}
        .gp-step-label{font-size:10px;line-height:1.25}
        .gp-detail-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:15px}
        .gp-back{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:0;color:#706b79;font-size:11px;cursor:pointer}
        .gp-context{display:flex;align-items:center;gap:7px;font:10px 'DM Mono',monospace;color:#8b8691}
        .gp-context span{padding:4px 7px;border-radius:4px;background:#f0ebf6;color:var(--purple)}
        .gp-detail-title{font:700 clamp(27px,3vw,34px)/1.15 Manrope,sans-serif;letter-spacing:-1px;margin:4px 0 8px}
        .gp-detail-intro{font-size:13px;color:#6e6a77;max-width:690px;margin:0}
        .gp-callout{margin:19px 0;padding:15px 17px;border-left:3px solid #8b71ab;background:#f1edf6;border-radius:0 8px 8px 0;color:#51445f}
        .gp-callout strong{display:block;font:700 13px Manrope,sans-serif;margin-bottom:4px;color:#403452}
        .gp-callout p{margin:0;font-size:12px}
        .gp-caution{display:flex;gap:10px;align-items:flex-start;background:var(--amber);color:var(--amber-ink);padding:12px 14px;border-radius:8px;font-size:11px;margin:15px 0}
        .gp-caution svg{flex:none;margin-top:1px}
        .gp-content-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(215px,.75fr);gap:14px;align-items:start;margin-top:18px}
        .gp-card{border:1px solid var(--line);border-radius:10px;background:#fff;padding:18px}
        .gp-card h3{font:700 14px Manrope,sans-serif;margin:0 0 9px;color:#36323f}
        .gp-card p{font-size:12px;color:#6f6b78;margin:0 0 9px}
        .gp-facts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:13px}
        .gp-fact{padding:10px;background:#f8f6f9;border-radius:7px}
        .gp-fact strong{display:block;font:700 12px Manrope,sans-serif;color:#413651}
        .gp-fact span{display:block;color:#787482;font-size:10px;margin-top:2px}
        .gp-source-box{background:#f8f6f9}
        .gp-source-box .gp-source-link{margin-top:8px}
        .gp-source-link{display:inline-flex;align-items:center;gap:6px;color:var(--purple);font-size:10px;font-weight:700;text-decoration:none}
        .gp-source-link:hover{text-decoration:underline}
        .gp-schematic{border:1px solid #e9e4ec;background:#fcfbfd;border-radius:9px;padding:12px;margin:13px 0}
        .gp-schematic-title{font:10px 'DM Mono',monospace;letter-spacing:.06em;color:#898491;text-transform:uppercase;margin-bottom:11px}
        .gp-rocket-diagram{height:129px;display:flex;align-items:center;justify-content:center;gap:14px;position:relative}
        .gp-body-tube{height:105px;width:37px;border:2px solid #87749c;border-radius:18px 18px 8px 8px;position:relative;background:linear-gradient(90deg,#f0ebf6,#fff)}
        .gp-body-tube:before{content:"";position:absolute;top:22px;left:-10px;width:53px;height:4px;background:#856da0;border-radius:2px;box-shadow:0 24px #b7a5c6,0 49px #856da0}
        .gp-body-tube:after{content:"";position:absolute;bottom:-12px;left:-11px;width:20px;height:28px;border-left:2px solid #856da0;border-bottom:2px solid #856da0;transform:skewY(-28deg)}
        .gp-diagram-label{font-size:10px;color:#716b7b;max-width:100px}
        .gp-diagram-label strong{color:#453858;font-weight:700}
        .gp-diagram-caption{font-size:10px;color:#8c8791;margin-top:5px}
        .gp-expand{margin-top:11px;border:1px solid #e9e4ec;border-radius:8px;background:#fff}
        .gp-expand summary{padding:11px 13px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;color:#51465f}
        .gp-expand summary::-webkit-details-marker{display:none}
        .gp-expand summary:after{content:"+";font:16px 'DM Mono',monospace;color:var(--purple)}
        .gp-expand[open] summary:after{content:"−"}
        .gp-expand-content{padding:0 13px 13px;font-size:11px;color:#6d6875}
        .gp-expand-content p{margin:0}
        .gp-evidence-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:13px 0}
        .gp-evidence{border-radius:9px;padding:14px;border:1px solid #e6e1e9;background:#faf9fb}
        .gp-evidence .label{font:10px 'DM Mono',monospace;text-transform:uppercase;letter-spacing:.06em;color:#7b7483}
        .gp-evidence .metric{font:700 25px Manrope,sans-serif;letter-spacing:-.7px;color:#3e3151;margin:6px 0 2px}
        .gp-evidence p{font-size:10px;color:#706b79;margin:0}
        .gp-evidence.test{background:#f4f7f3;border-color:#e0e9df}
        .gp-evidence.test .metric{color:#35624b}
        .gp-diff{display:flex;align-items:center;justify-content:center;gap:6px;text-align:center;font:10px 'DM Mono',monospace;color:#7c7681;margin:-1px 0 12px}
        .gp-diff strong{color:#5f526e}
        .gp-table{width:100%;border-collapse:collapse;font-size:10px}
        .gp-table th{text-align:left;font:10px 'DM Mono',monospace;color:#827d89;padding:7px 8px;border-bottom:1px solid #eae6ed}
        .gp-table td{padding:7px 8px;color:#524e5b;border-bottom:1px solid #f0edf1}
        .gp-table td:last-child{font-family:'DM Mono',monospace}
        .gp-status{display:inline-flex;align-items:center;gap:5px;border-radius:4px;padding:3px 6px;background:#f4efe1;color:#755c2b;font:9px 'DM Mono',monospace}
        .gp-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px}
        .gp-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid #d8d0e0;color:#4b3b60;background:#fff;border-radius:7px;padding:9px 12px;font:700 11px 'DM Sans',sans-serif;cursor:pointer;text-decoration:none}
        .gp-btn:hover{background:#f4f0f7;border-color:#baaaca}
        .gp-btn.primary{background:var(--purple);color:#fff;border-color:var(--purple)}
        .gp-btn.primary:hover{background:var(--purple-deep)}
        .gp-actions-note{font-size:10px;color:#898491}
        .gp-search-head{display:flex;gap:8px;margin:22px 0 10px}
        .gp-search-input{flex:1;min-width:0;border:1px solid #dcd6e2;border-radius:8px;padding:11px 12px;background:#fff;font:13px 'DM Sans',sans-serif;color:#302d39;outline:none}
        .gp-search-input:focus{border-color:#9278ae;box-shadow:0 0 0 3px #eee8f4}
        .gp-select{border:1px solid #dcd6e2;border-radius:8px;background:#fff;padding:0 10px;color:#5c5764;font:11px 'DM Sans',sans-serif}
        .gp-search-hint{font-size:10px;color:#817c88;margin:0 0 17px}
        .gp-results{display:grid;gap:8px}
        .gp-result{background:#fff;border:1px solid var(--line);border-radius:9px;padding:13px 15px;display:flex;align-items:center;gap:12px;text-align:left;cursor:pointer;color:inherit}
        .gp-result:hover{border-color:#b9a9ca;background:#fdfcff}
        .gp-result-icon{width:31px;height:31px;display:grid;place-items:center;border-radius:8px;background:#f1edf6;color:var(--purple)}
        .gp-result-copy{flex:1}
        .gp-result-copy strong{display:block;font:700 12px Manrope,sans-serif;color:#37323f}
        .gp-result-copy span{font-size:10px;color:#837e8b}
        .gp-result-page{font:10px 'DM Mono',monospace;color:#857f8c}
        .gp-empty{padding:25px;border:1px dashed #dcd6e2;border-radius:10px;text-align:center;color:#777381;background:#fff}
        .gp-empty strong{display:block;font:700 13px Manrope,sans-serif;color:#46414e;margin-bottom:4px}
        .gp-resource-row{display:flex;align-items:flex-start;gap:13px;padding:15px 0;border-bottom:1px solid #eeeaf0}
        .gp-resource-row:last-child{border-bottom:0}
        .gp-resource-icon{width:32px;height:32px;border-radius:8px;background:#f1edf6;color:var(--purple);display:grid;place-items:center;flex:none}
        .gp-resource-row strong{display:block;font:700 13px Manrope,sans-serif}
        .gp-resource-row p{margin:3px 0 7px;font-size:11px;color:#777381}
        .gp-resource-meta{font:10px 'DM Mono',monospace;color:#898491}
        .gp-footer{border-top:1px solid var(--line);margin-top:34px;padding-top:15px;display:flex;justify-content:space-between;gap:12px;color:#898491;font-size:10px}
        .gp-footer a{color:var(--purple);font-weight:700;text-decoration:none}
        .gp-footer a:hover{text-decoration:underline}
        .guided-path button:focus-visible,.guided-path a:focus-visible,.guided-path summary:focus-visible,.guided-path input:focus-visible,.guided-path select:focus-visible{outline:3px solid #b49dce;outline-offset:2px}
        @media(max-width:900px){.gp-shell{grid-template-columns:205px minmax(0,1fr)}.gp-main{padding:31px 28px 50px}.gp-topbar{padding:0 28px}.gp-system-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:680px){.gp-shell{display:block}.gp-sidebar{display:none}.gp-topbar{height:55px;padding:0 16px}.gp-top-note{display:none}.gp-mobile-menu{display:inline-flex;align-items:center;justify-content:center;width:33px;height:33px;border:1px solid var(--line);border-radius:7px;background:#fff;color:#514661;cursor:pointer}.gp-breadcrumb{font-size:11px}.gp-top-actions{gap:8px}.gp-search-trigger{height:32px;padding:0 8px}.gp-search-trigger kbd{display:none}.gp-main{padding:25px 16px 40px}.gp-mobile-nav{display:grid;grid-template-columns:1fr;gap:4px;border-bottom:1px solid var(--line);background:#f4f1f7;padding:8px 12px}.gp-mobile-nav .gp-navitem{padding:8px}.gp-welcome{padding:18px;grid-template-columns:1fr;gap:14px}.gp-welcome:after{right:-70px;top:-130px}.gp-welcome h2{font-size:17px}.gp-btn-light{justify-self:start}.gp-section-heading{margin-top:26px}.gp-system-grid{grid-template-columns:1fr}.gp-system{min-height:74px}.gp-feature-row{grid-template-columns:1fr}.gp-path{margin:23px 0;grid-template-columns:repeat(4,minmax(0,1fr))}.gp-step-label{display:none}.gp-path-step{padding:0}.gp-path-step:not(:last-child):after{left:31px;right:4px}.gp-step-button{width:100%}.gp-content-grid{grid-template-columns:1fr}.gp-evidence-row{grid-template-columns:1fr 1fr}.gp-detail-top{align-items:flex-start}.gp-footer{flex-direction:column}.gp-search-head{flex-wrap:wrap}.gp-search-input{flex-basis:100%}.gp-select{height:36px;flex:1}.gp-search-head .gp-btn{height:36px}.gp-result{padding:11px}.gp-result-page{display:none}}
        @media(max-width:680px){.gp-blueprint-head{display:block;padding:17px 16px 10px}.gp-blueprint-legend{justify-content:flex-start;margin-top:9px}.gp-blueprint-canvas{padding:0 8px 5px}.gp-blueprint-zone,.gp-blueprint-leader,.gp-blueprint-muted{display:none}.gp-blueprint-mobile-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:0 12px 13px}.gp-blueprint-mobile-item{min-height:46px;text-align:left;border:1px solid rgba(226,234,248,.2);border-radius:7px;background:rgba(255,255,255,.06);padding:7px 9px;color:#f0f4fc;cursor:pointer}.gp-blueprint-mobile-item strong{display:block;font:600 10px 'DM Sans',sans-serif}.gp-blueprint-mobile-item span{display:block;margin-top:2px;font:9px 'DM Mono',monospace;color:#b5c6de}.gp-blueprint-unmapped{margin:0 12px 13px}.gp-blueprint-caption{padding:0 13px 14px}}
        @media(prefers-reduced-motion:reduce){.guided-path *{scroll-behavior:auto!important;transition:none!important}}
      `}</style>

      <div className="gp-shell">
        <aside className="gp-sidebar">
          <div className="gp-brand">
            <div className="gp-mark" aria-hidden="true">N</div>
            <div><div className="gp-brand-name">NUSTARS</div><div className="gp-brand-sub">COMPONENT HANDBOOK</div></div>
          </div>
          {nav}
          <div className="gp-sidebar-bottom">
            <strong>Built around systems</strong>
            <p>Years add context. Components are the way in.</p>
            <a href={REPORT} target="_blank" rel="noreferrer">Open Drive source <ExternalLink size={12} /></a>
          </div>
        </aside>

        <div className="gp-workspace">
          <header className="gp-topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button className="gp-mobile-menu" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <X size={17} /> : <Menu size={17} />}
              </button>
              <div className="gp-breadcrumb"><span>Handbook</span><ChevronRight size={13} /><strong>{view === "components" ? "Components" : view === "projects" ? "Projects & years" : view === "learn" ? "Learn" : view === "fin" ? "Fin assembly" : view === "decision" ? "Design decision" : view === "test" ? "Test & lesson" : view === "search" ? "Sample search" : "Reference shelf"}</strong></div>
            </div>
            <div className="gp-top-actions">
              <span className="gp-top-note">STUDENT ORIENTATION · 2025–26 EXAMPLE</span>
              <button className="gp-search-trigger" onClick={() => go("search")} aria-label="Open sample archive search">
                <Search size={14} /> Search <kbd>/</kbd>
              </button>
            </div>
          </header>
          {menuOpen && <div className="gp-mobile-nav">{nav}</div>}

          <main className="gp-main">
            {view === "components" && (
              <>
                <div className="gp-eyebrow">Start here · a guided first look</div>
                <h1 className="gp-heading">Find your way around the rocket.</h1>
                <p className="gp-lede">A plain-language map of how NUSTARS groups hardware, connects systems, and records what a design did—and did not—prove.</p>

                <section className="gp-blueprint-panel" aria-labelledby="gp-blueprint-title">
                  <div className="gp-blueprint-head">
                    <div>
                      <small>Component-first map</small>
                      <h2 id="gp-blueprint-title">Explore the rocket, system by system.</h2>
                      <p>Select a labeled area to open an example or check its mapping status.</p>
                    </div>
                    <div className="gp-blueprint-legend" aria-label="Map key">
                      <span><i /> Report-backed example</span><span><i className="unmapped-dot" /> Not mapped</span>
                    </div>
                  </div>
                  <div className="gp-blueprint-canvas">
                    <svg className="gp-blueprint-svg" viewBox="0 0 920 440" role="group" aria-label="Illustrative rocket schematic. Select a labeled area on desktop, or use the component list on smaller screens." xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <pattern id="blueprint-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#9ab1d6" strokeOpacity=".12" strokeWidth=".7" />
                        </pattern>
                      </defs>
                      <rect className="gp-blueprint-grid" x="1" y="1" width="918" height="438" rx="10" />
                      <path d="M460 31V414M35 220H885" stroke="#abc0df" strokeOpacity=".12" strokeDasharray="3 7" />
                      <text className="gp-blueprint-muted" x="460" y="22" textAnchor="middle">ILLUSTRATIVE SIDE ELEVATION</text>

                      <path className="gp-blueprint-outline" d="M460 47 C449 70 420 99 420 135 L420 333 L389 390 L410 397 L432 365 L488 365 L510 397 L531 390 L500 333 L500 135 C500 99 471 70 460 47Z" />
                      <path className="gp-blueprint-detail" d="M420 135H500M420 192H500M420 250H500M420 306H500M432 365H488M460 48V365" />
                      <path className="gp-blueprint-detail" d="M420 306L390 390M500 306L530 390M439 365L439 395M481 365L481 395" />
                      <path className="gp-blueprint-detail" d="M443 397V412H477V397M449 412V423H471V412" />
                      <circle cx="460" cy="280" r="5" fill="#8de1d6" />
                      <circle cx="460" cy="334" r="5" fill="#8de1d6" />

                      <path className="gp-blueprint-leader" d="M285 82H356L432 87M285 145H356L420 161M285 208H356L420 219M285 271H350L420 281M635 145H566L500 163M635 271H563L500 326M635 350H560L488 376" />

                      {([
                        { id: "nose", x: 45, y: 57 },
                        { id: "payload", x: 45, y: 120 },
                        { id: "avionics", x: 45, y: 183 },
                        { id: "recovery", x: 45, y: 246 },
                        { id: "airframe", x: 635, y: 120 },
                        { id: "finAssembly", x: 635, y: 246 },
                        { id: "motorMount", x: 635, y: 325 },
                      ] as const).map(({ id, x, y }) => {
                        const part = id as BlueprintPart;
                        const details = blueprintPartDetails[part];
                        return (
                          <g
                            className={`gp-blueprint-zone ${details.available ? "available" : "unmapped"}`}
                            key={id}
                            role="button"
                            tabIndex={0}
                            aria-label={`${details.label}, ${details.available ? "open report-backed example" : "not mapped in this prototype"}`}
                            data-testid={`button-blueprint-${id}`}
                            onClick={() => selectBlueprintPart(part)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                selectBlueprintPart(part);
                              }
                            }}
                          >
                            <rect className="blueprint-hit" x={x} y={y} width="240" height="50" rx="8" />
                            <text className="gp-blueprint-label" x={x + 13} y={y + 20}>{details.label}</text>
                            <text className="gp-blueprint-status" x={x + 13} y={y + 37}>{details.available ? "OPEN REPORT-BACKED EXAMPLE  →" : "NOT MAPPED IN THIS PROTOTYPE"}</text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  <div className="gp-blueprint-mobile-list" aria-label="Rocket areas">
                    {Object.entries(blueprintPartDetails).map(([id, details]) => {
                      const part = id as BlueprintPart;
                      return (
                        <button className="gp-blueprint-mobile-item" key={id} onClick={() => selectBlueprintPart(part)} data-testid={`button-blueprint-mobile-${id}`}>
                          <strong>{details.label}</strong>
                          <span>{details.available ? "Open example" : "Not mapped"}</span>
                        </button>
                      );
                    })}
                  </div>
                  {unmappedPart && (
                    <div className="gp-blueprint-unmapped" role="status" aria-live="polite">
                      <strong>{blueprintPartDetails[unmappedPart].label}:</strong> No component details are mapped here in this prototype; none are inferred.
                    </div>
                  )}
                  <div className="gp-blueprint-caption"><strong>Illustrative schematic only.</strong> Not an engineering, construction, or manufacturing drawing. The report-backed example is limited to the ATLAS 2025–26 fin assembly and its documented interfaces.</div>
                </section>

                <div className="gp-section-heading">
                  <div><h2>Browse by system</h2><p>Choose a system; mapped example routes open the existing handbook detail.</p></div>
                  <span className="gp-muted-label">7 SYSTEMS</span>
                </div>
                <div className="gp-system-grid">
                  {systems.map((system) => (
                    <button className="gp-system" key={system.name} onClick={() => selectBlueprintPart(system.part)} data-testid={`button-system-${system.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
                      <div className="gp-system-icon"><Layers3 size={15} /></div>
                      <div><strong>{system.name}</strong><span>{system.note}</span></div>
                      <em>{blueprintPartDetails[system.part].available ? "EXAMPLE" : "UNMAPPED"}</em>
                    </button>
                  ))}
                </div>

                <section className="gp-feature-row">
                  <div className="gp-panel">
                    <div className="gp-panel-kicker">Projects &amp; years · context, not the front door</div>
                    <button className="gp-component-link" onClick={() => go("projects")}>
                      <div><strong>Project ATLAS · 2025–26</strong><span>One historical report represented in this prototype</span></div>
                      <ArrowRight className="gp-link-arrow" size={17} />
                    </button>
                    <div className="gp-year-line"><span className="gp-year-pill">BROWSE</span> Other project-years are not mapped here</div>
                  </div>
                  <div className="gp-panel gp-tome">
                    <div className="gp-panel-kicker">Learning &amp; references</div>
                    <h2 style={{ font: "700 15px Manrope,sans-serif", margin: "9px 0 0" }}>Read the evidence in context.</h2>
                    <p>Open the existing learning path or reference shelf. Historical reports are not current build guidance.</p>
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <button className="gp-inline-link" onClick={() => go("learn")}>Learning path <ArrowRight size={13} /></button>
                      <button className="gp-inline-link" onClick={() => go("resources")}>Reference shelf <ArrowRight size={13} /></button>
                    </div>
                  </div>
                </section>
                <div className="gp-caution"><Layers3 size={15} /><span><strong>Evidence boundary.</strong> The fin-can / aft-airframe connection is a documented example. Other areas are explicitly unmapped; system categories are provisional groupings, not a source-archive taxonomy.</span></div>

                <div className="gp-footer"><span>Prototype content drawn from one report; review status not stated.</span>{sourceLink(7, "Open source report")}</div>
              </>
            )}

            {(view === "fin" || view === "decision" || view === "test") && (
              <>
                <div className="gp-detail-top">
                  <button className="gp-back" onClick={() => go("components")}><ArrowLeft size={14} /> All components</button>
                  <div className="gp-context"><span>STRUCTURES</span> 2025–26 · Project ATLAS</div>
                </div>
                <div className="gp-eyebrow">Fin assembly · newcomer pathway</div>
                <h1 className="gp-detail-title">{view === "fin" ? "What holds the fins in place?" : view === "decision" ? "Why aluminum, not G10?" : "What did the deflection test tell us?"}</h1>
                <p className="gp-detail-intro">{view === "fin" ? "The fin assembly is more than the fins: it joins the motor mount to the aft airframe and passes loads through a small set of structural parts." : view === "decision" ? "A past ATLAS decision balanced apogee, stability, and flutter margin. Here’s the reason the report gives—and the boundary around that evidence." : "The report includes a model prediction and a physical test. They used different setups, so the numbers should be read side by side—not as a direct validation."}</p>

                <div className="gp-path" aria-label="Learning path">
                  {[
                    ["1", "Meet the assembly", "fin"],
                    ["2", "Past design choice", "decision"],
                    ["3", "Test & limitations", "test"],
                    ["4", "Find the source", "resources"],
                  ].map(([n, label, target], idx) => (
                    <div className="gp-path-step" key={n}>
                      <button className={`gp-step-button ${view === target ? "current" : idx === 0 && view === "fin" ? "current" : idx < (view === "fin" ? 1 : view === "decision" ? 2 : 3) ? "done" : ""}`} onClick={() => go(target as View)} aria-current={view === target ? "step" : undefined}>
                        <span className="gp-step-number">{idx < (view === "fin" ? 0 : view === "decision" ? 1 : 2) ? <Check size={13} /> : n}</span><span className="gp-step-label">{label}</span>
                      </button>
                    </div>
                  ))}
                </div>

                {view === "fin" && (
                  <>
                    <div className="gp-callout"><strong>In plain language</strong><p>Four fins attach at the tail. Three centering rings hold the motor mount centered in the aft airframe; the thrust plate carries motor thrust into the airframe.</p></div>
                    <div className="gp-content-grid">
                      <section className="gp-card">
                        <h3>Parts & connections</h3>
                        <p>The report describes an integrated 75 mm motor mounting arrangement. The assembly slides into and out of the aft airframe.</p>
                        <div className="gp-schematic" role="img" aria-label="Illustrative schematic of fin assembly and airframe connection">
                          <div className="gp-schematic-title">Connection map · simplified</div>
                          <div className="gp-rocket-diagram"><div className="gp-diagram-label"><strong>Aft airframe</strong><br />receives assembly</div><div className="gp-body-tube" aria-hidden="true"></div><div className="gp-diagram-label"><strong>Fin can</strong><br />four fins + rings</div></div>
                          <div className="gp-diagram-caption">Illustrative schematic; not a manufacturing drawing.</div>
                        </div>
                        <div className="gp-facts">
                          <div className="gp-fact"><strong>4 fins</strong><span>Fin roots secured with #10-32 steel fasteners</span></div>
                          <div className="gp-fact"><strong>3 centering rings</strong><span>Thrust plate, split-ring “bananas,” forward ring</span></div>
                          <div className="gp-fact"><strong>Motor centered</strong><span>Rings center and secure the motor mount</span></div>
                          <div className="gp-fact"><strong>Thrust path</strong><span>Plate transfers thrust into the airframe</span></div>
                        </div>
                        <details className="gp-expand"><summary>How the parts work together</summary><div className="gp-expand-content"><p>The centering rings locate the motor within the airframe; the thrust plate carries load into the surrounding structure. The fin roots are fastened to the assembly, which can be inserted into or removed from the aft airframe.</p></div></details>
                      </section>
                      <aside className="gp-card gp-source-box">
                        <h3>Jump to the report</h3>
                        <p>Source: <strong>Team84_Northwestern University_Project Technical Report.pdf</strong></p>
                        {sourceLink(7, "Assembly description · p. 7")}
                        <br />{sourceLink(8, "Design details · p. 8")}
                        <div className="gp-caution"><CircleHelp size={15} /><span>Review or current approval status is not stated here. This is a historical report, not current build guidance.</span></div>
                        <button className="gp-btn primary" onClick={() => go("decision")}>Next: past design choice <ArrowRight size={14} /></button>
                      </aside>
                    </div>
                    <div className="gp-actions"><span className="gp-actions-note">Keep the original report close while learning.</span>{sourceLink(7, "View exact source page")}</div>
                  </>
                )}

                {view === "decision" && (
                  <>
                    <div className="gp-caution"><ShieldAlert size={16} /><span><strong>Historical evidence · ATLAS 2025–26 only.</strong> Do not treat this as current approved material guidance.</span></div>
                    <div className="gp-content-grid">
                      <section className="gp-card">
                        <h3>The choice, in one minute</h3>
                        <p>G10 fiberglass was initially considered. The report says no G10 design met both the apogee and stability goals while also meeting its required 50% fin-flutter margin.</p>
                        <button className="gp-btn" onClick={() => setDecisionOpen(!decisionOpen)} aria-expanded={decisionOpen}>{decisionOpen ? "Hide" : "Expand"} the reasoning <ChevronDown size={14} /></button>
                        {decisionOpen && <div className="gp-callout" style={{ marginBottom: 0 }}><strong>What the report says about the selection</strong><p>ATLAS selected 6061-T6 aluminum, citing a five-times-higher shear modulus (3770 ksi), more predictable material properties, and cost-effectiveness. This is the report’s rationale for that project-year design—not a recommendation for another vehicle.</p></div>}
                        <div className="gp-facts" style={{ marginTop: 14 }}>
                          <div className="gp-fact"><strong>G10 fiberglass</strong><span>Initially considered; no design met all listed goals in the report</span></div>
                          <div className="gp-fact"><strong>6061-T6 aluminum</strong><span>Selected for ATLAS 2025–26; rationale cited on p. 8</span></div>
                        </div>
                      </section>
                      <aside className="gp-card gp-source-box">
                        <h3>Evidence & context</h3><p>Material decision and project-specific constraints are documented in the technical report.</p>
                        {sourceLink(8, "Exact decision passage · p. 8")}
                        <div className="gp-caution"><CircleHelp size={15} /><span>No claim is made here about present-day approval, later designs, or current team policy.</span></div>
                      </aside>
                    </div>
                    <div className="gp-actions"><button className="gp-btn" onClick={() => go("fin")}><ArrowLeft size={14} /> Assembly</button><button className="gp-btn primary" onClick={() => go("test")}>Next: what testing showed <ArrowRight size={14} /></button></div>
                  </>
                )}

                {view === "test" && (
                  <>
                    <div className="gp-caution"><ShieldAlert size={16} /><span><strong>Different setups · not flight validation.</strong> FEA and physical deflection results are not a like-for-like comparison and do not prove flight readiness.</span></div>
                    <section className="gp-card">
                      <h3>Fin assembly deflection · two different setups</h3>
                      <p>FEA modeled a normal load on two collinear fins. The physical test applied load to a single fin tip and measured deflection at three points.</p>
                      <div className="gp-evidence-row">
                        <div className="gp-evidence"><div className="label">FEA prediction · 2 fins</div><div className="metric">0.238 in</div><p>Maximum assembly deformation at 127.7 lbf normal load.</p></div>
                        <div className="gp-evidence test"><div className="label">Physical test · 1 fin</div><div className="metric">0.542 in</div><p>Maximum measured at 128 lbf, 1 in from the leading edge.</p></div>
                      </div>
                      <div className="gp-diff"><span>127.7 lbf · 2 collinear fins · FEA</span><strong>≠</strong><span>128 lbf · single fin tip · physical test</span></div>
                      <details className="gp-expand" open>
                        <summary>Why are the results different?</summary>
                        <div className="gp-expand-content"><p>The report attributes the difference in part to fixture tilt and different load application: the test loaded at the fin edge, while FEA loaded at the center of the fin surface. The test therefore does not directly validate the model or establish flight performance.</p></div>
                      </details>
                      <div className="gp-content-grid">
                        <div>
                          <h3 style={{ marginTop: 17 }}>Physical test loads</h3>
                          <table className="gp-table"><thead><tr><th>Applied load</th><th>Setup note</th></tr></thead><tbody>{["0 lbf", "53 lbf", "100 lbf", "137 lbf", "151.5 lbf"].map((load) => <tr key={load}><td>{load}</td><td>Single fin tip · 3 measurement points</td></tr>)}</tbody></table>
                        </div>
                        <div>
                          <h3 style={{ marginTop: 17 }}>After the test</h3>
                          <p>Inspection found no plastic deformation. Measured flatness was within ±0.005 in.</p>
                          <span className="gp-status"><Check size={11} /> Reported post-test observation</span>
                        </div>
                      </div>
                    </section>
                    <div className="gp-content-grid">
                      <section className="gp-card">
                        <div className="gp-panel-kicker">Related lesson · deployment</div>
                        <h3 style={{ marginTop: 7 }}>A flight result and a ground-test result are not interchangeable.</h3>
                        <p>FT2 launched and recovered the vehicle, but payload deployment failed. The payload parachute opened too early and tangled with drogue shock cords; a damaged slip ring interrupted electrical continuity to Piranha line cutters.</p>
                        {sourceLink(36, "FT2 flight report · p. 36")}
                        <details className="gp-expand"><summary>What happened after FT2?</summary><div className="gp-expand-content"><p>A later payload deployment bag-cap ground test on 2026-04-29 reported two tests with no tangle and the cap separating as intended. This was a ground test, not flight validation; FT3 was still planned in the report.</p></div></details>
                        <div style={{ marginTop: 10 }}>{sourceLink(46, "Bag-cap ground test · p. 46")}</div>
                        <div className="gp-caution"><CircleHelp size={15} /><span>FT2 is a reported flight outcome; the later deployment-bag result is ground-test evidence only. FT3 remained planned, not completed in this report.</span></div>
                      </section>
                      <aside className="gp-card gp-source-box">
                        <h3>Exact source pages</h3>
                        <p>Test method and results:</p>{sourceLink(47, "FEA setup · p. 47")}<br />{sourceLink(48, "Deflection test · p. 48")}
                        <p style={{ marginTop: 14 }}>Original source:</p><a className="gp-source-link" href={REPORT} target="_blank" rel="noreferrer">Open the full technical report <ExternalLink size={12} /></a>
                      </aside>
                    </div>
                    <div className="gp-actions"><button className="gp-btn" onClick={() => go("decision")}><ArrowLeft size={14} /> Past design choice</button><button className="gp-btn primary" onClick={() => go("search")}>Search sample entries <Search size={14} /></button></div>
                  </>
                )}
                <div className="gp-footer"><span>Historical evidence; review status not stated.</span>{sourceLink(view === "fin" ? 7 : view === "decision" ? 8 : 47, "Open relevant source page")}</div>
              </>
            )}

            {view === "search" && (
              <>
                <div className="gp-eyebrow">Explore the example archive</div>
                <h1 className="gp-heading">Search by the words you know.</h1>
                <p className="gp-lede">Try a component, a decision, or a test. These local sample results demonstrate the handbook path.</p>
                <form className="gp-search-head" onSubmit={(event) => { event.preventDefault(); setSearchSubmitted(true); }}>
                  <input className="gp-search-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “fin”, “aluminum”, or “deployment”" aria-label="Search local sample entries" />
                  <select className="gp-select" value={year} onChange={(event) => setYear(event.target.value)} aria-label="Filter sample results by year">
                    <option>All years</option><option>2025–26</option>
                  </select>
                  <button className="gp-btn primary" type="submit"><Search size={14} /> Search</button>
                </form>
                <p className="gp-search-hint">Sample search—not connected to Drive. Year is a context filter, not the primary route.</p>
                <div className="gp-section-heading" style={{ marginTop: 15 }}><div><h2>{searchSubmitted || query ? `${filteredResults.length} sample result${filteredResults.length === 1 ? "" : "s"}` : "Example paths"}</h2><p>Open a result to follow its component or evidence path.</p></div><span className="gp-muted-label">LOCAL ONLY</span></div>
                <div className="gp-results">
                  {filteredResults.length > 0 ? filteredResults.map((entry) => (
                    <button className="gp-result" key={entry.title} onClick={() => go(entry.view)}>
                      <div className="gp-result-icon"><FileText size={15} /></div>
                      <div className="gp-result-copy"><strong>{entry.title}</strong><span>{entry.type} · {entry.year}</span></div>
                      <span className="gp-result-page">p. {entry.page}</span><ArrowRight size={15} className="gp-link-arrow" />
                    </button>
                  )) : <div className="gp-empty"><strong>No matching sample entries</strong>Try a broader term like “fin” or clear the year filter.</div>}
                </div>
                <div className="gp-footer"><span>This prototype does not query Google Drive.</span><a href={REPORT} target="_blank" rel="noreferrer">Open original Drive report <ExternalLink size={11} /></a></div>
              </>
            )}

            {view === "projects" && (
              <>
                <div className="gp-eyebrow">Projects &amp; years · context, not the front door</div>
                <h1 className="gp-heading">Start with a system. Use the year to orient.</h1>
                <p className="gp-lede">The Drive archive is arranged mainly by academic year. This handbook puts components first and uses project-year records as context.</p>
                <section className="gp-card" style={{ marginTop: 23 }}>
                  <div className="gp-panel-kicker">Available in this prototype</div>
                  <div className="gp-resource-row">
                    <div className="gp-resource-icon"><FileText size={16} /></div>
                    <div><strong>Project ATLAS · 2025–26</strong><p>Team84_Northwestern University_Project Technical Report.pdf</p><div className="gp-resource-meta">Historical report · review status not stated · not current approved guidance</div><div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 9 }}>{sourceLink(7, "Fin assembly · p. 7")}{sourceLink(8, "Material decision · p. 8")}{sourceLink(47, "FEA · p. 47")}{sourceLink(48, "Test · p. 48")}</div></div>
                  </div>
                  <div className="gp-resource-row">
                    <div className="gp-resource-icon"><CircleHelp size={16} /></div>
                    <div><strong>Other project-years</strong><p>Unmapped in this prototype. No older rockets, project records, or outcomes are inferred.</p><div className="gp-resource-meta">Not yet documented here</div></div>
                  </div>
                </section>
                <div className="gp-caution"><CircleHelp size={15} /><span>Year is a filter and source context—not the primary navigation route. The only project-year represented in this sample is ATLAS 2025–26.</span></div>
                <div className="gp-actions"><button className="gp-btn" onClick={() => go("components")}><ArrowLeft size={14} /> Browse components</button><button className="gp-btn primary" onClick={() => go("fin")}>Open fin assembly example <ArrowRight size={14} /></button></div>
                <div className="gp-footer"><span>History beyond this report is unmapped.</span><a href={REPORT} target="_blank" rel="noreferrer">Open original report <ExternalLink size={11} /></a></div>
              </>
            )}

            {(view === "learn" || view === "resources") && (
              <>
                <div className="gp-eyebrow">Learn · short paths, inspect the evidence</div>
                <h1 className="gp-heading">Build context before conclusions.</h1>
                <p className="gp-lede">Move from component orientation to the reasoning and evidence recorded in the source. Historical reports show what was documented—not necessarily what is approved today.</p>
                <div className="gp-path" aria-label="Suggested learning path">
                  {[["1", "Meet the assembly", "fin"], ["2", "Past design choice", "decision"], ["3", "Test limits", "test"], ["4", "Reference shelf", "resources"]].map(([n, label, target]) => (
                    <div className="gp-path-step" key={n}><button className="gp-step-button" onClick={() => target === "resources" ? go("resources") : go(target as View)}><span className="gp-step-number">{n}</span><span className="gp-step-label">{label}</span></button></div>
                  ))}
                </div>
                <section className="gp-card">
                  <div className="gp-panel-kicker">Existing reference · not reviewed here</div>
                  <div className="gp-resource-row">
                    <div className="gp-resource-icon"><BookOpen size={16} /></div>
                    <div><strong>The Tome of Knowledge</strong><p>Listed on report page 29 and in Drive Resources. This handbook recognizes it as an existing resource; article contents have not been inspected or summarized.</p><div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 8 }}>{sourceLink(29, "Report reference · p. 29")}<a className="gp-inline-link" href={REPORT} target="_blank" rel="noreferrer">Open Drive source <ExternalLink size={12} /></a></div></div>
                  </div>
                  <div className="gp-resource-row">
                    <div className="gp-resource-icon"><FileText size={16} /></div>
                    <div><strong>Project ATLAS report · 2025–26</strong><p>Use the source pages directly when checking a specific claim.</p><div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>{sourceLink(8, "Design rationale · p. 8")}{sourceLink(47, "FEA method · p. 47")}{sourceLink(48, "Physical test · p. 48")}</div></div>
                  </div>
                </section>
                <div className="gp-caution"><ShieldAlert size={15} /><span>Review status is not stated. Test reports are not proof of flight validation; read each source in its setup and project-year context.</span></div>
                <div className="gp-actions"><button className="gp-btn" onClick={() => go("components")}><ArrowLeft size={14} /> Components</button><button className="gp-btn primary" onClick={() => go("test")}>Review test limitations <ArrowRight size={14} /></button></div>
              </>
            )}

            {view === "resources" && (
              <>
                <div className="gp-eyebrow">Keep learning · reference shelf</div>
                <h1 className="gp-heading">Sources, with their limits.</h1>
                <p className="gp-lede">Start from component routes, use the year to orient yourself, and open the original source when you need context.</p>
                <section className="gp-card" style={{ marginTop: 23 }}>
                  <div className="gp-resource-row">
                    <div className="gp-resource-icon"><FileText size={16} /></div>
                    <div><strong>Project ATLAS technical report</strong><p>Team84_Northwestern University_Project Technical Report.pdf</p><div className="gp-resource-meta">2025–26 · Project ATLAS · historical source; review status not stated</div><div style={{ marginTop: 9 }}><a className="gp-inline-link" href={REPORT} target="_blank" rel="noreferrer">Open original Drive file <ExternalLink size={12} /></a></div></div>
                  </div>
                  <div className="gp-resource-row">
                    <div className="gp-resource-icon"><BookOpen size={16} /></div>
                    <div><strong>The Tome of Knowledge</strong><p>Existing NUSTARS reference resource listed in the report and Drive Resources.</p><div className="gp-resource-meta">Article content not inspected or summarized here.</div></div>
                  </div>
                </section>
                <div className="gp-section-heading"><div><h2>Quick source routes</h2><p>Direct links to the pages cited in this orientation.</p></div></div>
                <div className="gp-results">
                  {[["Fin assembly overview", 7], ["Material decision", 8], ["FT2 payload deployment", 36], ["FEA setup", 47], ["Physical deflection test", 48], ["Deployment bag-cap ground test", 46]].map(([title, page]) => (
                    <a className="gp-result" key={title} href={pageUrl(Number(page))} target="_blank" rel="noreferrer">
                      <div className="gp-result-icon"><FileText size={15} /></div><div className="gp-result-copy"><strong>{title}</strong><span>Technical report · 2025–26</span></div><span className="gp-result-page">p. {page}</span><ExternalLink size={14} className="gp-link-arrow" />
                    </a>
                  ))}
                </div>
                <div className="gp-footer"><span>Component-first navigation; academic year remains contextual.</span><button className="gp-inline-link" onClick={() => go("components")}>Back to components <ArrowRight size={12} /></button></div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
