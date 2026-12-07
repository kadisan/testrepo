#!/usr/bin/env python3
"""Önálló, egyfájlos előnézet készítése a v5 forrásból.

A design.css-t (beágyazott betűkkel) és a két JS-modult az index.html-be
illeszti, így a kimenet internet és helyi kiszolgáló nélkül is megnyílik.
Futtatás a mappából:  python3 onallo-html.py
"""
import base64
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "tengely-es-tempo-v5-1-onallo.html"


def font_data_uri(match):
    path = HERE / match.group(1)
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"url(data:font/woff2;base64,{data})"


css = (HERE / "design.css").read_text(encoding="utf-8")
css = re.sub(r"url\(\./(fonts/[^)]+\.woff2)\)", font_data_uri, css)

core = (HERE / "join-core.mjs").read_text(encoding="utf-8").replace("export function", "function")
ui = (HERE / "join-ui.mjs").read_text(encoding="utf-8")
ui = re.sub(r"^\s*import .*?;\s*$", "", ui, count=1, flags=re.M)
script = core + "\n" + ui

html = (HERE / "index.html").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="./design.css">', "<style>\n" + css + "\n</style>")
html = html.replace(
    '<script type="module" src="./join-ui.mjs"></script>',
    '<script type="module">\n' + script + "\n</script>",
)
assert "design.css" not in html and "join-ui.mjs" not in html, "a beillesztés nem sikerült"
OUT.write_text(html, encoding="utf-8")
print(f"{OUT.name}: {OUT.stat().st_size // 1024} KB")
