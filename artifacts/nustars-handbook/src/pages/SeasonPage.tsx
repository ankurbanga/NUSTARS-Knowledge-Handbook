import { Link, useParams } from 'wouter';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { changeAnchor, openAnchor, seasonById, seasonRecord, seasons, testAnchor, type SeasonChange } from '../data/seed';
import { diameterText, rocketForSeason } from '../data/rockets';
import { RocketSketch } from '../components/RocketSketch';
import { ChangeItemView, OpenItemView, T, TestView } from '../components/evidence';
import NotFound from './NotFound';
import { SourceHelp } from '../components/CopyText';
import { originalDriveUrl, sourceLocationFor } from '../lib/citations';

export default function SeasonPage() {
  const params = useParams<{ season: string }>();
  const season = seasonById(params.season);
  if (!season) return <NotFound/>;
  const index = seasons.indexOf(season);
  const previous = seasons[index - 1], next = seasons[index + 1];
  const record = seasonRecord(season.id);
  const spec = rocketForSeason(season.id);
  const byComponent = groupChanges(record.changes);

  const summary: [string, string, number][] = [
    ['changes', 'Changes', record.changes.length],
    ['tests', 'Tests and problems', record.tests.length],
    ['questions', 'Open questions', record.openItems.length],
    ['documents', 'Documents', record.documents.length],
  ];

  return <main id="main" className="page season-page">
    <p className="season-eyebrow"><span>{season.competition}</span>{season.project && <span>{season.project}</span>}</p>
    <h1 tabIndex={-1}><span className="num">{season.label}</span> season</h1>
    <p className="page-intro">Everything the seed records for <span className="num">{season.label}</span>, gathered from every component. Quotes are copied word for word; each item links back to its component page.</p>
    <SourceHelp/>

    <div className="season-top">
      <figure className="season-rocket">
        {spec ? <Link href={`/?season=${season.id}`} className="season-rocket-link" aria-label={`Open the ${season.label} rocket on the rocket map`} data-testid="link-season-rocket">
          <RocketSketch spec={spec}/>
          <figcaption>
            <span><span className="num">{spec.length} in</span> overall · <span className="num">{diameterText(spec)}</span></span>
            <span className="season-rocket-go">Open on the rocket map <ArrowRight size={14} aria-hidden="true"/></span>
          </figcaption>
        </Link> : <div className="season-rocket-none">
          <p><strong>No rocket drawing for this season.</strong></p>
          <p>The seed has no overall dimensions for <span className="num">{season.label}</span> yet, so nothing is drawn.</p>
        </div>}
      </figure>
      <nav className="season-summary" aria-label="On this page">{summary.map(([id, label, count]) =>
        <a key={id} href={`#${id}`} className={count === 0 ? 'is-zero' : ''}><span className="num season-summary-count">{count}</span><span>{label}</span></a>)}
      </nav>
    </div>

    <section className="content-section season-section" id="changes" aria-labelledby="changes-title">
      <h2 id="changes-title">Changes <span className="num nav-count">{record.changes.length}</span></h2>
      {byComponent.length ? byComponent.map(({ component, entries }) => <div className="season-component" key={component.id}>
        <h3><Link href={`/c/${component.id}`}>{component.name}</Link></h3>
        {entries.map(({ change, groupIndex, items }) => <div className="season-change-group" key={groupIndex}>
          <p className="reason-context"><T>{change.label}</T></p>
          {items.map(({ item, itemIndex }) => <div className="season-item" key={itemIndex}>
            <ChangeItemView item={item}/>
            <Link href={`/c/${component.id}#${changeAnchor(groupIndex, itemIndex)}`} className="season-item-link">See in {component.name} <ArrowRight size={13} aria-hidden="true"/></Link>
          </div>)}
        </div>)}
      </div>) : <p className="season-empty">The seed records no changes for <span className="num">{season.label}</span>.</p>}
    </section>

    <section className="content-section season-section" id="tests" aria-labelledby="tests-title">
      <h2 id="tests-title">Tests and problems <span className="num nav-count">{record.tests.length}</span></h2>
      {record.tests.length ? <ol className="season-list">{record.tests.map(({ component, test, index: i }) => <li className="season-item" key={`${component.id}-${i}`}>
        <p className="season-item-component"><Link href={`/c/${component.id}`}>{component.name}</Link></p>
        <TestView test={test}/>
        <Link href={`/c/${component.id}#${testAnchor(i)}`} className="season-item-link">See in {component.name} <ArrowRight size={13} aria-hidden="true"/></Link>
      </li>)}</ol> : <p className="season-empty">The seed records no tests for <span className="num">{season.label}</span>.</p>}
    </section>

    <section className="content-section season-section" id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Open questions <span className="num nav-count">{record.openItems.length}</span></h2>
      {record.openItems.length ? <ul className="season-list">{record.openItems.map(({ component, item, index: i }) => <li className="season-item" key={`${component.id}-${i}`}>
        <p className="season-item-component"><Link href={`/c/${component.id}`}>{component.name}</Link></p>
        <OpenItemView item={item}/>
        <Link href={`/c/${component.id}#${openAnchor(i)}`} className="season-item-link">See in {component.name} <ArrowRight size={13} aria-hidden="true"/></Link>
      </li>)}</ul> : <p className="season-empty">The seed records no open questions for <span className="num">{season.label}</span>.</p>}
    </section>

    <section className="content-section season-section" id="documents" aria-labelledby="documents-title">
      <h2 id="documents-title">Documents <span className="num nav-count">{record.documents.length}</span></h2>
      {record.documents.length ? <table className="sources-table">
        <caption className="vh">Documents for {season.label}</caption>
        <thead><tr><th scope="col">Document</th><th scope="col">Format</th><th scope="col">Component</th><th scope="col"><span className="vh">Link</span></th></tr></thead>
        <tbody>{record.documents.map((doc) => <tr key={`${doc.sourceId ?? doc.component?.id}-${doc.url}`}>
          <th scope="row"><T>{doc.title}</T></th>
          <td data-label="Format">{doc.kind}</td>
          <td data-label="Component">{doc.component ? <Link href={`/c/${doc.component.id}`}>{doc.component.name}</Link> : 'Season document'}</td>
          <td><a href={originalDriveUrl(doc.url)} target="_blank" rel="noreferrer" className="drive-link" title={`${doc.title} · ${sourceLocationFor(doc.url, null)}`}>Open in Drive <ArrowUpRight size={13} aria-hidden="true"/><span className="vh">: {doc.title} (opens in a new tab)</span></a></td>
        </tr>)}</tbody>
      </table> : <p className="season-empty">No documents are listed for <span className="num">{season.label}</span>.</p>}
    </section>

    <nav className="season-pager" aria-label="Other seasons">
      {previous ? <Link href={`/s/${previous.id}`} className="pager-link pager-prev" data-testid="link-season-prev">
        <ArrowLeft size={16} aria-hidden="true"/><span><small>Previous season</small><span className="num">{previous.label}</span></span>
      </Link> : <span/>}
      {next ? <Link href={`/s/${next.id}`} className="pager-link pager-next" data-testid="link-season-next">
        <span><small>Next season</small><span className="num">{next.label}</span></span><ArrowRight size={16} aria-hidden="true"/>
      </Link> : <span/>}
    </nav>
  </main>;
}

type ComponentChanges = { component: SeasonChange['component']; entries: { change: SeasonChange['change']; groupIndex: number; items: SeasonChange[] }[] };
function groupChanges(changes: SeasonChange[]): ComponentChanges[] {
  const out: ComponentChanges[] = [];
  for (const entry of changes) {
    let bucket = out.find((b) => b.component.id === entry.component.id);
    if (!bucket) { bucket = { component: entry.component, entries: [] }; out.push(bucket); }
    let group = bucket.entries.find((g) => g.groupIndex === entry.groupIndex);
    if (!group) { group = { change: entry.change, groupIndex: entry.groupIndex, items: [] }; bucket.entries.push(group); }
    group.items.push(entry);
  }
  return out;
}
