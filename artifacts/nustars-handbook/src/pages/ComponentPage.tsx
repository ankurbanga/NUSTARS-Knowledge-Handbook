import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ALL, NO_FILTER, filterTests, qualitativeRows, revealFor, splitOpenItems, testKinds, testSeasons, type TestFilter } from '../lib/knowledge';
import { Link, useParams } from 'wouter';
import { cellValue, changeAnchor, changedAt, componentFor, rowIsChanged, seasonLabel, seasons, valueCount, type ComponentData, type Row, type Season } from '../data/seed';
import { citationsFor } from '../lib/labels';
import { MOBILE_QUERY, useMediaQuery } from '../lib/use-media-query';
import { clearIntent, flashElement, useNavIntent } from '../lib/intent';
import { CopyText, SourceHelp } from '../components/CopyText';
import { citationLocation, originalDriveUrl } from '../lib/citations';
import { CellChips, ChangeItemView, ComponentMeta, DriveLink, FlagChip, OpenItemView, SourceLine, T, TestView } from '../components/evidence';
import { BottomSheet, EvidencePanel, HistoryPanel } from '../components/panels';
import NotFound from './NotFound';
import { mediaRecords } from '../data/reviewed-media';
import { MediaCollection } from '../components/MediaCollection';

type CellKey = { rowId: string; seasonId: string };
type Host = 'choices' | 'values';
const keyOf = (rowId: string, seasonId: string) => `${rowId}:${seasonId}`;

export default function ComponentPage() {
  const params = useParams<{ component: string }>();
  const component = componentFor(params.component ?? '');
  if (!component) return <NotFound/>;
  if (!component.rows?.length) return <main id="main" className="page component-page">
    <h1 tabIndex={-1}>{component.name}</h1>
    <ComponentMeta component={component}/>
    <SourceHelp/>
    <NotDocumented component={component}/>
  </main>;
  return <DocumentedComponent key={component.id} component={component}/>;
}

