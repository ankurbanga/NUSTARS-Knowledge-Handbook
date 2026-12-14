"""Read temporary originals; index bounded Fins sections and render review pages.

Usage: python scripts/review-fins-media.py [source:pdf-position ...]
Files under /tmp are review-only; nothing is copied into the application.
"""
import json
import re
import sys
from pathlib import Path
import pymupdf as fitz

ROOT = Path("/tmp/fins-media-review")
sources = json.loads((ROOT / "metadata.json").read_text())
if len(sys.argv) > 1:
    for arg in sys.argv[1:]:
        key, pos = arg.split(":")
        doc = fitz.open(ROOT / f"{key}.pdf")
        page = doc[int(pos) - 1]
        path = ROOT / f"{key}-{pos}.png"
        page.get_pixmap(matrix=fitz.Matrix(1.15, 1.15)).save(path)
        print(path)
else:
    for source in sources:
        key = source["key"]
        doc = fitz.open(source["path"])
        print(f"\n{key}: {len(doc)} PDF positions")
        for i, page in enumerate(doc):
            text = page.get_text(sort=True)
            (ROOT / f"{key}-{i+1}.txt").write_text(text)
            lines = text.splitlines()
            captions = [line.strip() for line in lines if re.search(
                r"(?:Figure|Fig\.)\s*[\d.]+.*(?:fin\b|fins\b|clamp|thrust plate|manufactur|static load|bond|epoxy)",
                line, re.I)]
            if key not in ("sl24", "sl25"):
                print(f"\nPDF position {i+1}: {len(page.get_images())} images; {len(page.get_links())} links\n{text[:2500]}")
            elif captions:
                print(f"PDF position {i+1}: "+ "; ".join(captions))
        links = []
        for i, page in enumerate(doc):
            for link in page.get_links():
                url = link.get("uri", "")
                if url:
                    links.append({"pdfPosition": i+1, "url": url})
        (ROOT / f"{key}-links.json").write_text(json.dumps(links, indent=2))
