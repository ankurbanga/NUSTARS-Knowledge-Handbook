/** A static, to-scale drawing of one season's rocket (same scale as the home map). */
import { CENTER, SCALE, finPath, physicalX, rockets, sectionPath, type RocketSpec } from '../data/rockets';

const LONGEST = Math.max(...rockets.map((r) => r.length));
const WIDEST = Math.max(...rockets.map((r) => r.sections.at(-1)!.diameter / 2 + r.fins.span));

export function RocketSketch({ spec, className }: { spec: RocketSpec; className?: string }) {
  const half = (WIDEST + 1) * SCALE;
  const width = physicalX(LONGEST) + 24;
  return <svg className={`rocket-sketch ${className ?? ''}`} viewBox={`20 ${CENTER - half} ${width - 20} ${half * 2 + 30}`} aria-hidden="true" focusable="false">
    {spec.sections.map((section, i) => <path key={section.name} className="sketch-section" d={sectionPath(spec, i)}/>)}
    {([-1, 1] as const).map((side) => <path key={side} className="sketch-fin" d={finPath(spec, side)}/>)}
    <path className="sketch-measure" d={`M ${physicalX(0)} ${CENTER + half + 14} H ${physicalX(spec.length)} M ${physicalX(0)} ${CENTER + half + 10} v 8 M ${physicalX(spec.length)} ${CENTER + half + 10} v 8`}/>
  </svg>;
}
