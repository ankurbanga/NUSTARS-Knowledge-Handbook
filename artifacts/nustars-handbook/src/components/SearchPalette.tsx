/**
 * Command-palette search. Opens from the header button, "/" or Ctrl/Cmd+K.
 * Ranking is the deterministic algorithm in lib/search.ts; cmdk only handles
 * keyboard movement (shouldFilter is off, so it never re-ranks or fuzzy-matches).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import { useLocation } from 'wouter';
import { ArrowUpRight, CornerDownLeft, Search, X } from 'lucide-react';
import { EXAMPLE_QUERIES, search, type Ranked, type SearchResponse } from '../lib/search';
import { requestIntent } from '../lib/intent';
import { flagInfo } from '../lib/labels';
import { originalDriveUrl } from '../lib/citations';
import { Highlight, T } from './evidence';

type OpenVia = 'keyboard' | 'pointer';
type SearchApi = { openSearch: (options?: { query?: string; via?: OpenVia }) => void; isOpen: boolean };
const SearchContext = createContext<SearchApi>({ openSearch: () => undefined, isOpen: false });
export const useSearchPalette = () => useContext(SearchContext);

const isTypingTarget = (el: EventTarget | null) => {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
};

export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  // Keyboard opens and result selections skip animation entirely.
  const [instant, setInstant] = useState(false);
  const navigated = useRef(false);

  const openSearch = useCallback((options?: { query?: string; via?: OpenVia }) => {
    setInstant((options?.via ?? 'pointer') === 'keyboard');
    if (options?.query !== undefined) setQuery(options.query);
    navigated.current = false;
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const k = event.key.toLowerCase();
      if (k === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        setInstant(true);
        navigated.current = false;
        setOpen((was) => !was);
        return;
      }
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !isTypingTarget(event.target) && !event.defaultPrevented) {
        event.preventDefault();
        setInstant(true);
        navigated.current = false;
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const api = useMemo(() => ({ openSearch, isOpen: open }), [openSearch, open]);
  return <SearchContext.Provider value={api}>
    {children}
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) setOpen(false); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="palette-overlay" data-instant={instant ? '' : undefined}/>
        <Dialog.Content
          className="palette"
          data-instant={instant ? '' : undefined}
          aria-describedby="palette-help"
          onOpenAutoFocus={(event) => {
            // Focus the field with the caret after any text carried in from the home search box.
            event.preventDefault();
            const input = document.querySelector<HTMLInputElement>('.palette-input input');
            input?.focus();
            input?.setSelectionRange(input.value.length, input.value.length);
          }}
          onCloseAutoFocus={(event) => { if (navigated.current) event.preventDefault(); }}
          data-testid="search-palette"
        >
          <Dialog.Title className="vh">Search the handbook</Dialog.Title>
          <Palette
            query={query}
            setQuery={setQuery}
            onDone={(didNavigate) => { navigated.current = didNavigate; setInstant(true); setOpen(false); }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </SearchContext.Provider>;
}

function Palette({ query, setQuery, onDone }: { query: string; setQuery: (q: string) => void; onDone: (navigated: boolean) => void }) {
  const [location, navigate] = useLocation();
  const result = useMemo(() => search(query), [query]);
  const hasQuery = query.trim().length > 0;
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { listRef.current?.scrollTo({ top: 0 }); }, [query]);

  const go = (ranked: Ranked) => {
    const target = ranked.item.target;
    if (target.kind === 'external') {
      window.open(originalDriveUrl(target.url), '_blank', 'noopener,noreferrer');
      onDone(false);
      return;
    }
    if (target.kind === 'row' || target.kind === 'anchor') {
      requestIntent(target.kind === 'row'
        ? { kind: 'row', component: target.component, rowId: target.rowId }
        : { kind: 'anchor', component: target.component, anchor: target.anchor });
      const href = `/c/${target.component}`;
      if (location !== href) navigate(href);
    } else if (target.kind === 'rocket') {
      requestIntent({ kind: 'rocket', section: target.section });
      if (location !== '/') navigate('/');
    } else if (target.kind === 'page') {
      if (location !== target.href) navigate(target.href);
      else requestAnimationFrame(() => { window.scrollTo({ top: 0 }); document.querySelector<HTMLElement>('#main h1')?.focus({ preventScroll: true }); });
    }
    onDone(true);
  };

  return <Command shouldFilter={false} loop label="Search the handbook" className="palette-command">
    <div className="palette-input">
      <Search size={18} aria-hidden="true"/>
      <Command.Input value={query} onValueChange={setQuery} placeholder="Search values, reasons, tests, sections…" aria-label="Search the handbook" data-testid="input-search"/>
      {hasQuery && <button type="button" className="palette-clear" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} aria-hidden="true"/></button>}
      <Dialog.Close className="palette-esc" aria-label="Close search"><kbd>Esc</kbd></Dialog.Close>
    </div>
    {hasQuery && <QueryHints result={result}/>}
    {hasQuery && result.total === 0 && <EmptyResult result={result} onExample={setQuery}/>}
    <Command.List ref={listRef} className="palette-list">
      {!hasQuery && <Command.Group heading="Try one of these">
        {EXAMPLE_QUERIES.map((q) => <Command.Item key={q} value={`example:${q}`} onSelect={() => setQuery(q)} className="palette-example">
          <Search size={14} aria-hidden="true"/><span>{q}</span>
        </Command.Item>)}
      </Command.Group>}
      {result.groups.map((group) => <Command.Group key={group.type} heading={<GroupHeading name={group.name} shown={group.items.length} total={group.total}/>}>
        {group.items.map((ranked) => <Command.Item key={ranked.item.key} value={ranked.item.key} onSelect={() => go(ranked)} className={`palette-item type-${ranked.item.type}`} data-testid={`search-result-${ranked.item.key}`}>
          <ResultRow ranked={ranked} terms={result.terms}/>
        </Command.Item>)}
      </Command.Group>)}
    </Command.List>
    <div className="palette-foot" id="palette-help">
      <span className="palette-keys"><kbd>↑</kbd><kbd>↓</kbd> move <kbd><CornerDownLeft size={11} aria-label="Enter"/></kbd> open <kbd>Esc</kbd> close</span>
      <span>Exact words and a fixed synonym list. No spelling guesses, no AI.</span>
    </div>
  </Command>;
}

function GroupHeading({ name, shown, total }: { name: string; shown: number; total: number }) {
  return <span className="palette-group-head"><span>{name}</span><span className="num">{shown < total ? `${shown} of ${total}` : total}</span></span>;
}

function QueryHints({ result }: { result: SearchResponse }) {
  const parts: ReactNode[] = [];
  if (result.tokens.length) parts.push(<span key="t">Searching for {result.tokens.map((t, i) => <b key={t}>{i > 0 ? ', ' : ''}{t}</b>)}</span>);
  if (result.expansions.length) parts.push(<span key="e">Also matching {result.expansions.map((e, i) => <span key={e.token}>{i > 0 ? '; ' : ''}{e.token} → {e.terms.join(', ')}</span>)}</span>);
  const intent = result.intents.includes('change') ? 'Reasons first' : result.intents.includes('test') ? 'Tests first' : result.intents.includes('open') ? 'Open questions first' : null;
  if (intent) parts.push(<span key="i">{intent}{result.intentOnly.length ? <> because of <b>{result.intentOnly.join(', ')}</b></> : null}</span>);
  if (result.ignored.length) parts.push(<span key="s">Skipped common words {result.ignored.join(', ')}</span>);
  return <div className="palette-hints" aria-live="polite">
    {parts.length > 0 && <p>{parts.map((p, i) => <span key={i} className="hint-part">{p}</span>)}</p>}
    {result.partial && <p className="hint-partial">Nothing has every word. Showing results with some of them, ranked lower.</p>}
    <span className="vh">{result.total === 0 ? 'No results' : `${result.total} results`}</span>
  </div>;
}

function EmptyResult({ result, onExample }: { result: SearchResponse; onExample: (q: string) => void }) {
  const onlySkipped = result.tokens.length === 0;
  return <div className="palette-empty" role="status">
    <p className="palette-empty-title">{onlySkipped ? 'Nothing left to search for.' : <>Nothing in the handbook matches <q>{result.tokens.join(' ')}</q>.</>}</p>
    {onlySkipped && <p>Every word in the query is a common word the search skips. Add the part, value or test you are looking for.</p>}
    <p>Search looks through seed values, change reasons, tests, open questions, rocket sections, page names and document titles. It matches whole words and word starts, so a misspelling finds nothing.</p>
    <p className="palette-empty-try">Try {EXAMPLE_QUERIES.map((q, i) => <span key={q}>{i > 0 ? ', ' : ''}<button type="button" onClick={() => onExample(q)}>{q}</button></span>)}</p>
  </div>;
}

function ResultRow({ ranked, terms }: { ranked: Ranked; terms: string[] }) {
  const { item } = ranked;
  const values = item.seasonValues;
  return <div className="result">
    <div className="result-main">
      <span className="result-title"><Highlight text={item.title} terms={terms}/></span>
      {item.target.kind === 'external' && <span className="result-ext"><ArrowUpRight size={13} aria-hidden="true"/><span className="vh">opens Drive in a new tab</span></span>}
    </div>
    {values?.length
      ? <dl className="result-seasons">{values.map((v) => <div key={v.season} className={v.isGap ? 'is-gap' : ''}>
          <dt className="num">{v.season}</dt>
          <dd><Highlight text={v.value} terms={terms}/>{v.flag ? <span className="result-flag"> · {flagInfo(v.flag).label}</span> : null}</dd>
        </div>)}</dl>
      : item.sub ? <p className="result-sub"><T>{item.sub}</T></p> : null}
  </div>;
}
