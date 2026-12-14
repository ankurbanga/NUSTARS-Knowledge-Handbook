/**
 * The only source of rocket geometry in the handbook. Every number is copied
 * from the season document named on the spec; raw values are kept exactly so
 * the drawing stays to scale (2025–26 sections sum to 108 in).
 */
export type RocketSection = {
  name: string;
  length: number;
  diameter: number;
  endDiameter?: number;
  component: string;
  page: number;
  /** Boundary measured from a figure, not stated in a table. Displayed as a whole number. */
  approximate?: boolean;
  /** Verbatim sentence from the source document. */
  contents?: string;
  /** The clause of `contents` that is about this section; set in bold. */
  contentsEmphasis?: string;
  contentsPage?: number;
  recovery?: boolean;
};
export type RocketSpec = {
  season: string;
  seasonId: string;
  document: string;
  driveId: string;
  page: number;
  table: string;
  length: number;
  /** Body diameter; for a stepped airframe this is the forward diameter. */
  diameter: number;
  /** Aft diameter of a stepped airframe. Used when the next season is compared. */
  aftDiameter?: number;
  nose: 'elliptical' | 'unstated' | 'von-karman';
  sections: RocketSection[];
  fins: { root: number; tip: number; span: number; sweep: number; offset: number; page: number };
  note?: string;
};

const ATLAS_CONTENTS = 'The main parachute is located in the forward section above the avionics bay and the drogue parachute is in the booster section.';

export const rockets: RocketSpec[] = [
  {
    season: '2023–24', seasonId: '2023-24', document: 'Student Launch CDR', driveId: '1Pf3SSHQYwSOQAKD84roL87Qpr11EdqC5',
    page: 22, table: 'Table 3.7, full-scale', length: 119, diameter: 6.17, aftDiameter: 5.15, nose: 'elliptical',
    sections: [
      { name: 'Nose cone', length: 6, diameter: 6.17, component: 'nose-cone', page: 22 },
      { name: 'Payload section', length: 32, diameter: 6.17, component: 'payload-mech', page: 22 },
      { name: 'Transition', length: 3, diameter: 6.17, endDiameter: 5.15, component: 'airframe', page: 22 },
      { name: 'Remaining airframe', length: 78, diameter: 5.15, component: 'airframe', page: 22 },
    ],
    fins: { root: 12, tip: 6, span: 4.7, sweep: 3, offset: 0.5, page: 22 },
  },
  {
    season: '2024–25', seasonId: '2024-25', document: 'Student Launch CDR', driveId: '1Is3TGEChjLwQFNEfohbS2fqxJENFjd38',
    page: 37, table: 'Table 3.3, full-scale', length: 104.75, diameter: 5.15, nose: 'unstated',
    sections: [
      { name: 'Nose cone', length: 27, diameter: 5.15, component: 'nose-cone', page: 37 },
      { name: 'Camera band', length: 2, diameter: 5.15, component: 'onboard-video', page: 37 },
      { name: 'Forward airframe', length: 26, diameter: 5.15, component: 'airframe', page: 37 },
      { name: 'Avionics switch band', length: 2, diameter: 5.15, component: 'avionics', page: 37 },
      { name: 'Aft airframe', length: 20, diameter: 5.15, component: 'airframe', page: 37 },
      { name: 'ADS flap band', length: 3, diameter: 5.15, component: 'active-drag', page: 37 },
      { name: 'Booster', length: 24.75, diameter: 5.15, component: 'airframe', page: 37 },
    ],
    fins: { root: 10, tip: 4, span: 5.25, sweep: 8, offset: 0, page: 37 },
    note: 'PDR dimensions; the CDR says the forward airframe was lengthened later.',
  },
  {
    season: '2025–26', seasonId: '2025-26', document: 'IREC Project Technical Report', driveId: '1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ',
    page: 7, table: 'Table 2', length: 108, diameter: 5, nose: 'von-karman',
    sections: [
      { name: 'Nose cone', length: 21.15, diameter: 5, component: 'nose-cone', page: 11 },
      { name: 'Forward section', length: 21.71, diameter: 5, component: 'airframe', page: 7, approximate: true,
        contents: ATLAS_CONTENTS, contentsEmphasis: 'The main parachute is located in the forward section above the avionics bay', contentsPage: 7, recovery: true },
      { name: 'Avionics bay', length: 11.97, diameter: 5, component: 'avionics', page: 7, approximate: true },
      { name: 'Booster', length: 53.17, diameter: 5, component: 'airframe', page: 7, approximate: true,
        contents: ATLAS_CONTENTS, contentsEmphasis: 'the drogue parachute is in the booster section', contentsPage: 7, recovery: true },
    ],
    fins: { root: 10, tip: 2, span: 5.25, sweep: 10, offset: 0, page: 8 },
  },
];

