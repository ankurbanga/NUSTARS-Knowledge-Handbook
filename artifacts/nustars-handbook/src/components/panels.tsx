/** Docked evidence/history panels (desktop) and the bottom sheet that hosts them on phones. */
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link } from 'wouter';
import { X } from 'lucide-react';
import { cellValue, changedAt, componentFor, seasons, sourceFor, type ComponentData, type Row } from '../data/seed';
import { STATUS_HINT, flagInfo, relatedTests, termsFor } from '../lib/labels';
import { CellChips, ChangeItemView, DriveLink, EvidenceView, FlagChip, SourceBlock, SourceLine, T, TestView } from './evidence';

const SheetContext = createContext(false);

export function PanelHeader({ eyebrow, title, onClose, closeLabel }: { eyebrow: ReactNode; title: string; onClose: () => void; closeLabel: string }) {
  const inSheet = useContext(SheetContext);
  const heading = <h2>{title}</h2>;
  return <div className="panel-head">
    <div><p className="panel-eyebrow">{eyebrow}</p>{inSheet ? <Dialog.Title asChild>{heading}</Dialog.Title> : heading}</div>
    <button type="button" className="icon-button" onClick={onClose} aria-label={closeLabel}><X size={18} aria-hidden="true"/></button>
  </div>;
}

export function BottomSheet({ open, onClose, onRestoreFocus, children }: { open: boolean; onClose: () => void; onRestoreFocus: () => void; children: ReactNode }) {
  // Keep the last panel on screen while the sheet animates out.
  const last = useRef<ReactNode>(children);
  if (children) last.current = children;
  return <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="sheet-overlay"/>
      <Dialog.Content className="mobile-sheet" aria-describedby={undefined} onCloseAutoFocus={(event) => { event.preventDefault(); onRestoreFocus(); }} data-testid="sheet-detail">
        <div className="sheet-handle" aria-hidden="true"/>
        <SheetContext.Provider value={true}>{children ?? last.current}</SheetContext.Provider>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function EvidencePanel({ component, row, seasonIndex, onClose }: { component: ComponentData; row: Row; seasonIndex: number; onClose: () => void }) {
  const season = seasons[seasonIndex];
  const cell = row.cells[season.id];
  const previous = seasonIndex > 0 ? row.cells[seasons[seasonIndex - 1].id] : undefined;
  const changed = changedAt(row, seasonIndex);
  const source = sourceFor(cell?.source?.id);
  const other = cell?.otherSource;
  const otherDoc = sourceFor(other?.source?.id);
  const also = cell?.alsoIn;
  const alsoDoc = sourceFor(also?.source?.id);
  const see = cell?.seeComponent ? componentFor(cell.seeComponent) : undefined;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: 0 }); }, [row.id, season.id]);
  return <aside ref={ref} className="detail-panel" aria-label={`${row.label}, ${season.label} evidence`} data-testid="panel-evidence">
    <PanelHeader eyebrow={<><span className="num">{season.label}</span> · {component.name} · {row.section}</>} title={row.label} onClose={onClose} closeLabel="Close evidence panel"/>
    <p className={`panel-value ${cell?.status !== 'value' ? 'is-gap' : ''}`}><T>{cellValue(cell)}</T></p>
    {(cell?.flag || cell?.designNote) && <div className="chips">{cell.flag && <FlagChip flag={cell.flag}/>}{cell.designNote && <span className="chip chip-design">{cell.designNote}</span>}</div>}
    {cell?.flag && flagInfo(cell.flag).hint && <p className="flag-explain">{flagInfo(cell.flag).hint}</p>}
    {changed && previous && <p className="changed-from">Changed from <strong><T>{cellValue(previous)}</T></strong> in <span className="num">{seasons[seasonIndex - 1].label}</span></p>}
    {cell && cell.status !== 'value' && STATUS_HINT[cell.status] && <p className="gap-explain">{STATUS_HINT[cell.status]}</p>}
    {cell?.note && <div className="panel-note"><h3>Note</h3><p><T>{cell.note}</T></p></div>}
    {see && <p className="see-also">See <Link href={`/c/${see.id}`}>{see.name}</Link></p>}

    {cell?.status === 'value' && <section className="panel-block" aria-label={other ? 'First source' : 'Source'}>
      <h3>{other ? 'First source' : 'Source'}</h3>
      <SourceBlock refx={cell.source} evidence={cell.evidence}/>
      <EvidenceView evidence={cell.evidence}/>
      {source && <DriveLink source={source} className="open-drive"/>}
    </section>}

    {other && <section className="panel-block second-source" aria-label="Second source">
      <h3>Second source</h3>
      <p className="panel-value secondary"><T>{other.value ?? 'No value recorded'}</T></p>
      <SourceBlock refx={other.source} evidence={other.evidence}/>
      <EvidenceView evidence={other.evidence}/>
      {otherDoc && <DriveLink source={otherDoc} className="open-drive">Open second source in Drive</DriveLink>}
    </section>}

    {also && <section className="panel-block" aria-label="Also in">
      <h3>Also in</h3>
      <SourceBlock refx={also.source} evidence={also.evidence}/>
      <EvidenceView evidence={also.evidence}/>
      {alsoDoc && <DriveLink source={alsoDoc} className="open-drive"/>}
    </section>}
  </aside>;
}

