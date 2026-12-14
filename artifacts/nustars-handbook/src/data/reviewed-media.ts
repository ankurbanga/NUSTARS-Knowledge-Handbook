/**
 * Additive, link-only media. Keep the approved photo baseline byte-for-byte intact.
 * Verification and owner selection: FINS_MEDIA_REVIEW.md.
 */
import photos from './media.json';

export type MediaKind = 'photo' | 'technical-drawing' | 'sketch' | 'test-results';
export const mediaKindLabels: Record<MediaKind, { label: string; action: string }> = {
  photo: { label: 'Photo', action: 'Open photo figure in Drive' },
  'technical-drawing': { label: 'CAD / technical drawing', action: 'Open technical drawing in Drive' },
  sketch: { label: 'Design sketch', action: 'Open sketch in Drive' },
  'test-results': { label: 'Test-results plot', action: 'Open test-results plot in Drive' },
};

export interface MediaRecord {
  id: string;
  component: string;
  season: string;
  kind: MediaKind;
  caption: string;
  panelCaptions: string[];
  figure: string;
  sourceTitle: string;
  location: string;
  url: string;
  approvedOn: string;
  evidenceLimits?: string;
}

export const drawingApproval = {
  approvedOn: '2026-11-03',
  selection: 'sl25-clamp-assembly-pair',
  scope: 'Owner selected only Figures 3.17 and 3.18 for link-only display; not engineering approval.',
  verifiedOn: '2026-11-03',
  verification: 'Original 2024–25 CDR inspected at printed pp. 19–20 / PDF positions 31–32; see FINS_MEDIA_REVIEW.md.',
} as const;

export const reviewedMedia: MediaRecord[] = [
  { id: 'sl25-fin-clamp-subassembly', figure: '3.17', caption: 'Figure 3.17: Fin Clamp Subassembly Drawing', location: 'p. 19, Fig. 3.17' },
  { id: 'sl25-fin-system-assembly', figure: '3.18', caption: 'Figure 3.18: Fin System Assembly', location: 'p. 20, Fig. 3.18' },
].map((record) => ({
  ...record,
  component: 'fins',
  season: '2024-25',
  kind: 'technical-drawing',
  panelCaptions: [],
  sourceTitle: 'Northwestern University - 2025 - CDR Report.pdf',
  url: 'https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view',
  approvedOn: drawingApproval.approvedOn,
  evidenceLimits: 'Historical design drawings, not assembly photographs or evidence of manufacturing completion, successful testing, flight validation or current engineering approval.',
}));

export const mediaRecords: MediaRecord[] = [
  ...photos.records.map((record): MediaRecord => ({
    ...record,
    kind: 'photo',
    sourceTitle: photos.baseline.sourceTitle,
    location: `p. ${record.page}, Fig. ${record.figure}`,
    approvedOn: photos.baseline.approvedOn,
  })),
  ...reviewedMedia,
];
