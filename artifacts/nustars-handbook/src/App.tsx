import { useEffect } from 'react';
import { Link, Route, Router, Switch, useLocation } from 'wouter';
import { Search } from 'lucide-react';
import { componentFor, seasonById, seasonRecord, seasons, valueCount } from './data/seed';
import { flashElement, peekIntent } from './lib/intent';
import { SearchProvider, useSearchPalette } from './components/SearchPalette';
import RocketPage from './pages/RocketPage';
import ComponentsPage from './pages/ComponentsPage';
import ComponentPage from './pages/ComponentPage';
import SeasonsPage from './pages/SeasonsPage';
import SeasonPage from './pages/SeasonPage';
import NotFound from './pages/NotFound';

/* ── Route titles and meta ── */
const SITE_NAME = 'NUSTARS Knowledge Handbook';
function routeMeta(path: string) {
  const bits = path.split('/').filter(Boolean);
  if (bits.length === 0) return { title: `Rocket · ${SITE_NAME}`, description: 'Season-by-season NUSTARS rocket map with documented dimensions and links to each component page.' };
  if (bits[0] === 'components' && bits.length === 1) return { title: `Components · ${SITE_NAME}`, description: 'Every NUSTARS rocket component in the handbook, with documented values or the Drive files to start from.' };
  if (bits[0] === 'seasons' && bits.length === 1) return { title: `Seasons · ${SITE_NAME}`, description: `What the NUSTARS handbook records for each of ${seasons.length} seasons: changes, tests, open questions and documents.` };
  const season = bits[0] === 's' && bits.length === 2 ? seasonById(bits[1]) : undefined;
  if (season) {
    const record = seasonRecord(season.id);
    return { title: `${season.label} season · ${SITE_NAME}`, description: `${season.label}, ${season.competition}${season.project ? `, ${season.project}` : ''}: ${record.changes.length} documented changes, ${record.tests.length} tests and ${record.documents.length} documents.` };
  }
  const component = bits[0] === 'c' && bits.length === 2 ? componentFor(bits[1]) : undefined;
  if (component?.rows?.length) return { title: `${component.name} · ${SITE_NAME}`, description: `${component.name}: ${valueCount(component)} documented values across ${component.rows.length} parameters and ${seasons.length} seasons, each linked to its source in the NUSTARS team Drive.` };
  if (component) return { title: `${component.name} · ${SITE_NAME}`, description: `${component.name}: not documented yet. ${component.driveDocs?.length ?? 0} Drive files to start from.` };
  return { title: `Page not found · ${SITE_NAME}`, description: 'This route is not part of the NUSTARS Knowledge Handbook.' };
}
function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = content;
}

function App() {
  return <Router base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
    <SearchProvider><AppShell/></SearchProvider>
  </Router>;
}

function AppShell() {
  const [location] = useLocation();
  const { openSearch } = useSearchPalette();

  useEffect(() => {
    const meta = routeMeta(location);
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    // A pending search arrival scrolls and focuses its own target.
    if (peekIntent()) return;
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = hash ? document.getElementById(hash) : null;
    if (target) {
      target.scrollIntoView();
      if (target.tabIndex >= 0 || target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
      flashElement(target);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector<HTMLElement>('#main h1')?.focus({ preventScroll: true });
  }, [location]);

  const routeBits = location.split('/').filter(Boolean);
  const item = routeBits[0] === 'c' ? componentFor(routeBits[1] ?? '') : undefined;
  const season = routeBits[0] === 's' ? seasonById(routeBits[1]) : undefined;
  const known = routeBits.length === 0 || (routeBits[0] === 'components' && routeBits.length === 1) || (routeBits[0] === 'seasons' && routeBits.length === 1) || item || season;
  return <>
    <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); const h1 = document.querySelector<HTMLElement>('#main h1'); h1?.focus(); h1?.scrollIntoView({ block: 'center' }); }}>Skip to content</a>
    <header className="topbar">
      <div className="brand-cluster">
        <Link href="/" className="brand" aria-label="NUSTARS Knowledge Handbook, rocket map"><img className="brand-wordmark" src={`${import.meta.env.BASE_URL}brand/nustars-horizontal-white.webp`} alt="NUSTARS" width="86" height="28"/><span className="brand-divider" aria-hidden="true"/><span className="brand-label">Knowledge Handbook</span></Link>
        <a className="mainsite-link" href="https://nustars.org/" data-testid="link-nustars-main">nustars.org<span className="sr-only"> (main NUSTARS website)</span></a>
      </div>
      <nav className="topnav" aria-label="Main navigation">
        <Link href="/" className={routeBits.length === 0 ? 'active' : ''} aria-current={routeBits.length === 0 ? 'page' : undefined}>Rocket</Link>
        <Link href="/components" className={routeBits[0] === 'components' || item ? 'active' : ''} aria-current={routeBits[0] === 'components' ? 'page' : undefined}>Components</Link>
        <Link href="/seasons" className={routeBits[0] === 'seasons' || season ? 'active' : ''} aria-current={routeBits[0] === 'seasons' ? 'page' : undefined}>Seasons</Link>
        <button type="button" className="search-trigger" onClick={(e) => openSearch({ via: e.detail === 0 ? 'keyboard' : 'pointer' })} aria-keyshortcuts="/ Control+K Meta+K" data-testid="button-search">
          <Search size={15} aria-hidden="true"/><span className="trigger-label">Search</span><kbd aria-hidden="true">/</kbd>
        </button>
      </nav>
    </header>
    <nav className="breadcrumb" aria-label="Breadcrumb"><ol>
      <li>{routeBits.length === 0 ? <span aria-current="page">Rocket</span> : <Link href="/">Rocket</Link>}</li>
      {routeBits[0] === 'components' && routeBits.length === 1 && <li><span aria-current="page">Components</span></li>}
      {item && <><li><Link href="/components">Components</Link></li><li><span aria-current="page">{item.name}</span></li></>}
      {routeBits[0] === 'seasons' && routeBits.length === 1 && <li><span aria-current="page">Seasons</span></li>}
      {season && <><li><Link href="/seasons">Seasons</Link></li><li><span aria-current="page" className="num">{season.label}</span></li></>}
      {!known && <li><span aria-current="page">Not found</span></li>}
    </ol></nav>
    <Switch>
      <Route path="/" component={RocketPage}/>
      <Route path="/components" component={ComponentsPage}/>
      <Route path="/c/:component" component={ComponentPage}/>
      <Route path="/seasons" component={SeasonsPage}/>
      <Route path="/s/:season" component={SeasonPage}/>
      <Route component={NotFound}/>
    </Switch>
    <footer className="site-footer"><span className="footer-brand"><img src={`${import.meta.env.BASE_URL}brand/nustars-horizontal-white.webp`} alt="NUSTARS" width="68" height="22"/><span>Knowledge Handbook · <a href="https://nustars.org/">Back to nustars.org</a></span></span><span>Read-only · Sources link to the team Drive · Press <kbd>/</kbd> to search</span></footer>
  </>;
}

export default App;