export function HistoryPanel({ component, row, onClose }: { component: ComponentData; row: Row; onClose: () => void }) {
  const reasons = (component.changes ?? []).flatMap((change) => change.items.filter((item) => item.rowId === row.id).map((item) => ({ item, season: change.season, label: change.label })));
  const terms = termsFor(component, row);
  const tests = relatedTests(component, row);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: 0 }); }, [row.id]);
  return <aside ref={ref} className="detail-panel history-panel" aria-label={`${row.label} history`} data-testid="panel-history">
    <PanelHeader eyebrow={<>{component.name} · {row.section} · Parameter history</>} title={row.label} onClose={onClose} closeLabel="Close parameter history"/>
    <ol className="history-list">{seasons.map((season, si) => {
      const cell = row.cells[season.id];
      const changed = changedAt(row, si);
      const previous = si > 0 ? row.cells[seasons[si - 1].id] : undefined;
      const seasonReasons = reasons.filter((x) => x.season === season.id);
      const see = cell?.seeComponent ? componentFor(cell.seeComponent) : undefined;
      return <li className="history-season" key={season.id}>
        <div className="history-head"><span className="num history-season-label">{season.label}</span><CellChips cell={cell}/></div>
        <p className={`history-value ${cell?.status !== 'value' ? 'is-gap' : ''}`}><T>{cellValue(cell)}</T></p>
        {changed && previous && <p className="changed-from">Changed from <strong><T>{cellValue(previous)}</T></strong></p>}
        {seasonReasons.length > 0
          ? <div className="history-reasons">{seasonReasons.map(({ item, label }, k) => <div key={k}>
              <p className="reason-context"><T>{label}</T></p>
              <ChangeItemView item={item} showParameter={item.parameter !== row.label}/>
            </div>)}</div>
          : changed ? <p className="no-reason">No reason written down</p> : null}
        {cell?.note && <div className="panel-note"><h3>Note</h3><p><T>{cell.note}</T></p></div>}
        {see && <p className="see-also">See <Link href={`/c/${see.id}`}>{see.name}</Link></p>}
        {cell?.status === 'value' && <><EvidenceView evidence={cell.evidence}/><SourceLine refx={cell.source} label="Source" evidence={cell.evidence}/></>}
        {cell?.otherSource && <div className="history-other">
          <p className="field-label">Second source · <T>{cell.otherSource.value ?? 'No value recorded'}</T></p>
          <EvidenceView evidence={cell.otherSource.evidence}/>
          <SourceLine refx={cell.otherSource.source} label="Source" evidence={cell.otherSource.evidence}/>
        </div>}
        {cell?.alsoIn && <div className="history-other">
          <p className="field-label">Also in</p>
          <EvidenceView evidence={cell.alsoIn.evidence}/>
          <SourceLine refx={cell.alsoIn.source} label="Source" evidence={cell.alsoIn.evidence}/>
        </div>}
      </li>;
    })}</ol>
    <section className="related-tests" aria-labelledby={`related-${row.id}`}>
      <h3 id={`related-${row.id}`}>Related tests <span className="num nav-count">{tests.length}</span></h3>
      <p className="match-note">Tests whose recorded text mentions {terms.map((t) => `“${t}”`).join(', ')}.</p>
      {tests.length
        ? tests.map((test, i) => <article className="related-test" key={i}><TestView test={test} compact/></article>)
        : <p className="muted">No tests in the seed mention this parameter.</p>}
    </section>
  </aside>;
}
