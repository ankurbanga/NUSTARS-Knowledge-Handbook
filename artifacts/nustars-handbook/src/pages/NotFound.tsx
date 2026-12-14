import { Link } from 'wouter';
import { useSearchPalette } from '../components/SearchPalette';

export default function NotFound() {
  const { openSearch } = useSearchPalette();
  return <main id="main" className="page not-found">
    <h1 tabIndex={-1}>Page not found</h1>
    <p className="page-intro">This address is not part of the handbook. Components live under <code className="num">/c/</code> and seasons under <code className="num">/s/</code>.</p>
    <div className="not-found-actions">
      <Link href="/" className="text-button">Return to the rocket map</Link>
      <button type="button" className="text-button" onClick={(e) => openSearch({ via: e.detail === 0 ? 'keyboard' : 'pointer' })}>Search the handbook</button>
    </div>
  </main>;
}
