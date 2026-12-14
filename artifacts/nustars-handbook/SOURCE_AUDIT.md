# Handbook source and link audit

Checked 2026-11-02 (America/Chicago). This is a historical-source check, not engineering approval.

## Scope and results

- 35 distinct Drive files: all returned original file metadata through the connected account; none was trashed. Ten cited sources were read in full as PDF/text/workbook exports; the other 25 are source-file lists, checked for identity rather than unrepresented engineering content.
- 115 citation occurrences checked: 113 protected seed occurrences plus two approved analysis excerpts. Repeated quotations are counted at every record that uses them; this is not 115 distinct passages.
- All 66 documented value cells are included, with otherSource/alsoIn entries, changes/reasons, tests, questions/gaps and Recovery warning quotations.
- Two approved photo figures visually rechecked in the original IREC PDF; caption, panel captions and figure identities match. No new media hosted.
- All three rocket seasons' supplied geometry checked against source tables. Figure-measured ATLAS boundaries remain approximate, not textual measurements.
- Anonymous HTTP checks: 39/39 returned HTTP 200 (35 Drive destinations plus official branding/font resources). A viewer HTML response does NOT establish anonymous PDF access or source validity. Connected-account access is verified; student/anonymous content access is not established.
- No broken Drive file ID found. Removed misleading PDF page fragments at render time; corrected navigation labels using verified page footers without changing the seed or geometry.
- Protected seed SHA-256: `e118ed80d98b5b8eef41e8c5a065b734622c1442552d0372973e61e21e68bbe2`.

## Evidence limits and discrepancies

- The existing 2024–25 flutter documentation gap is stale: the appendix is readable. Its resolution is separately awaiting review; this audit does not approve replacing the protected seed.
- The 2023–24 flutter value 'Not analyzed' overstates what its quote explicitly establishes. The source says flutter is not a concern at the expected speeds. Owner review is needed before changing this baseline interpretation.
- Some slide quotations combine bullet/table text with punctuation added by the seed (for example RC/TC ranges and Fin Tab/Attachment/Connection). Content is supported by the source, but these are not continuous original sentences. Copy controls copy the protected record exactly, not a newly transcribed sentence; no literal typography identity is claimed.
- Google document text exports do not establish stable printed page positions. Use verified section headings instead. Native slide positions were checked using temporary PDF exports. Unknown locations remain explicit.
- Numeric table checks match recorded cells to originals, not a new calculation or independent validation of the engineering. Spreadsheet listed-values evidence is not a verbatim quote. Predictions, design versions and contradictory sources remain distinct.

## Method and maintenance

Drive was read-only: files.get metadata/media and files.export only. PDFs/workbooks and rendered inspection images stayed in `/tmp/handbook-audit`; no original source bytes are shipped with the handbook. The attached IREC PDF MD5 matches the current Drive original (`c0d375bbb51e5803d6c86105bd95d13c`). Other PDF originals are identified by MD5 in the table below.

Normalized text checks ignore layout, case and punctuation and split recorded ellipses; table checks test cell presence at the cited location, then source rows/context were inspected. Multi-column/inter-page extraction exceptions and non-quote gap statements were reviewed separately below. This does not certify literal glyph equality. New source-content corrections still need owner approval.

Reproduce: obtain authorized read-only source exports temporarily; run `python scripts/handbook-citation-inventory.py`, export approved analysis records as `/tmp/handbook-audit/additive.json`, then `python scripts/audit-handbook-sources.py`. Run `python scripts/check-handbook-links.py` for the separate anonymous HTTP inventory. Metadata snapshots live in ignored `generated-artifacts/`; refresh them through the Drive connection, never with credentials committed to code. Only regenerate this report after reviewing comparison exceptions, using `python scripts/build-handbook-audit-report.py`.

Verified page/section metadata is additive in `src/data/citation-audit.json`; presentation resolves it through `src/lib/citations.ts`. Do not apply a universal page offset: record each checked footer-to-PDF position. If source content or pagination changes, invalidate old mappings and recheck before marking them verified.

## Original file identities and access

Season column is the handbook's recorded context, not inferred from API timestamps. Report headings verify the three competition report seasons. Source-only design files are not promoted to engineering evidence by this identity check. Every file below was readable via account metadata; anonymous checks returned viewer HTML only.

