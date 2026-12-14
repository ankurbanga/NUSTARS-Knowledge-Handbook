import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link, useLocation, useSearch } from 'wouter';
import { ArrowRight, ChevronRight, Search } from 'lucide-react';
import {
  CENTER, FINS, SCALE, diameterForComparison, diameterText, driveUrl, finPath, physicalX, rockets, sectionDiameterText,
  sectionLengthSpoken, sectionLengthText, sectionPath, type RocketSection, type RocketSpec,
} from '../data/rockets';
import { componentFor, documentedComponents, valueCount } from '../data/seed';
import { clearIntent, flashElement, useNavIntent } from '../lib/intent';
import { EXAMPLE_QUERIES } from '../lib/search';
import { useSearchPalette } from '../components/SearchPalette';
import { CopyText, SourceHelp } from '../components/CopyText';
import { originalDriveUrl, sourceLocationFor } from '../lib/citations';

const DEFAULT_SEASON = rockets.length - 1;
const SLOTS = Math.max(...rockets.map((r) => r.sections.length));
const FIN_SLOT = SLOTS;
const EASE_ENTER = [0.3, 0.8, 0.6, 1] as const;
const EASE_EXIT = [0.7, 0.1, 0.75, 0.9] as const;
const NARROW = '(max-width: 1000px)';

const hasPart = (spec: RocketSpec, name: string) => name === FINS || spec.sections.some((s) => s.name === name);
const slotOf = (spec: RocketSpec, name: string) => (name === FINS ? FIN_SLOT : spec.sections.findIndex((s) => s.name === name));