function DocumentedComponent({ component }: { component: ComponentData }) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [activeCell, setActiveCell] = useState<CellKey | null>(null);
  const [activeRow, setActiveRow] = useState<string | null>(null);
  const [highlight, setHighlight] = useState(true);
  const [changedOnly, setChangedOnly] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [host, setHost] = useState<Host>('values');
  const [filter, setFilter] = useState<TestFilter>(NO_FILTER);
  const [gapsOpen, setGapsOpen] = useState(false);
  const filterRef = useRef(filter);
  filterRef.current = filter;
  const choiceRefs = useRef(new Map<string, HTMLButtonElement>());
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const opener = useRef<HTMLElement | null>(null);
  const intent = useNavIntent();

  const rows = component.rows ?? [];
  const visibleRows = changedOnly ? rows.filter(rowIsChanged) : rows;
  const visibleKey = visibleRows.map((r) => r.id).join('|');

  // Close the panel when its row is filtered out of the table.
  useEffect(() => {
    if (host !== 'values') return;
    const ids = visibleKey.split('|');
    if (activeCell && !ids.includes(activeCell.rowId)) setActiveCell(null);
    if (activeRow && !ids.includes(activeRow)) setActiveRow(null);
  }, [visibleKey, activeCell, activeRow, host]);

  // The docked panel narrows the table; keep the selected cell or row in view.
  useEffect(() => {
    if (isMobile) return;
    const refs = host === 'choices' ? choiceRefs : cellRefs;
    const el = activeCell ? refs.current.get(keyOf(activeCell.rowId, activeCell.seasonId)) : activeRow ? (host === 'choices' ? choiceRefs.current.get(`h:${activeRow}`) : rowRefs.current.get(activeRow)) : undefined;
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeCell, activeRow, isMobile, host]);

  // Arrivals from search (same page or another page): open the row's history, scroll, flash.
  useEffect(() => {
    if (!intent || intent.kind === 'rocket' || intent.component !== component.id) return;
    const id = intent.id;
    if (intent.kind === 'row') {
      const row = rows.find((r) => r.id === intent.rowId);
      if (!row) { clearIntent(id); return; }
      setChangedOnly(false);
      setHost('values');
      setActiveCell(null);
      setActiveRow(row.id);
      setAnnouncement(`${row.label} history shown${isMobile ? '' : ' beside the table'}.`);
    } else {
      // Filtered tests and collapsed gaps must still be reachable.
      const reveal = revealFor(component, intent.anchor, filterRef.current);
      if (reveal.resetFilter) setFilter(NO_FILTER);
      if (reveal.openGaps) setGapsOpen(true);
    }
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (intent.kind === 'row') {
          const button = isMobile ? document.getElementById(`card-${intent.rowId}`) as HTMLButtonElement | null : rowRefs.current.get(intent.rowId) ?? null;
          const holder = button?.closest<HTMLElement>(isMobile ? 'article' : 'tr') ?? button;
          opener.current = button;
          holder?.scrollIntoView({ block: 'center' });
          if (!isMobile) button?.focus({ preventScroll: true });
          flashElement(holder ?? null);
        } else {
          const target = document.getElementById(intent.anchor);
          target?.scrollIntoView({ block: 'start' });
          target?.focus({ preventScroll: true });
          flashElement(target);
        }
        clearIntent(id);
      });
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent?.id, component.id]);

  // Direct anchors (fresh load, reload, same-page hash links) into hidden content.
  useEffect(() => {
    let frame = 0;
    const reach = () => {
      const anchor = decodeURIComponent(window.location.hash.slice(1));
      if (!anchor) return;
      const reveal = revealFor(component, anchor, filterRef.current);
      if (reveal.resetFilter) setFilter(NO_FILTER);
      if (reveal.openGaps) setGapsOpen(true);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const target = document.getElementById(anchor);
          target?.scrollIntoView({ block: 'start' });
          target?.focus({ preventScroll: true });
          flashElement(target);
        });
      });
    };
    reach();
    window.addEventListener('hashchange', reach);
    return () => { window.removeEventListener('hashchange', reach); cancelAnimationFrame(frame); };
  // The phone layout replaces the table after the media query is resolved.
  // Reposition direct arrivals after that replacement, even for visible records.
  }, [component, isMobile]);

  const changes = component.changes ?? [];
  const tests = component.tests ?? [];
  const mediaCount = mediaRecords.filter((record) => record.component === component.id).length;
  const { questions, gaps } = splitOpenItems(component);
  const choices = qualitativeRows(component);
  const kinds = testKinds(component);
  const testSeasonIds = testSeasons(component);
  const shownTests = filterTests(component, filter);
  const filtered = filter.season !== ALL || filter.kind !== ALL;
  const reasonCount = changes.reduce((n, c) => n + c.items.filter((i) => i.reason).length, 0);
  const citations = citationsFor(component);
  const changeCount = changes.reduce((n, c) => n + c.items.length, 0);
  const changedRowCount = rows.filter(rowIsChanged).length;
  const flagsPresent = Array.from(new Set(rows.flatMap((r) => Object.values(r.cells).map((c) => c.flag).filter((f): f is string => Boolean(f)))));

  const selectedRow = activeCell ? rows.find((r) => r.id === activeCell.rowId) : undefined;
  const selectedSeasonIndex = activeCell ? seasons.findIndex((s) => s.id === activeCell.seasonId) : -1;
  const historyRow = activeRow ? rows.find((r) => r.id === activeRow) : undefined;
  const panel = selectedRow && selectedSeasonIndex >= 0
    ? <EvidencePanel component={component} row={selectedRow} seasonIndex={selectedSeasonIndex} onClose={() => closeDetail()}/>
    : historyRow ? <HistoryPanel component={component} row={historyRow} onClose={() => closeDetail()}/> : null;
  const panelOpen = Boolean(panel);

  const selectCell = (row: Row, season: Season, el: HTMLElement | null, from: Host = 'values') => {
    opener.current = el;
    setHost(from);
    setActiveCell({ rowId: row.id, seasonId: season.id });
    setActiveRow(null);
    setAnnouncement(`${row.label}, ${season.label}: ${cellValue(row.cells[season.id])}. Evidence shown${isMobile ? '' : from === 'values' ? ' beside the table' : ' beside the design choices'}.`);
  };
  const openRowHistory = (row: Row, el: HTMLElement | null, from: Host = 'values') => {
    opener.current = el;
    setHost(from);
    setActiveRow(row.id);
    setActiveCell(null);
    setAnnouncement(`${row.label} history shown${isMobile ? '' : from === 'values' ? ' beside the table' : ' beside the design choices'}.`);
  };
  function closeDetail() {
    const target = opener.current;
    setActiveCell(null);
    setActiveRow(null);
    setAnnouncement('');
    // On phones the bottom sheet restores focus itself (see BottomSheet).
    if (!isMobile && target?.isConnected) target.focus({ preventScroll: true });
  }
  const restoreSheetFocus = () => { const target = opener.current; if (target?.isConnected) target.focus({ preventScroll: true }); };

  const moveCell = (event: KeyboardEvent<HTMLButtonElement>, row: Row, seasonIndex: number) => {
    const rowIndex = visibleRows.findIndex((r) => r.id === row.id);
    let nextRow = rowIndex, nextSeason = seasonIndex;
    switch (event.key) {
      case 'ArrowRight': nextSeason = Math.min(seasons.length - 1, seasonIndex + 1); break;
      case 'ArrowLeft': nextSeason = Math.max(0, seasonIndex - 1); break;
      case 'ArrowDown': nextRow = Math.min(visibleRows.length - 1, rowIndex + 1); break;
      case 'ArrowUp': nextRow = Math.max(0, rowIndex - 1); break;
      case 'Home': nextSeason = 0; break;
      case 'End': nextSeason = seasons.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const targetRow = visibleRows[nextRow], targetSeason = seasons[nextSeason];
    if (!targetRow || !targetSeason) return;
    const el = cellRefs.current.get(keyOf(targetRow.id, targetSeason.id)) ?? null;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    opener.current = el;
    if (panelOpen) selectCell(targetRow, targetSeason, el, 'values');
  };

  const onMainKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && panelOpen && !isMobile) { event.preventDefault(); closeDetail(); }
  };

  const navItems: [string, string, number][] = [
    ...(choices.length ? [['choices', 'Design choices', choices.length] as [string, string, number]] : []),
    ['tests', 'Tests and analysis', tests.length],
    ...(mediaCount ? [['media', 'Media', mediaCount] as [string, string, number]] : []),
    ['why', 'Why it changed', changeCount],
    ['values', 'Values', rows.length],
    ['questions', 'Open questions', questions.length],
    ...(gaps.length ? [['gaps', 'Documentation gaps', gaps.length] as [string, string, number]] : []),
    ['sources', 'Sources', citations.length],
  ];
  const setFilterPart = (part: Partial<TestFilter>) => setFilter((f) => ({ ...f, ...part }));

  return <main id="main" className="page component-page" onKeyDown={onMainKeyDown}>
    <h1 tabIndex={-1}>{component.name}</h1>
    <p className="page-intro">{choices.length > 0 && <><span className="num">{choices.length}</span> design choices, </>}<span className="num">{tests.length}</span> tests and analysis records, <span className="num">{reasonCount}</span> written reasons for change and <span className="num">{valueCount(component)}</span> documented values across <span className="num">{seasons.length}</span> seasons.</p>
    <SourceHelp/>
    <ComponentMeta component={component}/>
    <p className="evidence-line">Copied from team documents and not reviewed by the team; past seasons are a record, not current guidance.</p>

    <nav className="section-nav" aria-label="On this page">{navItems.map(([id, label, count]) =>
      <a key={id} href={`#${id}`}>{label}<span className="nav-count num">{count}</span></a>)}
    </nav>

    {component.callouts?.map((callout, i) => <aside className="callout" key={i} aria-labelledby={`callout-${i}`}>
      <h2 id={`callout-${i}`}><T>{callout.title}</T></h2>
      {callout.items?.length ? <ol className="callout-items">{callout.items.map((x, j) => <li key={j}>
        <span className="num callout-season">{seasonLabel(x.season)}</span>
        <div><blockquote><T>{x.quote}</T></blockquote><div className="quote-foot"><SourceLine refx={x.source} evidence={x.quote}/><CopyText text={x.quote} label="Copy quote" what="Quote" testId={`copy-callout-${i}-${j}`}/></div></div>
      </li>)}</ol> : null}
      {callout.context && <div className="callout-context"><span className="field-label">Context</span><blockquote><T>{callout.context.quote}</T></blockquote><div className="quote-foot"><SourceLine refx={callout.context.source} evidence={callout.context.quote}/><CopyText text={callout.context.quote} label="Copy quote" what="Quote"/></div></div>}
    </aside>)}

    {choices.length > 0 && <section className="content-section" id="choices" aria-labelledby="choices-title">
      <div className="section-head"><div><h2 id="choices-title">Design choices</h2><p>What was chosen each season, as written in the source. Choose a season for its evidence or a choice for its full history. Past seasons are a record, not the current approved design.</p></div></div>
      <div className={`comparison-layout ${panelOpen && !isMobile && host === 'choices' ? 'has-panel' : ''}`}>
        <ul className="choice-list">{choices.map((row) => <li className="choice-card" key={row.id} data-testid={`card-choice-${row.id}`}>
          <div className="choice-head">
            <h3>{row.label}</h3>
            <button type="button" className={`choice-history ${activeRow === row.id && host === 'choices' ? 'is-active' : ''}`}
              ref={(el) => { const k = `h:${row.id}`; if (el) choiceRefs.current.set(k, el); else choiceRefs.current.delete(k); }}
              aria-label={`${row.label} history`} onClick={(e) => openRowHistory(row, e.currentTarget, 'choices')} data-testid={`button-choice-history-${row.id}`}>History</button>
          </div>
          <ol className="choice-seasons">{seasons.map((season, si) => {
            const cell = row.cells[season.id];
            const changed = changedAt(row, si);
            const active = host === 'choices' && activeCell?.rowId === row.id && activeCell.seasonId === season.id;
            const key = keyOf(row.id, season.id);
            return <li key={season.id}>
              <button type="button"
                ref={(el) => { if (el) choiceRefs.current.set(key, el); else choiceRefs.current.delete(key); }}
                className={['choice-value', changed ? 'changed' : '', active ? 'is-active' : '', cell?.status !== 'value' ? 'gap-cell' : ''].filter(Boolean).join(' ')}
                aria-current={active ? 'true' : undefined}
                onClick={(e) => selectCell(row, season, e.currentTarget, 'choices')}
                data-testid={`button-choice-${row.id}-${season.id}`}>
                <span className="num choice-season">{season.label}</span>
                <span className="choice-text"><T>{cellValue(cell)}</T></span>
                {changed && <span className="change-marker">Changed</span>}
                <CellChips cell={cell}/>
              </button>
            </li>;
          })}</ol>
        </li>)}</ul>
        {!isMobile && host === 'choices' && panel}
      </div>
      <p className="choice-jump"><a href="#tests">Tests and analysis <span className="num">{tests.length}</span></a><a href="#why">Why it changed <span className="num">{reasonCount}</span> written reasons</a><a href="#values">All values <span className="num">{valueCount(component)}</span></a></p>
    </section>}

    <section className="content-section" id="tests" aria-labelledby="tests-title">
      <h2 id="tests-title">Tests and analysis</h2>
      <p className="section-lede">Every test, analysis, assembly, maintenance and problem record for {component.name}, with its original result and source.</p>
      {tests.length > 0 && <div className="catalog-filters" role="group" aria-label="Filter tests and analysis">
        <div className="filter-row" role="group" aria-label="Season">
          <span className="field-label">Season</span>
          <button type="button" className="filter-chip" aria-pressed={filter.season === ALL} onClick={() => setFilterPart({ season: ALL })} data-testid="filter-season-all">All</button>
          {testSeasonIds.map((id) => <button type="button" key={id} className="filter-chip num" aria-pressed={filter.season === id} onClick={() => setFilterPart({ season: id })} data-testid={`filter-season-${id}`}>{seasonLabel(id)}</button>)}
        </div>
        <div className="filter-row" role="group" aria-label="Recorded kind">
          <span className="field-label">Kind</span>
          <button type="button" className="filter-chip" aria-pressed={filter.kind === ALL} onClick={() => setFilterPart({ kind: ALL })} data-testid="filter-kind-all">All</button>
          {kinds.map(([kind, n]) => <button type="button" key={kind} className="filter-chip" aria-pressed={filter.kind === kind} onClick={() => setFilterPart({ kind })} data-testid={`filter-kind-${kind.toLowerCase().replace(/\s+/g, '-')}`}>{kind} <span className="num filter-count">{n}</span></button>)}
        </div>
        <div className="filter-status">
          <span aria-live="polite" data-testid="text-test-count">Showing <span className="num">{shownTests.length}</span> of <span className="num">{tests.length}</span></span>
          {filtered && <button type="button" className="filter-reset" onClick={() => setFilter(NO_FILTER)} data-testid="button-reset-test-filters">Reset filters</button>}
        </div>
      </div>}
      {tests.length === 0 ? <p className="muted">No test records in the seed.</p>
        : shownTests.length === 0 ? <div className="empty-filter catalog-empty" data-testid="empty-tests"><p>No {filter.kind !== ALL ? filter.kind.toLowerCase() : ''} records{filter.season !== ALL ? <> for <span className="num">{seasonLabel(filter.season)}</span></> : ''} in the handbook.</p><button type="button" className="filter-reset" onClick={() => setFilter(NO_FILTER)}>Show all records</button></div>
        : <ol className="timeline">{shownTests.map(({ test, anchor }) => <li className="timeline-entry test-entry" key={anchor} id={anchor} tabIndex={-1}>
          <div className="timeline-season num"><Link href={`/s/${test.season}`}>{seasonLabel(test.season)}</Link></div>
          <TestView test={test}/>
        </li>)}</ol>}
    </section>

    <MediaCollection componentId={component.id}/>

    <section className="content-section" id="why" aria-labelledby="why-title">
      <h2 id="why-title">Why it changed</h2>
      {changes.length ? <ol className="timeline">{changes.map((change, i) => <li className="timeline-entry change-group" key={`${change.season}-${i}`}>
        <div className="timeline-season num"><Link href={`/s/${change.season}`}>{seasonLabel(change.season)}</Link></div>
        <div><h3><T>{change.label}</T></h3>{change.items.map((item, j) => <ChangeItemView key={j} item={item} id={changeAnchor(i, j)}/>)}</div>
      </li>)}</ol> : <p className="muted">No documented changes.</p>}
    </section>

    <section className="content-section" id="values" aria-labelledby="values-title">
      <div className="section-head"><div><h2 id="values-title">Values</h2><p>Detailed numbers by season. Choose any value to see where it came from. Choose a parameter name for its full history.</p></div></div>
      <div className="table-controls">
        <label className="toggle-label"><input type="checkbox" checked={highlight} onChange={(e) => setHighlight(e.target.checked)}/> Highlight changes</label>
        <label className="toggle-label"><input type="checkbox" checked={changedOnly} onChange={(e) => setChangedOnly(e.target.checked)}/> Only rows that changed <span className="num toggle-count">{changedRowCount}</span></label>
        <ul className="legend" aria-label="Legend">
          <li><i className="legend-swatch" aria-hidden="true"/>Changed from the previous season</li>
          <li><span className="legend-gap">Not in docs</span> or <span className="legend-gap">Not set yet</span> marks a gap</li>
          {flagsPresent.map((flag) => <li key={flag}><FlagChip flag={flag}/></li>)}
        </ul>
      </div>
      <div className={`comparison-layout ${panelOpen && !isMobile ? 'has-panel' : ''}`}>
        <div className="values-area">
          {!isMobile && <div className="values-table-wrap">
            <table className="values-table">
              <caption className="vh">{component.name} values by season. Choose a value to open its source, or a parameter name for its history.</caption>
              <thead><tr>
                <th scope="col" className="parameter-sticky">Parameter</th>
                {seasons.map((s) => <th scope="col" key={s.id}><span className="season-head"><Link href={`/s/${s.id}`} className="num season-head-link">{s.label}</Link><small>{s.competition}{s.project ? ` · ${s.project}` : ''}</small></span></th>)}
              </tr></thead>
              <tbody>
                {visibleRows.map((row, ri) => {
                  const newSection = ri === 0 || visibleRows[ri - 1].section !== row.section;
                  return <Fragment key={row.id}>
                    {newSection && <tr className="section-row"><th colSpan={seasons.length + 1} scope="colgroup"><span>{row.section}</span></th></tr>}
                    <tr>
                      <th scope="row" className="parameter-sticky">
                        <button
                          ref={(el) => { if (el) rowRefs.current.set(row.id, el); else rowRefs.current.delete(row.id); }}
                          className={`row-name ${activeRow === row.id ? 'is-active' : ''}`}
                          aria-current={activeRow === row.id ? 'true' : undefined}
                          onClick={(e) => openRowHistory(row, e.currentTarget)}
                          data-testid={`button-row-history-${row.id}`}
                        ><span className="row-label">{row.label}</span><span className="row-hint">History</span></button>
                      </th>
                      {seasons.map((season, si) => {
                        const cell = row.cells[season.id];
                        const changed = changedAt(row, si);
                        const previous = si > 0 ? row.cells[seasons[si - 1].id] : undefined;
                        const active = activeCell?.rowId === row.id && activeCell.seasonId === season.id;
                        const key = keyOf(row.id, season.id);
                        return <td key={season.id}>
                          <button
                            ref={(el) => { if (el) cellRefs.current.set(key, el); else cellRefs.current.delete(key); }}
                            className={['value-cell', highlight && changed ? 'changed' : '', active ? 'is-active' : '', cell?.status !== 'value' ? 'gap-cell' : ''].filter(Boolean).join(' ')}
                            aria-current={active ? 'true' : undefined}
                            onClick={(e) => selectCell(row, season, e.currentTarget)}
                            onKeyDown={(e) => moveCell(e, row, si)}
                            data-testid={`button-cell-${row.id}-${season.id}`}
                          >
                            <span className="cell-value"><T>{cellValue(cell)}</T></span>
                            {highlight && changed && <span className="change-marker">Changed <span className="was-value">was <T>{cellValue(previous)}</T></span></span>}
                            <CellChips cell={cell}/>
                          </button>
                        </td>;
                      })}
                    </tr>
                  </Fragment>;
                })}
                {visibleRows.length === 0 && <tr><td className="empty-filter" colSpan={seasons.length + 1}>No parameters changed across the documented seasons.</td></tr>}
              </tbody>
            </table>
          </div>}
          {isMobile && <div className="mobile-parameters">
            {visibleRows.map((row) => <article className="parameter-card" key={row.id} aria-labelledby={`card-${row.id}`}>
              <button id={`card-${row.id}`} className="mobile-row-name" onClick={(e) => openRowHistory(row, e.currentTarget)} data-testid={`button-mobile-history-${row.id}`}>
                <span className="row-label">{row.label}</span><span className="row-hint">{row.section} · History</span>
              </button>
              <div className="mobile-values">{seasons.map((season, si) => {
                const cell = row.cells[season.id];
                const changed = changedAt(row, si);
                return <button key={season.id} onClick={(e) => selectCell(row, season, e.currentTarget)} className={`mobile-value ${highlight && changed ? 'changed' : ''} ${cell?.status !== 'value' ? 'gap-cell' : ''}`} data-testid={`button-mobile-cell-${row.id}-${season.id}`}>
                  <span className="num">{season.label}</span>
                  <strong><T>{cellValue(cell)}</T></strong>
                  {changed && highlight && <small>Changed · was <T>{cellValue(row.cells[seasons[si - 1].id])}</T></small>}
                  <CellChips cell={cell}/>
                </button>;
              })}</div>
            </article>)}
            {visibleRows.length === 0 && <p className="empty-filter">No parameters changed across the documented seasons.</p>}
          </div>}
        </div>
        {!isMobile && host === 'values' && panel}
      </div>
    </section>

    <section className="content-section" id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Open questions</h2>
      <p className="section-lede">Questions and lessons written in the source documents.</p>
      {questions.length ? <ul className="open-list">{questions.map(({ item, anchor }) => <li key={anchor} id={anchor} tabIndex={-1}>
        <span className="timeline-season num"><Link href={`/s/${item.season}`}>{seasonLabel(item.season)}</Link></span>
        <OpenItemView item={item}/>
      </li>)}</ul> : <p className="muted">No open questions recorded in the sources.</p>}
    </section>

    {gaps.length > 0 && <section className="content-section gaps-section" id="gaps" aria-labelledby="gaps-title">
      <details className="gaps-details" open={gapsOpen} onToggle={(e) => setGapsOpen(e.currentTarget.open)}>
        <summary data-testid="button-toggle-gaps"><h2 id="gaps-title">Documentation gaps <span className="num nav-count">{gaps.length}</span></h2><span className="gaps-hint">Values or records the handbook could not find in the documents. Not active engineering work.</span></summary>
        <ul className="open-list">{gaps.map(({ item, anchor }) => <li key={anchor} id={anchor} tabIndex={-1}>
          <span className="timeline-season num"><Link href={`/s/${item.season}`}>{seasonLabel(item.season)}</Link></span>
          <OpenItemView item={item}/>
        </li>)}</ul>
      </details>
    </section>}

    <section className="content-section" id="sources" aria-labelledby="sources-title">
      <h2 id="sources-title">Sources</h2>
      <table className="sources-table">
        <caption className="vh">Documents cited on this page</caption>
        <thead><tr><th scope="col">Document</th><th scope="col">Season</th><th scope="col">Format</th><th scope="col">Cited at</th><th scope="col" className="count-col">Citations</th><th scope="col"><span className="vh">Link</span></th></tr></thead>
        <tbody>{citations.map(({ id, source, count, locations, unlocated }) => <tr key={id}>
          <th scope="row">{source.title}</th>
          <td data-label="Season">{source.season ? <span className="num">{seasonLabel(source.season)}</span> : 'Several seasons'}</td>
          <td data-label="Format">{source.kind}</td>
          <td data-label="Cited at" className="cited-at">
            {locations.map((loc, i) => <Fragment key={loc}>{i > 0 && '; '}<T>{citationLocation({ id, location: loc })}</T></Fragment>)}
            {unlocated > 0 && <span className="unlocated">{locations.length ? '; ' : ''}{locations.length ? <><span className="num">{unlocated}</span> without a page</> : 'Page or section not recorded'}</span>}
          </td>
          <td data-label="Citations" className="count-col"><span className="num">{count}</span></td>
          <td><DriveLink source={source}/></td>
        </tr>)}</tbody>
      </table>
    </section>

    {isMobile && <BottomSheet open={panelOpen} onClose={closeDetail} onRestoreFocus={restoreSheetFocus}>{panel}</BottomSheet>}
    <p className="vh" aria-live="polite" aria-atomic="true">{announcement}</p>
  </main>;
}

