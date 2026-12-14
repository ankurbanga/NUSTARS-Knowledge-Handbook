"""Recheck downloaded originals; source bytes stay in /tmp, not in the app.

Run handbook-citation-inventory.py and export additive analyses to /tmp first.
This produces review candidates, NOT automatic engineering-content corrections.
"""
import json, re, unicodedata, subprocess
from pathlib import Path
import pymupdf

base = Path('/tmp/handbook-audit')
inv = json.loads(subprocess.check_output(['python', 'scripts/handbook-citation-inventory.py']))
docs, footers = {}, {}
for key, source in inv['sources'].items():
    if source['kind'] == 'PDF':
        doc = pymupdf.open(base / f'{key}.pdf')
        docs[key] = [p.get_text(sort=True) for p in doc]
        footers[key] = {}
        for i,p in enumerate(doc):
            footer = p.get_text(clip=pymupdf.Rect(0,p.rect.height-48,p.rect.width,p.rect.height))
            nums = re.findall(r'(?m)^\s*(\d+)\s*$',footer)
            if len(nums) == 1: footers[key][int(nums[0])] = i+1
    else:
        docs[key] = [(base / f'{key}.txt').read_text()]

def norm(s):
    s=unicodedata.normalize('NFKC',s).lower()
    s=re.sub(r'[-‐‑]\s*\n\s*','',s)
    return re.sub(r'[^a-z0-9]+','',s)

records = inv['citations']
extra = base / 'additive.json'
if extra.exists():
    for entry in json.loads(extra.read_text()):
        t=entry['record']
        records.append({'record':entry['id'],'source':t['source'],'evidence':t['evidence'],'contextEvidence':t.get('contextEvidence')})
results=[]
for record in records:
    ref=record['source']
    key=ref['id']
    evidence=record.get('evidence')
    text=record.get('text')
    pieces=[]
    mode='location-only'
    if evidence:
        if evidence['type']=='table':
            pieces=[v for row in evidence.get('rows',[]) for v in row if len(norm(v))>1]
            mode='table-cell-presence'
        elif evidence.get('text'):
            pieces=[p for p in re.split(r'…|\.{3}',evidence['text']) if norm(p)]
            mode='normalized-text'
    elif text:
        pieces=[p for p in re.split(r'…|\.{3}',text) if norm(p)]
        mode='normalized-text'
    context=record.get('contextEvidence')
    if context and context.get('text'):pieces.append(context['text'])
    matching=[i+1 for i,p in enumerate(docs[key]) if pieces and all(norm(t) in norm(p) for t in pieces)]
    loc=ref.get('location') or ''
    printed=re.search(r'\bpp?\.\s*(\d+)(?:[–-](\d+))?',loc)
    expected=[]
    if printed:
        start,end=int(printed[1]),int(printed[2] or printed[1])
        expected=[footers.get(key,{}).get(n) for n in range(start,end+1)]
        expected=[p for p in expected if p]
    status='matched-at-cited-location' if set(matching)&set(expected) else 'matched-unlocated' if matching and not expected else 'matched-elsewhere' if matching else 'needs-manual-review' if pieces else 'no-quoted-evidence'
    # Multi-page excerpts must also be checked across the cited page range.
    if pieces and not matching and expected:
        joined='\n'.join(docs[key][i-1] for i in expected)
        if all(norm(p) in norm(joined) for p in pieces):status='matched-across-cited-pages'
    results.append({**record,'method':mode,'status':status,'matchedPdfPages':matching,'citedPdfPages':expected})
out={'records':results,'footerMaps':footers}
(base/'comparison.json').write_text(json.dumps(out,indent=2,ensure_ascii=False))
from collections import Counter
print(Counter(r['status'] for r in results))
for r in results:
    if r['status'] not in ['matched-at-cited-location','matched-across-cited-pages']:
        print(r['record'],r['source'],r['status'],r['matchedPdfPages'],str(r.get('evidence') or r.get('text'))[:120])
