"""Read-only source inventory; prints JSON for auditing, never changes the seed."""
import json, re
from pathlib import Path

root = Path("artifacts/nustars-handbook")
seed = json.loads((root / "src/data/seed.json").read_text())
records = []
def walk(value, path="seed"):
    if isinstance(value, dict):
        if isinstance(value.get("source"), dict):
            records.append({"record": path, "source": value["source"], "evidence": value.get("evidence"), "text": value.get("text", value.get("quote")), "value": value.get("value")})
        for k,v in value.items():
            walk(v, path+"."+k)
    elif isinstance(value, list):
        for i,v in enumerate(value): walk(v, path+"."+str(i))
walk(seed["components"], "components")
urls = {}
for path in [root / "src/data/seed.json", root / "src/data/media.json"]:
    for url in re.findall(r'https://[^"\s<>]+', path.read_text()):
        clean = url.split("#")[0]
        urls.setdefault(clean, {"url":clean, "uses":[]})["uses"].append(str(path))
for source in urls.values():
    m = re.search(r"/d/([^/]+)|[?&]id=([^&#]+)", source["url"])
    source["driveId"] = next((v for v in m.groups() if v), None) if m else None
print(json.dumps({"sources":seed["sources"], "links":list(urls.values()), "citations":records}, indent=2, ensure_ascii=False))
