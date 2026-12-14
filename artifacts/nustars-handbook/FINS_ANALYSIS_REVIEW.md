# Fins analysis source review

Status: **Owner approved “Approve additive records” on 2026-11-02. Both records are integrated into the catalog and deterministic search.**

Reviewed 2026-11-02. Approved approach: append the two candidates below in a separate, reviewed collection, leaving `src/data/seed.json` byte-for-byte unchanged. Approval permits catalog/search integration of these historical excerpts only; it is not engineering approval of the designs. The collection is `src/data/reviewed-analyses.ts`; baseline anchors are preserved, with these additions at `test-7` and `test-8`. Table typography is normalized to plain text in the app (for example, subscript L is written CL).

## Candidate 1 — Fin Normal Force

- Component: Fins
- Season: 2024–25
- Kind: Analysis
- Proposed result label: Predicted load (neutral; not “Passed”)
- Source: [Student Launch CDR report](https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view)
- Location: printed p. 236, Appendix A, §A.1.1, Table A.1; **PDF page 248**.
- Source heading: “Fin Normal Force”

Exact paragraph (line wrapping removed):

> The vehicle will experience a maximum angle of attack of α = 6 deg on ascent. Table A.1 outlines the numerical calculations of the expected fin normal force. These calculations will be used later to test and validate as-built fin and fin clamp hardware.

Exact Table A.1, “Fin Normal Force Calculations” (typographic subscripts retained):

| Category | Value |
| --- | --- |
| Density, ρ [slug/ft³] | 0.00238 |
| Angle of Attack, α [deg] | 6.00 |
| Angle of Attack, α [rad] | 0.10 |
| Lift Coefficient, C<sub>L</sub> | 0.66 |
| Maximum Velocity, V [ft/s] | 703 |
| Fin Area, S [ft²] | 0.3159 |
| Fin Normal Force [lbf] | 122.05 |

Evidence limits: analytical expected load, not measured loading or completed hardware validation. Do not recompute or “correct” rounded source inputs. This is a separately headed 2024–25 study, not the protected 2023–24 “Fin FEA at 5° angle of attack” record. Do not relabel that existing record.

## Candidate 2 — Thrust Plate FEA

- Component: Fins (fin-can/motor-retention context)
- Season: 2024–25
- Kind: Analysis
- Proposed result label: Simulation (neutral; not “Passed”)
- Source: [Student Launch CDR report](https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view)
- Location: printed p. 239, Appendix A, §A.1.3, Figure A.2; **PDF page 251**.
- Source heading: “Thrust Plate FEA”

Exact paragraph (line wrapping and line-end hyphenation removed):

> Finite Element Analysis (FEA) static structural analysis in Ansys shows that the highest stress concentration occurs at the lip of the 6061 aluminum thrust plate. This is the point of contact between the thrust plate and the aft end of the booster airframe. The simulated load reflects the expected maximum motor thrust force, which is approximately 781.5 lbf. The simulation demonstrates that the current design is sufficient as it can withstand the applied force.

Evidence limits: the sufficiency statement is the historical report's claim about a simulated load, not measured test evidence or current approved guidance. No stress maximum or safety factor is transcribed from the image legend. Figure A.2 is titled “Thrust Plate Finite Element Analysis Simulation”.

## Other located evidence — not proposed additions in this review

These are distinct source contexts, not values to merge into either candidate:

- **2023–24 CDR**, [printed p. 13 / PDF page 22](https://drive.google.com/file/d/1Pf3SSHQYwSOQAKD84roL87Qpr11EdqC5/view), “Thrust Plate”: “Simulations show that the thrust plate is structurally sound with minimal deformation and a factor of safety of 1.36 as shown in Figure 3.11.” This is simulation evidence, not a measured test.
- **2025–26 IREC report**, [p. 9, Analysis Assembly, Table 4](https://drive.google.com/file/d/1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ/view): “Table 4 Fin Normal Force Calculations (Imperial Units)” lists “Fin Normal Force, F<sub>L</sub> [lbf]” as “127.7”. This has different season, geometry and load inputs from Table A.1 above. The surrounding assembly analysis must not be called an isolated thrust-plate test.
- **2025–26 extended abstract**, [PDF page 2, Structural Analysis and Testing](https://drive.google.com/file/d/19rAYE-YWErBUF5e6zckeBXCqfZYx_7g_/view): “The analysis predicts a maximum stress of 53.9 MPa, giving a factor of safety of 5.1.” The same paragraph describes isolated thrust-plate FEA, not measured stress. The following assembly paragraph reports a different safety factor; these are not interchangeable.

## Search scope and verification

- Read the protected seed, maintenance guide, evidence inventory, catalog helpers and component page before reviewing originals.
- Read-only Drive GET/download/export of the 2023–24 CDR, 2024–25 CDR, Fin Can/Clamps Documentation, 2025–26 extended abstract and 2026–27 Fins Design Review 1; searched the locally supplied 2025–26 IREC report.
- Inspected the two candidate PDF pages visually against text extraction; inspected the extended abstract's analysis page visually. Printed page numbers and PDF positions differ and are recorded separately above.
- Targeted Drive filename/full-text searches were discovery only, not evidence. The broad “normal force” search was paginated and not exhausted; no claim of a complete Drive search is made. Only team documents were downloaded/read. Listed Rocketry season folders and the IREC folder; did not recursively crawl Drive.
- No Drive files were modified. Downloads, extracted text and rendered review pages are excluded from Git under `generated-artifacts/fins-analysis/`.
- No unsupported “static normal force test” record is proposed. The source calls the first candidate “Fin Normal Force”; its calculations are static-load evidence, not proof of a separately named test.

## Approval and integration gate

Owner decision received: **Approve additive records**. No baseline replacement authorized.

Integration preserves the baseline and existing anchors, appends reviewed records to the shared catalog for component/season pages and deterministic search, and renders table/quote evidence with the original Drive link and location. Regression checks cover both search targets, season/kind filters and evidence navigation. Future additions still require owner approval. Do not silently bypass the baseline hash check, replace the 5° record, or generate an engineering summary.
