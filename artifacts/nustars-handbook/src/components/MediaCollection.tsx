import { Link } from 'wouter';
import { mediaRecords, mediaKindLabels } from '../data/reviewed-media';
import { seasonLabel } from '../data/seed';
import { T } from './evidence';
import { CopyText } from './CopyText';
import { originalDriveUrl, sourceLocationFor } from '../lib/citations';

/** Link-only, owner-approved additions; never infer captions or asset identity. */
export function MediaCollection({ componentId }: { componentId: string }) {
  const records = mediaRecords.filter((record) => record.component === componentId);
  if (!records.length) return null;
  return <section className="content-section" id="media" aria-labelledby="media-title" tabIndex={-1}>
    <h2 id="media-title">Design and testing media</h2>
    <p className="section-lede">Owner-selected source figures, labeled by media kind. Exact source captions are shown below; originals open in Drive, not in this handbook. Inclusion is not engineering approval.</p>
    <ol className="timeline">{records.map((record) => <li className="timeline-entry" key={record.id} id={record.id} tabIndex={-1}>
      <div className="timeline-season num"><Link href={`/s/${record.season}`}>{seasonLabel(record.season)}</Link></div>
      <div>
        <p className="source-line">{mediaKindLabels[record.kind].label}</p>
        <h3><T>{record.caption}</T></h3>
        {record.panelCaptions.length > 0 && <ul>{record.panelCaptions.map((caption) => <li key={caption}><T>{caption}</T></li>)}</ul>}
        <p className="source-line" data-testid={`text-media-location-${record.id}`}><T>{record.sourceTitle}</T> · <T>{sourceLocationFor(record.url, record.location)}</T> · Figure <span className="num">{record.figure}</span></p>
        {record.evidenceLimits && <p className="source-line">{record.evidenceLimits}</p>}
        <div className="media-actions">
          <a href={originalDriveUrl(record.url)} target="_blank" rel="noreferrer" className="media-open">{mediaKindLabels[record.kind].action}<span className="vh">: {record.caption}, figure {record.figure}; Drive may open at the beginning; find the page or section shown (opens in a new tab)</span></a>
          <CopyText text={[record.caption, ...record.panelCaptions].join('\n')} label={record.panelCaptions.length ? 'Copy caption and panel captions' : 'Copy caption'} what="Caption" testId={`copy-caption-${record.id}`}/>
        </div>
        <p className="source-line">Source and captions verified; record selected by the owner for link-only display on <span className="num">{record.approvedOn}</span>. Historical evidence, not current design guidance.</p>
      </div>
    </li>)}</ol>
  </section>;
}
