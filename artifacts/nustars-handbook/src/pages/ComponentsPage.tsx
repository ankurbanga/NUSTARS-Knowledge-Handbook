import { Link } from 'wouter';
import { components, groups, valueCount } from '../data/seed';
import { knowledgeSummary } from '../lib/knowledge';

export default function ComponentsPage() {
  const documented = components.filter((c) => c.rows?.length).length;
  return <main id="main" className="page components-index">
    <h1 tabIndex={-1}>Components</h1>
    <p className="page-intro"><span className="num">{components.length}</span> rocket systems, grouped as in the <span className="num">2026–27</span> Design folders. <span className="num">{documented}</span> have documented design choices, tests and values; the rest list the Drive files to start from.</p>
    {groups.map((group) => {
      const list = components.filter((c) => c.group === group.id);
      return <section className="index-group" key={group.id} aria-labelledby={`group-${group.id}`}>
        <h2 id={`group-${group.id}`}><span>{group.name}</span><span className="num index-count">{list.length}</span></h2>
        <ul className="index-list">{list.map((c) => {
          const k = c.rows?.length ? knowledgeSummary(c) : null;
          return <li key={c.id}>
            <Link href={`/c/${c.id}`} className="index-row" data-testid={`link-component-${c.id}`}>
              <span className="index-name">{c.name}</span>
              <span className={`index-status ${k ? 'is-documented' : ''}`}>{k ? 'Documented' : 'Not documented yet'}</span>
              <span className="index-meta">{k
                ? <>{k.choices > 0 && <><span className="num">{k.choices}</span> design choices · </>}<span className="num">{k.tests}</span> tests and analysis · <span className="num">{k.reasons}</span> reasons for change · <span className="num">{valueCount(c)}</span> values{k.kinds.length > 0 && <span className="index-kinds">{k.kinds.join(', ')}</span>}</>
                : <><span className="num">{c.driveDocs?.length ?? 0}</span> Drive files</>}</span>
            </Link>
          </li>;
        })}</ul>
      </section>;
    })}
  </main>;
}
