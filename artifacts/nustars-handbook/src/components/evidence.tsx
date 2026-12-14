/** Renderers for seed records: values, evidence, sources, changes, tests and open items. */
import { Fragment, type ReactNode } from 'react';
import { evidenceTypes, groupNames, seasonLabel, sourceFor, type Cell, type ChangeItem, type ComponentData, type Evidence, type OpenItem, type Quoted, type Source, type SourceRef, type Test } from '../data/seed';
import { citationLocation, originalDriveUrl } from '../lib/citations';
import { CopyText, tableText } from './CopyText';
import { EVIDENCE_CAPTION, OPEN_KIND, flagInfo, humanize, toneClass } from '../lib/labels';

/** Wraps every number in IBM Plex Mono without altering the text itself. */
const NUMBER_PATTERN = /([+−]?\d+(?:[.,:/]\d+)*(?:\s?[–-]\s?\d+(?:[.,]\d+)*)?%?|[¼½¾⅛⅜⅝⅞])/g;
export function T({ children }: { children?: string | null }) {
  if (!children) return null;
  const parts = children.split(NUMBER_PATTERN);
  return <>{parts.map((part, i) => (i % 2 === 1 ? <span className="num" key={i}>{part}</span> : part))}</>;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Marks the searched words inside a result, at word starts only (matches the search rule). */
export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const usable = terms.filter((t) => t.length >= 2).sort((a, b) => b.length - a.length);
  if (!usable.length) return <T>{text}</T>;
  const pattern = new RegExp(`(?<![a-z0-9])(${usable.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);
  return <>{parts.map((part, i) => (i % 2 === 1 ? <mark key={i}><T>{part}</T></mark> : <Fragment key={i}><T>{part}</T></Fragment>))}</>;
}

export function FlagChip({ flag }: { flag: string }) {
  const info = flagInfo(flag);
  return <span className="chip chip-attention" title={info.hint || undefined}>{info.label}</span>;
}

export function CellChips({ cell }: { cell?: Cell }) {
  if (!cell?.flag && !cell?.designNote) return null;
  return <span className="cell-chips">{cell.flag && <FlagChip flag={cell.flag}/>}{cell.designNote && <span className="chip chip-design">{cell.designNote}</span>}</span>;
}

export function DriveLink({ source, className, children = 'Open in Drive' }: { source: Source; className?: string; children?: ReactNode }) {
  return <a className={className} href={originalDriveUrl(source.url)} target="_blank" rel="noreferrer">{children}<span className="vh">: {source.title} (opens in a new tab; Drive may open at the first page)</span></a>;
}

export function SourceLine({ refx, label, evidence }: { refx?: SourceRef | null; label?: string; evidence?: Evidence | string | null }) {
  const source = sourceFor(refx?.id);
  if (!refx || !source) return null;
  return <p className="source-line">
    {label && <span className="field-label">{label} </span>}
    <a href={originalDriveUrl(source.url)} target="_blank" rel="noreferrer" title={`${source.title} · ${citationLocation(refx, evidence)}`}>{source.title}<span className="vh"> (opens in a new tab)</span></a>
    {source.season && <> · <span className="num">{seasonLabel(source.season)}</span></>}
    <> · <span className="citation-loc"><T>{citationLocation(refx, evidence)}</T></span></>
  </p>;
}

export function SourceBlock({ refx, evidence }: { refx?: SourceRef | null; evidence?: Evidence | string | null }) {
  const source = sourceFor(refx?.id);
  if (!refx || !source) return <p className="muted">No source document recorded.</p>;
  return <div className="source-block">
    <strong>{source.title}</strong>
    <dl>
      <div><dt>Location</dt><dd data-testid="text-citation-location"><T>{citationLocation(refx, evidence)}</T></dd></div>
      <div><dt>Season</dt><dd>{source.season ? <span className="num">{seasonLabel(source.season)}</span> : 'Several seasons'}</dd></div>
      <div><dt>Format</dt><dd>{source.kind}</dd></div>
    </dl>
  </div>;
}

export function EvidenceView({ evidence }: { evidence?: Evidence | null }) {
  if (!evidence) return <p className="muted">No evidence recorded.</p>;
  const caption = EVIDENCE_CAPTION[evidence.type] ?? humanize(evidence.type);
  const hint = evidenceTypes[evidence.type];
  if (evidence.type === 'table') return <figure className="evidence evidence-table">
    <figcaption title={hint}>{caption}</figcaption>
    <div className="evidence-actions"><CopyText text={tableText(evidence.header, evidence.rows)} label="Copy table rows" what="Table rows" testId="copy-table"/></div>
    <div className="table-scroll"><table>
      <thead><tr>{evidence.header?.map((h, i) => <th key={i} scope="col"><T>{h}</T></th>)}</tr></thead>
      <tbody>{evidence.rows?.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}><T>{v}</T></td>)}</tr>)}</tbody>
    </table></div>
  </figure>;
  if (evidence.type === 'values') return <figure className="evidence evidence-values">
    <figcaption title={hint}>{caption}</figcaption>
    <p><T>{evidence.text}</T></p>
    {evidence.text && <div className="evidence-actions"><CopyText text={evidence.text} label="Copy listed values" what="Listed values" testId="copy-values"/></div>}
  </figure>;
  return <figure className="evidence evidence-quote">
    <figcaption title={hint}>{caption}{evidence.text?.includes('…') ? ' · “…” marks omitted text' : ''}</figcaption>
    <blockquote><T>{evidence.text}</T></blockquote>
    {evidence.text && <div className="evidence-actions"><CopyText text={evidence.text} label="Copy quote" what="Quote" testId="copy-quote"/></div>}
  </figure>;
}

export function QuotedText({ label, quoted }: { label: string; quoted: Quoted }) {
  return <figure className="quoted">
    <figcaption className="field-label">{label}</figcaption>
    <blockquote><T>{quoted.text}</T></blockquote>
    <div className="quote-foot"><SourceLine refx={quoted.source} evidence={quoted.text}/>{quoted.text && <CopyText text={quoted.text} label="Copy quote" what="Quote"/>}</div>
  </figure>;
}

export function ChangeItemView({ item, showParameter = true, id }: { item: ChangeItem; showParameter?: boolean; id?: string }) {
  const fields = ([['From', item.from], ['To', item.to], ['Kept', item.kept], ['Goal', item.goal]] as [string, string | null][]).filter(([, value]) => value != null && value !== '');
  return <div className="change-item" id={id} tabIndex={id ? -1 : undefined}>
    {showParameter && <h4 className="change-parameter">{item.parameter}</h4>}
    {fields.length > 0 && <dl className="change-fields">{fields.map(([label, value]) =>
      <div key={label} className={`field-${label.toLowerCase()}`}><dt>{label}</dt><dd><T>{value}</T></dd></div>)}
    </dl>}
    {item.reason ? <QuotedText label="Reason" quoted={item.reason}/> : <p className="no-reason">No reason written down</p>}
    {item.note && <div className="change-note"><span className="field-label">Note</span><p><T>{item.note}</T></p></div>}
    {item.source && <SourceLine refx={item.source} label="Source"/>}
    {item.related && <QuotedText label="Related" quoted={item.related}/>}
  </div>;
}

export function TestView({ test, compact = false, heading }: { test: Test; compact?: boolean; heading?: 'h3' | 'h4' }) {
  const Heading = heading ?? (compact ? 'h4' : 'h3');
  return <div className="test-body">
    <div className="test-head">
      {compact && <span className="num test-season">{seasonLabel(test.season)}</span>}
      <span className="type-label">{test.kind}</span>
      {test.date && <span className="test-date"><T>{test.date}</T></span>}
      {test.result && <span className={`chip ${toneClass(test.result.tone)}`}><T>{test.result.label}</T></span>}
    </div>
    <Heading><T>{test.title}</T></Heading>
    <EvidenceView evidence={test.evidence}/>
    {test.contextEvidence && <EvidenceView evidence={test.contextEvidence}/>}
    {test.evidenceLimits && <div className="extra-note"><span className="field-label">Evidence limits</span><p><T>{test.evidenceLimits}</T></p></div>}
    {test.extra && <div className="extra-note"><span className="field-label">Additional detail</span><p><T>{test.extra}</T></p></div>}
    {test.source ? <SourceLine refx={test.source} label="Source" evidence={test.evidence}/> : <p className="source-line">No source document recorded.</p>}
  </div>;
}

export function OpenItemView({ item }: { item: OpenItem }) {
  return <div>
    <div className="open-meta">
      <span className={`chip ${item.kind === 'missingFromDocs' ? 'chip-attention' : ''}`}>{OPEN_KIND[item.kind] ?? humanize(item.kind)}</span>
      {item.prefix && <span className="chip chip-design">{item.prefix}</span>}
    </div>
    {item.textIsQuote
      ? <figure className="open-quote"><figcaption className="vh">Quote, word for word</figcaption><blockquote><T>{item.text}</T></blockquote><CopyText text={item.text} label="Copy quote" what="Quote"/></figure>
      : <p className="open-text"><T>{item.text}</T></p>}
    {item.source ? <SourceLine refx={item.source} evidence={item.text}/> : <p className="source-line">No source document recorded.</p>}
  </div>;
}

export function ComponentMeta({ component }: { component: ComponentData }) {
  return <p className="component-meta-line">
    <span>{groupNames[component.group] ?? component.group}</span>
    {component.aliases.length > 0 && <span>Also called {component.aliases.join(', ')}</span>}
    {component.note && <span><T>{component.note}</T></span>}
  </p>;
}