export default function RocketPage() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const requested = new URLSearchParams(search).get('season');
  const fromUrl = rockets.findIndex((r) => r.seasonId === requested);
  const season = fromUrl >= 0 ? fromUrl : DEFAULT_SEASON;
  const spec = rockets[season], previous = rockets[season - 1];

  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const refs = useRef<(SVGGElement | null)[]>([]);
  const inspectorRef = useRef<HTMLElement>(null);
  const dimensionsRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const intent = useNavIntent();
  const { openSearch } = useSearchPalette();

  const names = [...spec.sections.map((s) => s.name), FINS];
  // A selection survives a season change when the new season has a part with the same name.
  const active = selected && hasPart(spec, selected) ? selected : null;
  const section = active && active !== FINS ? spec.sections.find((s) => s.name === active) : undefined;
  const isFin = active === FINS;

  useEffect(() => { if (selected && !hasPart(spec, selected)) setSelected(null); }, [spec, selected]);

  // On narrow screens the inspector sits below the drawing; bring it into view.
  useEffect(() => {
    if (active && window.matchMedia(NARROW).matches) inspectorRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const changeSeason = (index: number) => {
    const next = rockets[index];
    if (selected && !hasPart(next, selected)) setSelected(null);
    setHovered(null);
    navigate(`/?season=${next.seasonId}`, { replace: true });
  };

  // Arrivals from search: select the section (switching to the newest season that has it).
  useEffect(() => {
    if (!intent || intent.kind !== 'rocket') return;
    const id = intent.id, name = intent.section;
    let target = rockets[season];
    if (name) {
      if (!hasPart(target, name)) {
        const index = rockets.map((r, i) => [r, i] as const).reverse().find(([r]) => hasPart(r, name))?.[1];
        if (index !== undefined) { target = rockets[index]; navigate(`/?season=${target.seasonId}`, { replace: true }); }
      }
      setSelected(name);
    }
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (name) {
          const el = refs.current[slotOf(target, name)];
          el?.closest('svg')?.scrollIntoView({ block: 'center' });
          el?.focus({ preventScroll: true });
        } else {
          dimensionsRef.current?.scrollIntoView({ block: 'center' });
          dimensionsRef.current?.focus({ preventScroll: true });
          flashElement(dimensionsRef.current);
        }
        clearIntent(id);
      });
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent?.id]);

  const close = () => {
    const name = active;
    setSelected(null);
    if (name && inspectorRef.current?.contains(document.activeElement)) refs.current[slotOf(spec, name)]?.focus({ preventScroll: true });
  };

  const onPartKey = (event: KeyboardEvent, name: string) => {
    const index = names.indexOf(name);
    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const step = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
      const next = names[(index + step + names.length) % names.length];
      refs.current[slotOf(spec, next)]?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); setSelected(name);
    }
  };

  const morph = { duration: reduced ? 0 : 0.2, ease: EASE_ENTER };
  const lengthLabel = (name: string) => (name === FINS ? `${spec.fins.root} in root` : sectionLengthText(spec.sections.find((s) => s.name === name)!));

  const dimensions: { name: string; value: string; changed: boolean; was?: string; page: number }[] = [
    { name: 'Length', value: `${spec.length} in`, changed: !!previous && spec.length !== previous.length, was: previous && `${previous.length} in`, page: spec.page },
    { name: 'Diameter', value: diameterText(spec), changed: !!previous && spec.diameter !== diameterForComparison(previous), was: previous && `${diameterForComparison(previous)} in`, page: spec.page },
    ...(['root', 'tip', 'span', 'sweep'] as const).map((key) => ({
      name: `Fin ${key}`, value: `${spec.fins[key]} in`, changed: !!previous && spec.fins[key] !== previous.fins[key], was: previous && `${previous.fins[key]} in`, page: spec.fins.page,
    })),
  ];
  const approximateNames = spec.sections.filter((s) => s.approximate).map((s) => s.name.toLowerCase());
  const starters = documentedComponents();

  return <main id="main" className="page rocket-page" onKeyDown={(event) => { if (event.key === 'Escape' && active) { event.preventDefault(); close(); } }}>
    <h1 tabIndex={-1}>Find your way around the rocket</h1>
    <p className="page-intro">Choose a season. Select a section to open its dimensions and sources.</p>

    <section className="start-here" aria-label="Start here">
      <div className="start-col">
        <h2>Start here</h2>
        <p>Two components have documented values so far. Every value links to the page it was copied from.</p>
        <ul className="start-list">{starters.map((c) => <li key={c.id}>
          <Link href={`/c/${c.id}`} className="start-row" data-testid={`link-start-${c.id}`}>
            <span className="start-name">{c.name}</span>
            <span className="start-meta"><span className="num">{valueCount(c)}</span> values · <span className="num">{c.rows?.length ?? 0}</span> parameters</span>
            <ChevronRight size={16} aria-hidden="true"/>
          </Link>
        </li>)}</ul>
      </div>
      <div className="start-col start-search">
        <h2>Search</h2>
        <label className="home-search">
          <Search size={18} aria-hidden="true"/>
          <span className="vh">Search the handbook</span>
          <input
            type="search"
            value=""
            placeholder="Values, reasons, tests, sections…"
            onChange={(e) => { if (e.target.value) openSearch({ query: e.target.value, via: 'keyboard' }); }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === '/') { e.preventDefault(); openSearch({ via: 'keyboard' }); } }}
            data-testid="input-home-search"
          />
          <kbd aria-hidden="true">/</kbd>
        </label>
        <p className="start-try"><span>Try</span>{EXAMPLE_QUERIES.map((q) => <button type="button" key={q} onClick={(e) => openSearch({ query: q, via: e.detail === 0 ? 'keyboard' : 'pointer' })}>{q}</button>)}</p>
      </div>
    </section>

    <SourceHelp/>
    <div className="rocket-toolbar">
      <div className="rocket-seasons" role="group" aria-label="Rocket season">{rockets.map((r, i) =>
        <button key={r.season} type="button" aria-pressed={season === i} onClick={() => changeSeason(i)} data-testid={`button-season-${r.seasonId}`}><span className="num">{r.season}</span></button>)}</div>
      <span className="rocket-toolbar-meta">Nose left · dimensions in inches · <Link href={`/s/${spec.seasonId}`}>{spec.season} season page</Link></span>
    </div>
    <div className={`rocket-layout ${active ? 'has-detail' : ''}`}>
      <div className="rocket-drawing">
        <div className="rocket-hover-label" aria-live="polite">{hovered && hasPart(spec, hovered)
          ? <>{hovered} · <code>{lengthLabel(hovered)}</code></>
          : 'Tab through the sections; use arrow keys to move and Enter to open.'}</div>
        <svg className="scaled-rocket" viewBox="0 0 1040 280" aria-label={`${spec.season} rocket, to scale`} role="group">
          {Array.from({ length: SLOTS }, (_, i) => {
            const part = spec.sections[i];
            return <g key={i} ref={(el) => { refs.current[i] = el; }} role={part ? 'button' : undefined} tabIndex={part ? 0 : -1}
              aria-hidden={!part} aria-label={part ? `${part.name}, ${sectionLengthSpoken(part)}` : undefined}
              aria-pressed={part ? active === part.name : undefined} className={`physical-section ${part && active === part.name ? 'selected' : ''}`}
              onFocus={() => part && setHovered(part.name)} onBlur={() => setHovered(null)} onMouseEnter={() => part && setHovered(part.name)} onMouseLeave={() => setHovered(null)}
              onKeyDown={(e) => part && onPartKey(e, part.name)} onClick={() => part && setSelected(part.name)}>
              <motion.path initial={false} animate={{ d: sectionPath(spec, i), opacity: part ? 1 : 0 }} transition={morph}/>
            </g>;
          })}
          <g ref={(el) => { refs.current[FIN_SLOT] = el; }} role="button" tabIndex={0} aria-label={`Fins, root ${spec.fins.root} inches`}
            aria-pressed={isFin} className={`physical-section ${isFin ? 'selected' : ''}`} onFocus={() => setHovered(FINS)} onBlur={() => setHovered(null)}
            onMouseEnter={() => setHovered(FINS)} onMouseLeave={() => setHovered(null)} onClick={() => setSelected(FINS)} onKeyDown={(e) => onPartKey(e, FINS)}>
            <motion.rect initial={false} animate={{
              x: physicalX(spec.length - spec.fins.offset - spec.fins.root),
              y: CENTER - (spec.sections.at(-1)!.diameter / 2 + spec.fins.span) * SCALE,
              width: Math.max(spec.fins.root, spec.fins.sweep + spec.fins.tip) * SCALE,
              height: (spec.sections.at(-1)!.diameter + spec.fins.span * 2) * SCALE,
            }} transition={morph} fill="transparent" pointerEvents="all"/>
            {([-1, 1] as const).map((side) => <motion.path key={side} initial={false} animate={{ d: finPath(spec, side) }} transition={morph}/>)}
          </g>
          <motion.path initial={false} animate={{ d: `M 44 218 L ${physicalX(spec.length)} 218 M 44 214 L 44 222 M ${physicalX(spec.length)} 214 L ${physicalX(spec.length)} 222` }} transition={morph} className="rocket-measure"/>
          <text x="44" y="246" className="rocket-svg-text">{spec.length} in overall</text>
          <path d={`M 44 267 h ${spec.fins.root * SCALE}`} className="rocket-scale"/>
          <text x={54 + spec.fins.root * SCALE} y="272" className="rocket-svg-text">Scale: {spec.fins.root} in</text>
        </svg>
        <div className="rocket-sections-list">{names.map((name) => <button key={name} type="button" aria-pressed={active === name} onClick={() => setSelected(name)} data-testid={`button-section-${name.toLowerCase().replace(/\s+/g, '-')}`}>
          <span>{name}</span><code>{lengthLabel(name)}</code>
        </button>)}</div>
        <div className="rocket-assumptions">
          <p>Nose shape: {spec.nose === 'elliptical' ? 'elliptical' : spec.nose === 'von-karman' ? 'Von Kármán' : 'not stated, drawn with an illustrative profile'}. <SrcLink spec={spec} page={spec.sections[0].page}/></p>
          {spec.note && <p>{spec.note} <SrcLink spec={spec}/></p>}
          <p>{spec.fins.offset ? <>Fin root trailing edge is <code>{spec.fins.offset} in</code> from the aft end.</> : 'Fin position not stated: the root trailing edge is placed at the aft end.'} <SrcLink spec={spec} page={spec.fins.page}/></p>
          {approximateNames.length > 0 && <p>{capitalize(listText(approximateNames))} lengths are approximate: measured from Figure <code>3</code> and shown to the nearest inch. <SrcLink spec={spec} page={7} figure="Fig. 3"/></p>}
        </div>
      </div>
      <AnimatePresence>{active && <motion.aside
        key="rocket-panel"
        ref={inspectorRef}
        className="rocket-inspector"
        aria-label={`${active} details`}
        initial={{ opacity: 0, x: reduced ? 0 : 16 }}
        animate={{ opacity: 1, x: 0, transition: reduced ? { duration: 0.1 } : { duration: 0.3, ease: EASE_ENTER } }}
        exit={{ opacity: 0, x: reduced ? 0 : 16, transition: reduced ? { duration: 0.1 } : { duration: 0.2, ease: EASE_EXIT } }}
        data-testid="panel-rocket"
      >
        <div className="panel-title"><h2>{active}</h2><button type="button" aria-label="Close section detail" onClick={close}>Close</button></div>
        <p className="mono">{spec.season}</p>
        {section ? <SectionDetail spec={spec} section={section}/> : <>
          <dl>{dimensions.slice(2).map((d) => <div key={d.name}><dt>{d.name}</dt><dd><code>{d.value}</code></dd></div>)}</dl>
          <SrcLink spec={spec} page={spec.fins.page} full/>
          <Link className="rocket-primary" href="/c/fins">Open Fins</Link>
        </>}
      </motion.aside>}</AnimatePresence>
    </div>
    <div className="rocket-dimensions" ref={dimensionsRef} tabIndex={-1} aria-label={`${spec.season} overall dimensions`} role="group">{dimensions.map((d) =>
      <a key={d.name} href={originalDriveUrl(driveUrl(spec, d.page))} target="_blank" rel="noreferrer" className={d.changed ? 'dimension-changed' : ''}
        title={`${spec.document} · ${loc(spec, d.page)}`} aria-label={`${d.name} ${d.value}${d.changed && d.was ? `, changed, was ${d.was}` : ''}. Source: ${spec.document}, ${loc(spec, d.page)}. Opens Drive in a new tab; Drive may open at the first page.`}>
        <span>{d.name}</span><strong><code>{d.value}</code>{d.changed && <span aria-label="Changed" className="delta-mark">◆</span>}</strong>
        <small>p. <code>{d.page}</code></small>{d.changed && d.was && <span className="dimension-was">was <code>{d.was}</code></span>}
      </a>)}
    </div>
    <p className="rocket-evidence-note">Source-linked historical dimensions, not reviewed build guidance. Approximate boundaries and drawing assumptions are labeled above.{previous ? ' Diameter is compared with the previous season’s aft diameter where the airframe steps down.' : ''}</p>
    <Link href="/components" className="rocket-related">Browse all components <ArrowRight size={14} aria-hidden="true"/></Link>
  </main>;
}