| Drive ID / original destination | Original file name | Recorded season/context | API status / original MD5 |
| --- | --- | --- | --- |
| [1Pf3SSHQYwSOQAKD84roL87Qpr11EdqC5](https://drive.google.com/file/d/1Pf3SSHQYwSOQAKD84roL87Qpr11EdqC5/view) | Northwestern University — 2024 — CDR — Report.pdf | 2023-24 | 200 / 0b600ca5c18090733b35af8a3ecd67e5 |
| [1Is3TGEChjLwQFNEfohbS2fqxJENFjd38](https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view) | Northwestern University - 2025 - CDR Report.pdf | 2024-25 | 200 / 2673258c24158df5f609f194806f706b |
| [1kdyopUerNdVtttw05DXJUviBRy9-AgJMkauz-ziqMoQ](https://docs.google.com/document/d/1kdyopUerNdVtttw05DXJUviBRy9-AgJMkauz-ziqMoQ/edit) | Fin Can/Clamps Documentation | 2024-25 | 200 / native Google file |
| [1d4_e2NysTSUTO5smbkZiV7nw9G2WGe-l0HAIDVlCybI](https://docs.google.com/document/d/1d4_e2NysTSUTO5smbkZiV7nw9G2WGe-l0HAIDVlCybI/edit) | FT1 VDF Observations | 2024-25 | 200 / native Google file |
| [1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ](https://drive.google.com/file/d/1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ/view) | Team84_Northwestern University_Project Technical Report.pdf | 2025-26 | 200 / c0d375bbb51e5803d6c86105bd95d13c |
| [19rAYE-YWErBUF5e6zckeBXCqfZYx_7g_](https://drive.google.com/file/d/19rAYE-YWErBUF5e6zckeBXCqfZYx_7g_/view) | Team84_Northwestern University_Podium Session Extended Abstract.pdf | 2025-26 | 200 / c7bc629c3913f030ecb052e1a2276cbd |
| [1Yy1WirbbLwLgKiYfvGCIzkCwSjV573OU43eOpPpBbIg](https://docs.google.com/spreadsheets/d/1Yy1WirbbLwLgKiYfvGCIzkCwSjV573OU43eOpPpBbIg/edit) | Fin Flutter Calculations | 2025-26 | 200 / native Google file |
| [1byV7NRE8exVIoA_RJ0mVJqWMljddBJC725MCeEbWCE4](https://docs.google.com/presentation/d/1byV7NRE8exVIoA_RJ0mVJqWMljddBJC725MCeEbWCE4/edit) | Fins Design Review 1 | 2026-27 | 200 / native Google file |
| [1stOpls0aixoaLZiAgbIl64m3Z3G3y64VwVCiaaDKogw](https://docs.google.com/presentation/d/1stOpls0aixoaLZiAgbIl64m3Z3G3y64VwVCiaaDKogw/edit) | Recovery Design Review 1 (2026) | 2026-27 | 200 / native Google file |
| [1e2WIavxz0Zz-jAsRHdBkyeTIEOeHDKpk9-xdMiya5_w](https://docs.google.com/document/d/1e2WIavxz0Zz-jAsRHdBkyeTIEOeHDKpk9-xdMiya5_w/edit) | #The Tome of Knowledge# | Several seasons | 200 / native Google file |
| [1WfDVbhdyS0KEq9xbPMlJ2eDKdlfd3Z4xzI1JEZoo_lM](https://drive.google.com/open?id=1WfDVbhdyS0KEq9xbPMlJ2eDKdlfd3Z4xzI1JEZoo_lM) | Airframes - Design Review 1 | 2025-26 | 200 / native Google file |
| [16QYLlw5iigCYuOjEfQsxaYnvnd8_LGDdYPqbFV0-ySs](https://drive.google.com/open?id=16QYLlw5iigCYuOjEfQsxaYnvnd8_LGDdYPqbFV0-ySs) | Airframes - Design Review 2 | 2025-26 | 200 / native Google file |
| [1F54J_Ku_S3GVThPWNJSueIiUxdsapnXrUZ8ILr5Yaig](https://drive.google.com/open?id=1F54J_Ku_S3GVThPWNJSueIiUxdsapnXrUZ8ILr5Yaig) | Airframes Design Review 1 | 2026-27 | 200 / native Google file |
| [144972f42KQ4EHRZFdUs-xnKujtgeUNUZyYL1OkKf6qQ](https://drive.google.com/open?id=144972f42KQ4EHRZFdUs-xnKujtgeUNUZyYL1OkKf6qQ) | Nose Cone Design Review 1 | 2026-27 | 200 / native Google file |
| [1MGhGW2z5w4a2Gw1nbq2VUWh3bkvEdwpih7HZxrE1tLU](https://drive.google.com/open?id=1MGhGW2z5w4a2Gw1nbq2VUWh3bkvEdwpih7HZxrE1tLU) | Boat Tail Design Review 1 Template | 2026-27 | 200 / native Google file |
| [1X1QVP6b5T6T_h6RlYdrXDmK2TAUp3Pnn8iV-Wf5qoH4](https://drive.google.com/open?id=1X1QVP6b5T6T_h6RlYdrXDmK2TAUp3Pnn8iV-Wf5qoH4) | Avionics Stack Documentation | 2024-25 | 200 / native Google file |
| [1k4XvzdNwmGseG1P-8vNkCI6nAUxW6YgqQU_6mOdLfWc](https://drive.google.com/open?id=1k4XvzdNwmGseG1P-8vNkCI6nAUxW6YgqQU_6mOdLfWc) | Avionics Design Review 1 | 2025-26 | 200 / native Google file |
| [1ZxHxvD_6j3WDHpjDtWzU5j4uUkeVR7nJQpSw7wy05cU](https://drive.google.com/open?id=1ZxHxvD_6j3WDHpjDtWzU5j4uUkeVR7nJQpSw7wy05cU) | Avionics - Design Review 2 | 2025-26 | 200 / native Google file |
| [1GCVOs2L_gvXLdxPdJpfK9rAoOPkWYdw2EkUT5AG1FbI](https://drive.google.com/open?id=1GCVOs2L_gvXLdxPdJpfK9rAoOPkWYdw2EkUT5AG1FbI) | Avionics Design Review 1 | 2026-27 | 200 / native Google file |
| [19bVkjbMQQgraukOy1AQ8U2ax_JcfFlOCfioH53ywJXI](https://drive.google.com/open?id=19bVkjbMQQgraukOy1AQ8U2ax_JcfFlOCfioH53ywJXI) | Ballast System Documentation | 2024-25 | 200 / native Google file |
| [1nR6R8nCUVdxAzQoKNrMIbjHIZuyqaNKUDI7EKDVnzmE](https://drive.google.com/open?id=1nR6R8nCUVdxAzQoKNrMIbjHIZuyqaNKUDI7EKDVnzmE) | Ballast Design Review 1 | 2025-26 | 200 / native Google file |
| [1L_czoCP_0_Mzj7pHRxt6Ut6dcu9RePL0u7awhZ7-_U4](https://drive.google.com/open?id=1L_czoCP_0_Mzj7pHRxt6Ut6dcu9RePL0u7awhZ7-_U4) | Ballast Design Review 2 | 2025-26 | 200 / native Google file |
| [1lJXXdGD7u5o0zpKcizhzWixPVeVLxKE8V3A--oWj7_0](https://drive.google.com/open?id=1lJXXdGD7u5o0zpKcizhzWixPVeVLxKE8V3A--oWj7_0) | Onboard Video Documentation | 2024-25 | 200 / native Google file |
| [1zTDSXTqdA3RAO09rjGcxw-ldYp6KAHVaruELDeAUEDE](https://drive.google.com/open?id=1zTDSXTqdA3RAO09rjGcxw-ldYp6KAHVaruELDeAUEDE) | Onboard Video Design Review 1 | 2025-26 | 200 / native Google file |
| [1T98ws1g57M2lnFuPtvKdMP8ZO9v5Gl1v-n7Q7IwHen0](https://drive.google.com/open?id=1T98ws1g57M2lnFuPtvKdMP8ZO9v5Gl1v-n7Q7IwHen0) | Onboard Video Design Review 2 | 2025-26 | 200 / native Google file |
| [1zQNc1xocz1I1miziNNqj0V2zSPimR-mspRBDTOBKHh4](https://drive.google.com/open?id=1zQNc1xocz1I1miziNNqj0V2zSPimR-mspRBDTOBKHh4) | ADS Integration Documentation | 2024-25 | 200 / native Google file |
| [1gomjFsw29lbqaKYBUcCzoU4Csulq4kx9KqjJSrrch98](https://drive.google.com/open?id=1gomjFsw29lbqaKYBUcCzoU4Csulq4kx9KqjJSrrch98) | ADS CFD Documentation | 2024-25 | 200 / native Google file |
| [1ps1ycNi27b4S9Fp80NTE0EM7PJJbD7OeHcfslzX8TJs](https://drive.google.com/open?id=1ps1ycNi27b4S9Fp80NTE0EM7PJJbD7OeHcfslzX8TJs) | Payload Mounting System | 2024-25 | 200 / native Google file |
| [1rS-LE8dKwboVVxu4Q_YndWrKAN-SGSWSATM2p4phl48](https://drive.google.com/open?id=1rS-LE8dKwboVVxu4Q_YndWrKAN-SGSWSATM2p4phl48) | Payload Reefing Technical Report Figure Set | 2025-26 | 200 / native Google file |
| [1Uoae9gykX51XwWHElLw9vhPe5XzP5dqmra5CNVrHpsg](https://drive.google.com/open?id=1Uoae9gykX51XwWHElLw9vhPe5XzP5dqmra5CNVrHpsg) | Payload Radio Project Documentation  | 2024-25 | 200 / native Google file |
| [1E2OBvoMnnaj3--s_u6vrsRzlwnYGs3aLcna5lTTaIzo](https://drive.google.com/open?id=1E2OBvoMnnaj3--s_u6vrsRzlwnYGs3aLcna5lTTaIzo) | Payload Data Collection and PCB Documentation | Several seasons | 200 / native Google file |
| [1TVgX-El0wnMYY8OrzaeVP01mDnjyyEWELPRGGfRgoi0](https://drive.google.com/open?id=1TVgX-El0wnMYY8OrzaeVP01mDnjyyEWELPRGGfRgoi0) | PDR Power Board | 2026-27 | 200 / native Google file |
| [1cSFesaWLUh2ihNgC_oK86E4AVPFTvYdHnFgA8SKqk8w](https://drive.google.com/open?id=1cSFesaWLUh2ihNgC_oK86E4AVPFTvYdHnFgA8SKqk8w) | PDR RF Board | Several seasons | 200 / native Google file |
| [1WTLExw765NB9_vuS-L5neeUxJGDox_n8_uoMCvCjQ_k](https://drive.google.com/open?id=1WTLExw765NB9_vuS-L5neeUxJGDox_n8_uoMCvCjQ_k) | PDR Safety: Risk Assessment and FMEA | 2023-24 | 200 / native Google file |
| [1YiznOpzFXUodDp4R-JSvXqgMR-kc_eKh1GBsIsmCsxs](https://drive.google.com/open?id=1YiznOpzFXUodDp4R-JSvXqgMR-kc_eKh1GBsIsmCsxs) | Hazards | 2025-26 | 200 / native Google file |

## Citation-by-citation coverage

Record paths refer to the unchanged seed component array (2 = Fins, 4 = Recovery) or the additive analysis ID. Each reference resolves to its Drive ID/URL above through the source-key map below. A matched/unlocated text result is evidence found in a source that originally omitted its page—not a failure to find the passage. Multiple PDF positions in text matches indicate repeated text.

Source keys: `sl24cdr` = `1Pf3SSHQYwSOQAKD84roL87Qpr11EdqC5`; `sl25cdr` = `1Is3TGEChjLwQFNEfohbS2fqxJENFjd38`; `fincan` = `1kdyopUerNdVtttw05DXJUviBRy9-AgJMkauz-ziqMoQ`; `ft1_2425` = `1d4_e2NysTSUTO5smbkZiV7nw9G2WGe-l0HAIDVlCybI`; `irec26` = `1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ`; `abstract` = `19rAYE-YWErBUF5e6zckeBXCqfZYx_7g_`; `flutter` = `1Yy1WirbbLwLgKiYfvGCIzkCwSjV573OU43eOpPpBbIg`; `finsdr1` = `1byV7NRE8exVIoA_RJ0mVJqWMljddBJC725MCeEbWCE4`; `recdr1` = `1stOpls0aixoaLZiAgbIl64m3Z3G3y64VwVCiaaDKogw`; `tome` = `1e2WIavxz0Zz-jAsRHdBkyeTIEOeHDKpk9-xdMiya5_w`

| Record | Source key | Original location | PDF match/cited positions | Check and findings |
| --- | --- | --- | --- | --- |
| `components.2.rows.0.cells.2023-24` | sl24cdr | p. 9, §3.2 | 18 | matched-at-cited-location; normalized-text |
| `components.2.rows.0.cells.2024-25` | sl25cdr | p. 15, §3.1.3.4 | 27 | matched-at-cited-location; normalized-text |
| `components.2.rows.0.cells.2025-26` | irec26 | p. 30, Appendix A | 7, 30 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.1.cells.2023-24` | sl24cdr | p. 9, §3.2 | 18 | matched-at-cited-location; normalized-text |
| `components.2.rows.1.cells.2024-25` | sl25cdr | p. 15, §3.1.3.4 | 27 | matched-at-cited-location; normalized-text |
| `components.2.rows.1.cells.2025-26` | irec26 | p. 8, Fin Geometry | 8 | matched-at-cited-location; normalized-text |
| `components.2.rows.2.cells.2023-24` | sl24cdr | p. 9, §3.2 | 18 | matched-at-cited-location; normalized-text |
| `components.2.rows.2.cells.2024-25` | sl25cdr | p. 15, §3.1.3.4 | 27 | matched-at-cited-location; normalized-text |
| `components.2.rows.2.cells.2025-26` | irec26 | p. 8, Table 3 | 7, 8, 9, 14, 30 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.2.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.3.cells.2023-24` | sl24cdr | p. 22, Table 3.7 | 31 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.3.cells.2024-25` | sl25cdr | p. 37, Table 3.3 | 49 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.3.cells.2025-26` | irec26 | p. 8, Table 3 | 8, 30 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.3.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.4.cells.2023-24` | sl24cdr | p. 9, §3.2 | 18 | matched-at-cited-location; normalized-text |
| `components.2.rows.4.cells.2024-25` | sl25cdr | p. 15, §3.1.3.4 | 27 | matched-at-cited-location; normalized-text |
| `components.2.rows.4.cells.2025-26` | irec26 | p. 8, Table 3 | 7, 8, 30 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.4.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.5.cells.2023-24` | sl24cdr | p. 22, Table 3.7 | 31 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.5.cells.2024-25` | sl25cdr | p. 37, Table 3.3 | 49 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.5.cells.2025-26` | irec26 | p. 8, Table 3 | 8 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.5.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.6.cells.2024-25` | sl25cdr | p. 37, Table 3.3 | 49 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.6.cells.2025-26` | irec26 | p. 8, Table 3 | 8, 30 | matched-at-cited-location; table-cell-presence |
| `components.2.rows.6.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.7.cells.2023-24` | sl24cdr | p. 9, §3.2 | 18 | matched-at-cited-location; normalized-text |
| `components.2.rows.7.cells.2024-25` | sl25cdr | p. 15, §3.1.3.4 | 27 | matched-at-cited-location; normalized-text |
| `components.2.rows.7.cells.2025-26` | irec26 | p. 8, Fin Geometry | 8 | matched-at-cited-location; normalized-text |
| `components.2.rows.7.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.8.cells.2023-24` | sl24cdr | p. 2, §2.1 and pp. 10–11 | 11 | Manually confirmed: Table 2.1 on printed p. 2 / PDF 11 and retention text across printed pp. 10–11 / PDF 19–20; table extraction interleaves columns. |
| `components.2.rows.8.cells.2024-25` | sl25cdr | p. 17, §3.1 | 29 | matched-at-cited-location; normalized-text |
| `components.2.rows.8.cells.2025-26` | abstract | Extended abstract | 1 | matched-unlocated; normalized-text |
| `components.2.rows.9.cells.2025-26` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.9.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.rows.10.cells.2023-24` | sl24cdr | pp. 16–17, §3.2 | 25, 26 | Quote confirmed across printed pp. 16–17 / PDF 25–26. Recorded value 'Not analyzed' is an interpretation: source says flutter is not a concern, not explicitly that no analysis was performed. Preserved for owner review. |
| `components.2.rows.10.cells.2025-26` | abstract | Extended abstract | 2 | matched-unlocated; normalized-text |
| `components.2.rows.10.cells.2025-26.alsoIn` | flutter | Calculator2 tab | Not recorded | Values confirmed from Calculator2 (lower T method), C27:D28; 1752.607469 fps and 0.8784645973 displayed rounded. Not a verbatim sentence. |
| `components.2.rows.10.cells.2026-27` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.changes.0.items.0.reason` | sl24cdr | p. 2, §2.1 | 11 | matched-at-cited-location; normalized-text |
| `components.2.changes.0.items.1.reason` | sl24cdr | p. 2, §2.1 | 11 | Exact justification confirmed visually in Table 2.1, printed p. 2 / PDF 11; extraction interleaves table columns. |
| `components.2.changes.1.items.0.reason` | sl25cdr | p. 15 | 27 | matched-at-cited-location; normalized-text |
| `components.2.changes.1.items.2.reason` | sl25cdr | p. 15 | 27 | matched-at-cited-location; normalized-text |
| `components.2.changes.1.items.3.reason` | fincan | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.changes.2.items.0.reason` | irec26 | p. 8 | 8 | matched-at-cited-location; normalized-text |
| `components.2.changes.2.items.1.reason` | abstract | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.changes.2.items.2.reason` | irec26 | p. 8 | 8 | matched-at-cited-location; normalized-text |
| `components.2.changes.2.items.3.reason` | irec26 | p. 8 | 8 | matched-at-cited-location; normalized-text |
| `components.2.changes.3.items.0` | finsdr1 | Not recorded | Not recorded | Source-only goal associated with design slide 17; no reason or exact evidence recorded in this change item. Do not invent one. |
| `components.2.tests.0` | sl24cdr | p. 10 | 19 | matched-at-cited-location; normalized-text |
| `components.2.tests.1` | fincan | Written the following season | 1 | matched-unlocated; normalized-text |
| `components.2.tests.2` | ft1_2425 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.tests.3` | flutter | Calculator2 tab | Not recorded | Both sets of listed values confirmed in Calculator2 (lower T method), C27:D28 and G27:H28. Default CSV exports a different tab and must not be substituted. |
| `components.2.tests.4` | abstract | Not recorded | 2 | matched-unlocated; normalized-text |
| `components.2.tests.5` | abstract | Not recorded | 2 | matched-unlocated; normalized-text |
| `components.2.tests.6` | abstract | Not recorded | 2 | matched-unlocated; normalized-text |
| `components.2.openItems.0` | finsdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.2.openItems.1` | abstract | Not recorded | 2 | matched-unlocated; normalized-text |
| `components.2.openItems.2` | abstract | Not recorded | 2 | matched-unlocated; normalized-text |
| `components.2.openItems.4` | fincan | Not recorded | Not recorded | Documentation-gap statement, not a quote: Decision Log heading has no entry before the next section in the current exported document. |
| `components.2.openItems.5` | sl25cdr | Not recorded | Not recorded | STALE documentation-gap statement: current PDF has readable Table A.3 on printed p. 239 / PDF 251, in section A.1.4. Protected seed unchanged; existing flutter-gap review must approve any content correction. |
| `components.4.rows.0.cells.2023-24` | sl24cdr | p. 29, §3.4 | 38 | matched-at-cited-location; normalized-text |
| `components.4.rows.0.cells.2024-25` | sl25cdr | p. 41, §3.3 | 53 | matched-at-cited-location; normalized-text |
| `components.4.rows.0.cells.2025-26` | irec26 | p. 16 | 16 | matched-at-cited-location; normalized-text |
| `components.4.rows.0.cells.2026-27` | recdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.rows.1.cells.2023-24` | sl24cdr | p. 35, §3.5.4 | 44 | matched-at-cited-location; normalized-text |
| `components.4.rows.1.cells.2024-25` | sl25cdr | p. 41, §3.3 | 53 | matched-at-cited-location; normalized-text |
| `components.4.rows.1.cells.2025-26` | irec26 | p. 16 | 16 | matched-at-cited-location; normalized-text |
| `components.4.rows.1.cells.2025-26.otherSource` | irec26 | pp. 35–36, flight test setups | 35 | matched-at-cited-location; normalized-text |
| `components.4.rows.2.cells.2023-24` | sl24cdr | p. 28, §3.4 | 37 | matched-at-cited-location; normalized-text |
| `components.4.rows.2.cells.2024-25` | sl25cdr | p. 42, §3.3.1.3 | 54 | matched-at-cited-location; normalized-text |
| `components.4.rows.2.cells.2025-26` | irec26 | p. 17 | 17 | matched-at-cited-location; normalized-text |
| `components.4.rows.3.cells.2023-24` | sl24cdr | p. 28, §3.4 | 37 | matched-at-cited-location; normalized-text |
| `components.4.rows.3.cells.2024-25` | sl25cdr | p. 42, §3.3.1.3 | 54 | matched-at-cited-location; normalized-text |
| `components.4.rows.3.cells.2025-26` | irec26 | p. 17 | 17 | matched-at-cited-location; normalized-text |
| `components.4.rows.4.cells.2023-24` | sl24cdr | p. 30, Table 3.13 | 7, 10, 13, 15, 26, 36, 37, 38, 39, 44, 79, 80, 82, 109, 110, 112, 149, 161, 165, 166, 175, 177, 181 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.4.cells.2024-25` | sl25cdr | p. 42, §3.3.1.6 | 54 | matched-at-cited-location; normalized-text |
| `components.4.rows.4.cells.2025-26` | irec26 | p. 32, Appendix A | 32 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.5.cells.2023-24` | sl24cdr | p. 30, Table 3.13 | 7, 10, 12, 13, 15, 16, 27, 31, 32, 36, 37, 38, 39, 44, 46, 48, 50, 51, 52, 60, 69, 72, 73, 80, 81, 83, 87, 98, 102, 109, 110, 111, 112, 117, 132, 135, 138, 139, 147, 149, 150, 152, 153, 155, 156, 157, 161, 165, 166, 170, 173, 175, 177, 178, 179, 181, 186 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.5.cells.2024-25` | sl25cdr | p. 42, §3.3.1.6 | 54 | matched-at-cited-location; normalized-text |
| `components.4.rows.5.cells.2024-25.otherSource` | ft1_2425 | Not recorded | Not recorded | Listed values confirmed in event timeline: main primary 5.0g at T+0:58.80; backup 6.5g at T+0:59.10. Not a verbatim sentence. |
| `components.4.rows.5.cells.2025-26` | irec26 | p. 32, Appendix A | 32 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.6.cells.2023-24` | sl24cdr | p. 28, §3.4 | 37 | matched-at-cited-location; normalized-text |
| `components.4.rows.6.cells.2024-25` | sl25cdr | p. 42, §3.3.1.4 | 54 | matched-at-cited-location; normalized-text |
| `components.4.rows.6.cells.2025-26` | irec26 | p. 32, Appendix A | 32 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.7.cells.2023-24` | sl24cdr | p. 30, §3.4.4 | 39 | matched-at-cited-location; normalized-text |
| `components.4.rows.7.cells.2024-25` | sl25cdr | p. 43, §3.3.1.7 | 55 | matched-at-cited-location; normalized-text |
| `components.4.rows.7.cells.2025-26` | irec26 | p. 16 | 16 | matched-at-cited-location; normalized-text |
| `components.4.rows.8.cells.2023-24` | sl24cdr | p. 36, Table 3.19 | 45 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.8.cells.2025-26` | irec26 | p. 32, Appendix A | 32 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.9.cells.2023-24` | sl24cdr | p. 36, Table 3.19 | 45 | matched-at-cited-location; table-cell-presence |
| `components.4.rows.9.cells.2025-26` | irec26 | p. 32, Appendix A | 32 | matched-at-cited-location; table-cell-presence |
| `components.4.changes.0.items.0.reason` | sl24cdr | p. 30 | 39 | matched-at-cited-location; normalized-text |
| `components.4.changes.1.items.0.reason` | sl25cdr | p. 42 | 54 | matched-at-cited-location; normalized-text |
| `components.4.changes.1.items.3.reason` | sl25cdr | p. 42 | 54 | matched-at-cited-location; normalized-text |
| `components.4.changes.2.items.0.reason` | irec26 | p. 17 | 17 | matched-at-cited-location; normalized-text |
| `components.4.changes.2.items.1.reason` | irec26 | p. 17 | 17 | matched-at-cited-location; normalized-text |
| `components.4.changes.2.items.2.reason` | irec26 | p. 34 | 34 | matched-at-cited-location; normalized-text |
| `components.4.changes.3.items.0.reason` | recdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.changes.3.items.0.related` | irec26 | p. 29, lessons learned | 29 | matched-at-cited-location; normalized-text |
| `components.4.tests.0` | tome | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.tests.1` | tome | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.tests.2` | sl25cdr | p. 35 | 47 | matched-at-cited-location; normalized-text |
| `components.4.tests.3` | ft1_2425 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.tests.4` | irec26 | p. 34 | 34 | matched-at-cited-location; normalized-text |
| `components.4.tests.5` | irec26 | p. 35 | 35 | matched-at-cited-location; normalized-text |
| `components.4.tests.6` | irec26 | p. 29 | 29 | matched-at-cited-location; normalized-text |
| `components.4.openItems.0` | recdr1 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.openItems.1` | irec26 | Not recorded | 29 | matched-unlocated; normalized-text |
| `components.4.openItems.2` | irec26 | Not recorded | Not recorded | Contradiction confirmed, not a quote: design/deployment text and Table 12 state 1,000 ft; printed/PDF pp. 35–36 flight setups state 600 ft. Both contexts retained. |
| `components.4.callouts.0.items.0` | tome | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.callouts.0.items.1` | ft1_2425 | Not recorded | 1 | matched-unlocated; normalized-text |
| `components.4.callouts.0.items.2` | irec26 | p. 34 | 34 | matched-at-cited-location; normalized-text |
| `components.4.callouts.0.context` | sl24cdr | p. 30 | 39 | matched-at-cited-location; normalized-text |
| `sl25-fin-normal-force` | sl25cdr | p. 236, §A.1.1, Table A.1 (PDF page 248) | 248 | matched-at-cited-location; table-cell-presence |
| `sl25-thrust-plate-fea` | sl25cdr | p. 239, §A.1.3, Figure A.2 (PDF page 251) | 251 | matched-at-cited-location; normalized-text |

## Photo and rocket inspection

| Record | Source | Verified location | Finding |
| --- | --- | --- | --- |
| fins-manufactured-assembly | irec26 | Printed p. 11 / PDF 11, Fig. 5 | Photograph and exact caption 'Manufactured Fin Assembly' match. |
| fins-deflection-testing | irec26 | Printed p. 47 / PDF 47, Fig. 36 | Both photos, exact overall caption and panels (a)/(b), including 151.5 lbf, match. Figure 35 on the same page is FEA, not the photo. |
| rocket.2023-24 | sl24cdr | Printed p. 22 / PDF 31, Table 3.7; nose shape p. 2 / PDF 11, Table 2.1 | Overall 119; section lengths 6/32/3/78; forward/aft diameters 6.17/5.15; fin root/tip/span/sweep/offset 12/6/4.7/3/0.5 match. Elliptical nose also stated in Table 2.1. |
| rocket.2024-25 | sl25cdr | Printed p. 37 / PDF 49, Table 3.3 | Overall 104.75; diameter 5.15; sections 27/2/26/2/20/3/24.75; fins 10/4/5.25/8 match. Retain PDR-version note and illustrative nose-shape/unstated fin-position warnings. |
| rocket.2025-26 | irec26 | Printed/PDF pp. 7, 8, 11 | Length108/diameter5 Table2; fins10/2/5.25/10 Table3; nose21.15 Table5 and Von Kármán text match. Contents sentence on p.7 is verbatim. Figure3 visually checked; forward≈22, avionics≈12 and booster≈53 are normalized figure measurements, not source-stated lengths; no claim of manufacturing precision. |

## Other assets and routes

- Official site and the Google Fonts stylesheet returned HTTP 200 anonymously; preconnect hints are origins, not engineering sources. Font binary URLs are supplied by that stylesheet.
- Local wordmark and favicon exist and serve unchanged as WEBP files (HTTP 200). Their official-site originals also return HTTP 200; current responses are PNG-encoded so hashes differ, but both were visually compared and show the same artwork. Original URLs and reuse purpose are recorded in `public/brand/README.md`; these are branding assets, not rocket/test photos.
- Internal component/season/rocket/search links are frontend routes, not evidence sources. Existing regression checks cover those arrivals; source links retain the original Drive document destinations.

## Unresolved

No connected-account source was inaccessible. Anonymous/team-reader content permissions remain unverified despite HTTP 200 viewer responses. No publishing, sharing-permission changes, current-design approval, or new source-content approval was performed.
