import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

type Status = 'idle' | 'copied' | 'failed';

/**
 * Copies one exact recorded string (quote, table rows, caption). The text is passed
 * through unmodified. If the Clipboard API is unavailable or denied, a read-only,
 * pre-selected textarea is shown so the reader can copy it manually.
 */
export function CopyText({ text, label, what, testId }: { text: string; label: string; what: string; testId?: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (status === 'failed') { areaRef.current?.focus(); areaRef.current?.select(); }
  }, [status]);

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      timer.current = window.setTimeout(() => setStatus('idle'), 2400);
    } catch {
      setStatus('failed');
    }
  };

  return <div className={`copy-text is-${status}`} data-testid={testId}>
    <button type="button" className="copy-button" onClick={copy} aria-describedby={`${id}-status`} data-testid={testId ? `${testId}-button` : undefined}>
      {status === 'copied' ? <Check size={14} aria-hidden="true"/> : <Copy size={14} aria-hidden="true"/>}
      <span>{status === 'copied' ? 'Copied' : label}</span>
    </button>
    <span id={`${id}-status`} className="copy-status" role="status" aria-live="polite" data-testid={testId ? `${testId}-status` : undefined}>
      {status === 'copied' ? `${what} copied to the clipboard.` : status === 'failed' ? `Could not copy the ${what.toLowerCase()} automatically. It is selected below; press Ctrl+C or Cmd+C.` : ''}
    </span>
    {status === 'failed' && <div className="copy-fallback">
      <label htmlFor={`${id}-area`} className="vh">{what}, read-only for manual copying</label>
      <textarea id={`${id}-area`} ref={areaRef} readOnly value={text} rows={Math.min(8, text.split('\n').length + 1)} onFocus={(e) => e.currentTarget.select()} data-testid={testId ? `${testId}-fallback` : undefined}/>
      <button type="button" className="copy-dismiss" onClick={() => setStatus('idle')}>Hide</button>
    </div>}
  </div>;
}

/** Exact tab-separated rows, header first, newline between rows. Cells are not trimmed. */
export const tableText = (header: string[] | undefined, rows: string[][] | undefined) =>
  [...(header?.length ? [header] : []), ...(rows ?? [])].map((r) => r.join('\t')).join('\n');

/** One short explanation per page of how to use citations in Drive. */
export function SourceHelp() {
  return <p className="source-help" data-testid="text-source-help">
    <strong>Using sources.</strong> Drive may open a PDF at its first page. Go to the PDF page shown, or search within the document for a copied quote. Sources may require a team sign-in.
  </p>;
}