function SectionDetail({ spec, section }: { spec: RocketSpec; section: RocketSection }) {
  const component = componentFor(section.component);
  const isAft = spec.sections.at(-1) === section;
  return <>
    <dl><dt>Length</dt><dd><code>{sectionLengthText(section)}</code></dd><dt>Diameter</dt><dd><code>{sectionDiameterText(section)}</code></dd></dl>
    {section.approximate && <p>Approximate: measured from Figure <code>3</code> and shown to the nearest inch; not a manufacturing dimension.</p>}
    <SrcLink spec={spec} page={section.page} figure={section.approximate ? 'Fig. 3' : undefined} full/>
    {section.page !== spec.page && <p>Diameter source, {spec.table}: <SrcLink spec={spec} full/></p>}
    {section.contents && <>
      <h3>What’s inside</h3>
      <blockquote><Contents text={section.contents} emphasis={section.contentsEmphasis}/></blockquote>
      <div className="quote-foot"><SrcLink spec={spec} page={section.contentsPage ?? spec.page} full className="rocket-quote-source"/><CopyText text={section.contents} label="Copy quote" what="Quote" testId="copy-rocket-contents"/></div>
    </>}
    <Link className="rocket-primary" href={`/c/${section.component}`}>Open {component?.name ?? 'component'}</Link>
    {section.recovery && <Link className="rocket-related" href="/c/recovery">Recovery</Link>}
    {isAft && <Link className="rocket-related" href="/c/fins">Fins</Link>}
  </>;
}

/** The full verbatim sentence, with only this section's clause in bold. */
function Contents({ text, emphasis }: { text: string; emphasis?: string }) {
  const at = emphasis ? text.indexOf(emphasis) : -1;
  if (!emphasis || at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<strong>{emphasis}</strong>{text.slice(at + emphasis.length)}</>;
}

const loc = (spec: RocketSpec, page: number, figure?: string) => sourceLocationFor(driveUrl(spec, page), `p. ${page}${figure ? `, ${figure}` : ''}`);
/** Plain Drive link with an honest location; Drive opens at the start, never a promised page jump. */
function SrcLink({ spec, page = spec.page, figure, full, className }: { spec: RocketSpec; page?: number; figure?: string; full?: boolean; className?: string }) {
  const where = loc(spec, page, figure);
  return <a href={originalDriveUrl(driveUrl(spec, page))} target="_blank" rel="noreferrer" className={className} title={`${spec.document} · ${where}`}>
    {full ? spec.document : 'Source'} · <span className="citation-loc">{where}</span><span className="vh"> (opens Drive in a new tab; it may open at the first page)</span>
  </a>;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const listText = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
