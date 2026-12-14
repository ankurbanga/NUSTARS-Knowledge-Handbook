"""Anonymous HTTP checks, deliberately separate from source-content verification."""
import concurrent.futures, json, re, subprocess, urllib.request
from pathlib import Path

inv = json.loads(subprocess.check_output(['python','scripts/handbook-citation-inventory.py']))
links = inv['links'] + [
    {'url':'https://nustars.org/','uses':['App header and footer']},
    {'url':'https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap','uses':['index.css']},
]
for url in re.findall(r'https://images\.squarespace-cdn\.com/\S+', Path('artifacts/nustars-handbook/public/brand/README.md').read_text()):
    links.append({'url':url,'uses':['Local brand asset provenance']})
def check(link):
    try:
        req=urllib.request.Request(link['url'],headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req,timeout=25) as r:
            body=r.read(2_000_000).decode('utf-8','replace')
            restricted = 'accounts.google.com' in r.url or bool(re.search(r'You need access|Request access|You need permission',body,re.I))
            return {**link,'status':r.status,'access':'sign-in-or-permission-required' if restricted else 'viewer/HTTP response only; anonymous source-content access not established','finalUrl':r.url}
    except Exception as e:
        return {**link,'status':getattr(e,'code',None),'access':'anonymous check inconclusive','error':type(e).__name__}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(check,links))
out=Path('generated-artifacts/citation-public-access.json')
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps(results,indent=2))
print(json.dumps([{'url':r['url'],'status':r['status'],'access':r['access']} for r in results],indent=2))
