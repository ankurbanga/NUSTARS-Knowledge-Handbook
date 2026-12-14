import { Link } from 'wouter';
import { ChevronRight } from 'lucide-react';
import { seasonRecord, seasons } from '../data/seed';
import { rocketForSeason } from '../data/rockets';
import { RocketSketch } from '../components/RocketSketch';

export default function SeasonsPage() {
  return <main id="main" className="page seasons-index">
    <h1 tabIndex={-1}>Seasons</h1>
    <p className="page-intro">Each season page lists what the seed records for that year: changes with their reasons, tests and problems, open questions and the documents behind them.</p>
    <ol className="season-cards">{seasons.map((season) => {
      const record = seasonRecord(season.id);
      const spec = rocketForSeason(season.id);
      return <li key={season.id}>
        <Link href={`/s/${season.id}`} className="season-card" data-testid={`link-season-${season.id}`}>
          <span className="season-card-head">
            <span className="num season-card-label">{season.label}</span>
            <span className="season-card-comp">{season.competition}{season.project ? ` · ${season.project}` : ''}</span>
          </span>
          <span className="season-card-art">{spec ? <RocketSketch spec={spec}/> : <span className="sketch-none">No rocket drawing in the seed</span>}</span>
          <span className="season-card-stats">
            <span><span className="num">{record.changes.length}</span> changes</span>
            <span><span className="num">{record.tests.length}</span> tests</span>
            <span><span className="num">{record.openItems.length}</span> open</span>
            <span><span className="num">{record.documents.length}</span> documents</span>
          </span>
          <span className="season-card-go">Open season <ChevronRight size={15} aria-hidden="true"/></span>
        </Link>
      </li>;
    })}</ol>
  </main>;
}
