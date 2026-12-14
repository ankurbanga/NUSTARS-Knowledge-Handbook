"""Build the maintainer audit from checked originals and explicitly reviewed exceptions.

Inputs are temporary downloads/comparisons and generated HTTP/metadata checks.
Output is a small text report, never a hosted document copy.
"""
import collections, hashlib, json, re
from pathlib import Path

root = Path("artifacts/nustars-handbook")
data = json.loads(Path("/tmp/handbook-audit/comparison.json").read_text())
meta = json.loads(Path("generated-artifacts/citation-metadata.json").read_text())
http = json.loads(Path("generated-artifacts/citation-public-access.json").read_text())
seed = json.loads((root/"src/data/seed.json").read_text())
records = data["records"]
notes = {
 "components.2.rows.8.cells.2023-24": "Manually confirmed: Table 2.1 on printed p. 2 / PDF 11 and retention text across printed pp. 10–11 / PDF 19–20; table extraction interleaves columns.",
 "components.2.rows.10.cells.2023-24": "Quote confirmed across printed pp. 16–17 / PDF 25–26. Recorded value 'Not analyzed' is an interpretation: source says flutter is not a concern, not explicitly that no analysis was performed. Preserved for owner review.",
 "components.2.rows.10.cells.2025-26.alsoIn": "Values confirmed from Calculator2 (lower T method), C27:D28; 1752.607469 fps and 0.8784645973 displayed rounded. Not a verbatim sentence.",
 "components.2.changes.0.items.1.reason": "Exact justification confirmed visually in Table 2.1, printed p. 2 / PDF 11; extraction interleaves table columns.",
 "components.2.tests.3": "Both sets of listed values confirmed in Calculator2 (lower T method), C27:D28 and G27:H28. Default CSV exports a different tab and must not be substituted.",
 "components.2.openItems.4": "Documentation-gap statement, not a quote: Decision Log heading has no entry before the next section in the current exported document.",
 "components.2.openItems.5": "STALE documentation-gap statement: current PDF has readable Table A.3 on printed p. 239 / PDF 251, in section A.1.4. Protected seed unchanged; existing flutter-gap review must approve any content correction.",
 "components.4.rows.5.cells.2024-25.otherSource": "Listed values confirmed in event timeline: main primary 5.0g at T+0:58.80; backup 6.5g at T+0:59.10. Not a verbatim sentence.",
 "components.4.openItems.2": "Contradiction confirmed, not a quote: design/deployment text and Table 12 state 1,000 ft; printed/PDF pp. 35–36 flight setups state 600 ft. Both contexts retained.",
 "components.2.changes.3.items.0": "Source-only goal associated with design slide 17; no reason or exact evidence recorded in this change item. Do not invent one.",
}
def esc(value):
    return str(value or "Not recorded").replace("|","\\|").replace("\n"," ")

