"""Check that every local image, video and PDF referenced by the built pages exists.

mkdocs --strict does not look inside raw HTML, so a mistyped path in a
<button data-video="..."> or <img src="..."> would otherwise go unnoticed.

Usage: python tools/check_media.py <site directory>
"""
import pathlib
import re
import sys

site = pathlib.Path(sys.argv[1])
pattern = re.compile(r'(?:src|data-video|poster|href)="(/assets/[^"#?]+)"')
missing = set()
count = 0
for page in site.rglob("*.html"):
    for path in pattern.findall(page.read_text(encoding="utf-8")):
        count += 1
        if not (site / path.lstrip("/")).is_file():
            missing.add((str(page.relative_to(site)), path))
for page, path in sorted(missing):
    print("MISSING: %s (used in %s)" % (path, page))
print("%d references checked, %d missing" % (count, len(missing)))
sys.exit(1 if missing else 0)