function NotDocumented({ component }: { component: ComponentData }) {
  const docs = component.driveDocs ?? [];
  return <section className="not-documented" aria-labelledby="not-documented-title">
    <h2 id="not-documented-title">Not documented yet</h2>
    <p>No values have been copied into the handbook for this component. These are the Drive files listed for it in the seed{component.seasonReportsCoverIt ? '; the season reports also cover it' : ''}. No page, section or quote is recorded for them.</p>
    {docs.length ? <table className="sources-table docs-table">
      <caption className="vh">Drive files for {component.name}</caption>
      <thead><tr><th scope="col">Drive file</th><th scope="col">Season</th><th scope="col"><span className="vh">Link</span></th></tr></thead>
      <tbody>{docs.map((doc) => <tr key={doc.driveId}>
        <th scope="row"><T>{doc.title}</T></th>
        <td data-label="Season"><Link href={`/s/${doc.season}`} className="num">{seasonLabel(doc.season)}</Link></td>
        <td><a href={originalDriveUrl(doc.url)} target="_blank" rel="noreferrer" title={`${doc.title} · Page or section not recorded`}>Open in Drive<span className="vh">: {doc.title} (opens in a new tab)</span></a></td>
      </tr>)}</tbody>
    </table> : <p className="muted">No Drive files are listed for this component.</p>}
  </section>;
}