lines = [
 "# Handbook source and link audit",
 "",
 "Checked 2026-11-02 (America/Chicago). This is a historical-source check, not engineering approval.",
 "",
 "## Scope and results",
 "",
 f"- {len(meta)} distinct Drive files: all returned original file metadata through the connected account; none was trashed. Ten cited sources were read in full as PDF/text/workbook exports; the other 25 are source-file lists, checked for identity rather than unrepresented engineering content.",
 f"- {len(records)} citation occurrences checked: 113 protected seed occurrences plus two approved analysis excerpts. Repeated quotations are counted at every record that uses them; this is not 115 distinct passages.",
 "- All 66 documented value cells are included, with otherSource/alsoIn entries, changes/reasons, tests, questions/gaps and Recovery warning quotations.",
 "- Two approved photo figures visually rechecked in the original IREC PDF; caption, panel captions and figure identities match. No new media hosted.",
 "- All three rocket seasons' supplied geometry checked against source tables. Figure-measured ATLAS boundaries remain approximate, not textual measurements.",
 f"- Anonymous HTTP checks: {sum(r['status']==200 for r in http)}/{len(http)} returned HTTP 200 (35 Drive destinations plus official branding/font resources). A viewer HTML response does NOT establish anonymous PDF access or source validity. Connected-account access is verified; student/anonymous content access is not established.",
 "- No broken Drive file ID found. Removed misleading PDF page fragments at render time; corrected navigation labels using verified page footers without changing the seed or geometry.",
 "- Protected seed SHA-256: `"+hashlib.sha256((root/"src/data/seed.json").read_bytes()).hexdigest()+"`.",
 "",
 "## Evidence limits and discrepancies",
 "",
 "- The existing 2024–25 flutter documentation gap is stale: the appendix is readable. Its resolution is separately awaiting review; this audit does not approve replacing the protected seed.",
 "- The 2023–24 flutter value 'Not analyzed' overstates what its quote explicitly establishes. The source says flutter is not a concern at the expected speeds. Owner review is needed before changing this baseline interpretation.",
 "- Some slide quotations combine bullet/table text with punctuation added by the seed (for example RC/TC ranges and Fin Tab/Attachment/Connection). Content is supported by the source, but these are not continuous original sentences. Copy controls copy the protected record exactly, not a newly transcribed sentence; no literal typography identity is claimed.",
 "- Google document text exports do not establish stable printed page positions. Use verified section headings instead. Native slide positions were checked using temporary PDF exports. Unknown locations remain explicit.",
 "- Numeric table checks match recorded cells to originals, not a new calculation or independent validation of the engineering. Spreadsheet listed-values evidence is not a verbatim quote. Predictions, design versions and contradictory sources remain distinct.",
 "",
 "## Method and maintenance",
 "",
 "Drive was read-only: files.get metadata/media and files.export only. PDFs/workbooks and rendered inspection images stayed in `/tmp/handbook-audit`; no original source bytes are shipped with the handbook. The attached IREC PDF MD5 matches the current Drive original (`c0d375bbb51e5803d6c86105bd95d13c`). Other PDF originals are identified by MD5 in the table below.",
 "",
 "Normalized text checks ignore layout, case and punctuation and split recorded ellipses; table checks test cell presence at the cited location, then source rows/context were inspected. Multi-column/inter-page extraction exceptions and non-quote gap statements were reviewed separately below. This does not certify literal glyph equality. New source-content corrections still need owner approval.",
 "",
 "Reproduce: obtain authorized read-only source exports temporarily; run `python scripts/handbook-citation-inventory.py`, export approved analysis records as `/tmp/handbook-audit/additive.json`, then `python scripts/audit-handbook-sources.py`. Run `python scripts/check-handbook-links.py` for the separate anonymous HTTP inventory. Metadata snapshots live in ignored `generated-artifacts/`; refresh them through the Drive connection, never with credentials committed to code. Only regenerate this report after reviewing comparison exceptions, using `python scripts/build-handbook-audit-report.py`.",
 "",
 "Verified page/section metadata is additive in `src/data/citation-audit.json`; presentation resolves it through `src/lib/citations.ts`. Do not apply a universal page offset: record each checked footer-to-PDF position. If source content or pagination changes, invalidate old mappings and recheck before marking them verified.",
 "",
 "## Original file identities and access",
 "",
 "Season column is the handbook's recorded context, not inferred from API timestamps. Report headings verify the three competition report seasons. Source-only design files are not promoted to engineering evidence by this identity check. Every file below was readable via account metadata; anonymous checks returned viewer HTML only.",
 "",
 "| Drive ID / original destination | Original file name | Recorded season/context | API status / original MD5 |",
 "| --- | --- | --- | --- |",
]
for m in meta:
    source = next((s for s in seed["sources"].values() if m["id"] in s["url"]),None)
    docs = [d for c in seed["components"] for d in c.get("driveDocs",[]) if d["driveId"]==m["id"]]
    season = source.get("season") if source else ", ".join(sorted({d["season"] or "Several seasons" for d in docs}))
    url = next((r["url"] for r in http if r.get("driveId")==m["id"]),m.get("webViewLink"))
    lines.append(f"| [{m['id']}]({url}) | {esc(m.get('name'))} | {esc(season or 'Several seasons')} | {m['status']} / {m.get('md5Checksum','native Google file')} |")