export const FINS = 'Fins';

export const driveUrl = (spec: RocketSpec, page = spec.page) =>
  `https://drive.google.com/file/d/${spec.driveId}/view#page=${page}`;

export const rocketForSeason = (seasonId?: string | null) => rockets.find((r) => r.seasonId === seasonId);

/* ── Display: approximate lengths are always shown as whole inches ── */
export const sectionLength = (section: RocketSection) =>
  section.approximate ? `≈ ${Math.round(section.length)}` : `${section.length}`;
export const sectionLengthText = (section: RocketSection) => `${sectionLength(section)} in`;
export const sectionLengthSpoken = (section: RocketSection) =>
  section.approximate ? `approximately ${Math.round(section.length)} inches, measured from Figure 3` : `${section.length} inches`;
export const sectionDiameterText = (section: RocketSection) =>
  `${section.diameter}${section.endDiameter !== undefined ? ` → ${section.endDiameter}` : ''} in`;

/** "6.17 in forward / 5.15 in aft" for a stepped airframe, otherwise "5.15 in". */
export const diameterText = (spec: RocketSpec) =>
  spec.aftDiameter !== undefined ? `${spec.diameter} in forward / ${spec.aftDiameter} in aft` : `${spec.diameter} in`;
/** The diameter a following season is compared against: the aft diameter when the airframe steps down. */
export const diameterForComparison = (spec: RocketSpec) => spec.aftDiameter ?? spec.diameter;

export const sectionsNamed = (name: string) =>
  rockets.map((spec) => ({ spec, section: spec.sections.find((s) => s.name === name) }));
export const allSectionNames = () => {
  const names: string[] = [];
  for (const spec of rockets) for (const s of spec.sections) if (!names.includes(s.name)) names.push(s.name);
  return names;
};

// All coordinates use one fixed scale across seasons, never fit each rocket to
// the same length. Eight drawing units represent one inch in both axes.
export const SCALE = 8;
export const START = 44;
export const CENTER = 132;
export const physicalX = (inches: number) => START + inches * SCALE;

export function sectionPath(spec: RocketSpec, index: number): string {
  const section = spec.sections[index];
  if (!section) return `M ${physicalX(spec.length)} ${CENTER} L ${physicalX(spec.length)} ${CENTER} L ${physicalX(spec.length)} ${CENTER} L ${physicalX(spec.length)} ${CENTER} Z`;
  const start = spec.sections.slice(0, index).reduce((n, s) => n + s.length, 0);
  const x = physicalX(start), end = physicalX(start + section.length);
  const radius = section.diameter * SCALE / 2;
  if (index === 0) {
    const top: string[] = [], bottom: string[] = [];
    for (let step = 0; step <= 32; step++) {
      const t = step / 32;
      const theta = Math.acos(1 - 2 * t);
      const ratio = spec.nose === 'elliptical' ? Math.sqrt(1 - (1 - t) ** 2)
        : spec.nose === 'von-karman' ? Math.sqrt(Math.max(0, (theta - Math.sin(2 * theta) / 2) / Math.PI))
        : t; // Unstated profile: explicitly labeled illustrative, not a claim.
      top.push(`${x + section.length * SCALE * t} ${CENTER - radius * ratio}`);
      bottom.unshift(`${x + section.length * SCALE * t} ${CENTER + radius * ratio}`);
    }
    return `M ${top.join(' L ')} L ${bottom.join(' L ')} Z`;
  }
  const endRadius = (section.endDiameter ?? section.diameter) * SCALE / 2;
  return `M ${x} ${CENTER - radius} L ${end} ${CENTER - endRadius} L ${end} ${CENTER + endRadius} L ${x} ${CENTER + radius} Z`;
}

export function finPath(spec: RocketSpec, side: -1 | 1): string {
  const f = spec.fins;
  const leading = spec.length - f.offset - f.root;
  const bodyDiameter = spec.sections.at(-1)!.diameter;
  const rootY = CENTER + side * bodyDiameter * SCALE / 2;
  const tipY = rootY + side * f.span * SCALE;
  return `M ${physicalX(leading)} ${rootY} L ${physicalX(leading + f.sweep)} ${tipY} L ${physicalX(leading + f.sweep + f.tip)} ${tipY} L ${physicalX(leading + f.root)} ${rootY} Z`;
}
