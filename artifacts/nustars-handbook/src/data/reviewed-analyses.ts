/**
 * Owner-approved additive excerpts; never edit or replace the protected seed.
 * See FINS_ANALYSIS_REVIEW.md for original-source verification and evidence limits.
 */
import type { Test } from './seed';

export const analysisApproval = {
  date: '2026-11-02',
  decision: 'Approve additive records',
  scope: 'Two 2024–25 historical analysis records; not engineering design approval',
} as const;

export const reviewedAnalyses: { id: string; component: string; record: Test }[] = [
  {
    id: 'sl25-fin-normal-force',
    component: 'fins',
    record: {
      season: '2024-25',
      kind: 'Analysis',
      title: 'Fin Normal Force',
      date: null,
      result: { label: 'Predicted load', tone: 'neutral' },
      evidence: {
        type: 'table',
        header: ['Category', 'Value'],
        rows: [
          ['Density, ρ [slug/ft³]', '0.00238'],
          ['Angle of Attack, α [deg]', '6.00'],
          ['Angle of Attack, α [rad]', '0.10'],
          ['Lift Coefficient, CL', '0.66'],
          ['Maximum Velocity, V [ft/s]', '703'],
          ['Fin Area, S [ft²]', '0.3159'],
          ['Fin Normal Force [lbf]', '122.05'],
        ],
      },
      contextEvidence: {
        type: 'quote',
        text: 'The vehicle will experience a maximum angle of attack of α = 6 deg on ascent. Table A.1 outlines the numerical calculations of the expected fin normal force. These calculations will be used later to test and validate as-built fin and fin clamp hardware.',
      },
      evidenceLimits: 'Analytical expected load, not a measured test or completed hardware validation. Separate from the 2023–24 fin FEA at 5° angle of attack.',
      extra: null,
      source: { id: 'sl25cdr', location: 'p. 236, §A.1.1, Table A.1 (PDF page 248)' },
    },
  },
  {
    id: 'sl25-thrust-plate-fea',
    component: 'fins',
    record: {
      season: '2024-25',
      kind: 'Analysis',
      title: 'Thrust Plate FEA',
      date: null,
      result: { label: 'Simulation', tone: 'neutral' },
      evidence: {
        type: 'quote',
        text: 'Finite Element Analysis (FEA) static structural analysis in Ansys shows that the highest stress concentration occurs at the lip of the 6061 aluminum thrust plate. This is the point of contact between the thrust plate and the aft end of the booster airframe. The simulated load reflects the expected maximum motor thrust force, which is approximately 781.5 lbf. The simulation demonstrates that the current design is sufficient as it can withstand the applied force.',
      },
      evidenceLimits: 'The sufficiency statement is a historical report claim about a simulated load, not measured test evidence or current approved guidance. No stress maximum or safety factor is transcribed from the figure legend.',
      extra: null,
      source: { id: 'sl25cdr', location: 'p. 239, §A.1.3, Figure A.2 (PDF page 251)' },
    },
  },
];