lines += [
 "",
 "## Citation-by-citation coverage",
 "",
 "Record paths refer to the unchanged seed component array (2 = Fins, 4 = Recovery) or the additive analysis ID. Each reference resolves to its Drive ID/URL above through the source-key map below. A matched/unlocated text result is evidence found in a source that originally omitted its page—not a failure to find the passage. Multiple PDF positions in text matches indicate repeated text.",
 "",
 "Source keys: "+ "; ".join(f"`{k}` = `{re.search(r'/d/([^/]+)',s['url'])[1]}`" for k,s in seed["sources"].items()),
 "",
 "| Record | Source key | Original location | PDF match/cited positions | Check and findings |",
 "| --- | --- | --- | --- | --- |",
]
for r in records:
    pages=r["matchedPdfPages"] or r["citedPdfPages"]
    finding=notes.get(r["record"],r["status"]+"; "+r["method"])
    lines.append(f"| `{r['record']}` | {r['source']['id']} | {esc(r['source'].get('location'))} | {esc(', '.join(map(str,pages)))} | {esc(finding)} |")
lines += [
 "",
 "## Photo and rocket inspection",
 "",
 "| Record | Source | Verified location | Finding |",
 "| --- | --- | --- | --- |",
 "| fins-manufactured-assembly | irec26 | Printed p. 11 / PDF 11, Fig. 5 | Photograph and exact caption 'Manufactured Fin Assembly' match. |",
 "| fins-deflection-testing | irec26 | Printed p. 47 / PDF 47, Fig. 36 | Both photos, exact overall caption and panels (a)/(b), including 151.5 lbf, match. Figure 35 on the same page is FEA, not the photo. |",
 "| rocket.2023-24 | sl24cdr | Printed p. 22 / PDF 31, Table 3.7; nose shape p. 2 / PDF 11, Table 2.1 | Overall 119; section lengths 6/32/3/78; forward/aft diameters 6.17/5.15; fin root/tip/span/sweep/offset 12/6/4.7/3/0.5 match. Elliptical nose also stated in Table 2.1. |",
 "| rocket.2024-25 | sl25cdr | Printed p. 37 / PDF 49, Table 3.3 | Overall 104.75; diameter 5.15; sections 27/2/26/2/20/3/24.75; fins 10/4/5.25/8 match. Retain PDR-version note and illustrative nose-shape/unstated fin-position warnings. |",
 "| rocket.2025-26 | irec26 | Printed/PDF pp. 7, 8, 11 | Length108/diameter5 Table2; fins10/2/5.25/10 Table3; nose21.15 Table5 and Von Kármán text match. Contents sentence on p.7 is verbatim. Figure3 visually checked; forward≈22, avionics≈12 and booster≈53 are normalized figure measurements, not source-stated lengths; no claim of manufacturing precision. |",
 "",
 "## Other assets and routes",
 "",
 "- Official site and the Google Fonts stylesheet returned HTTP 200 anonymously; preconnect hints are origins, not engineering sources. Font binary URLs are supplied by that stylesheet.",
 "- Local wordmark and favicon exist and serve unchanged as WEBP files (HTTP 200). Their official-site originals also return HTTP 200; current responses are PNG-encoded so hashes differ, but both were visually compared and show the same artwork. Original URLs and reuse purpose are recorded in `public/brand/README.md`; these are branding assets, not rocket/test photos.",
 "- Internal component/season/rocket/search links are frontend routes, not evidence sources. Existing regression checks cover those arrivals; source links retain the original Drive document destinations.",
 "",
 "## Unresolved",
 "",
 "No connected-account source was inaccessible. Anonymous/team-reader content permissions remain unverified despite HTTP 200 viewer responses. No publishing, sharing-permission changes, current-design approval, or new source-content approval was performed.",
]
(root/"SOURCE_AUDIT.md").write_text("\n".join(lines)+"\n")
print(f"Wrote {root/'SOURCE_AUDIT.md'}: {len(meta)} files, {len(records)} citation occurrences.")
