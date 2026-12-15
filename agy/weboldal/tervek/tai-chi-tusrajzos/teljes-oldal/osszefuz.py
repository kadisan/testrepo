#!/usr/bin/env python3
"""A Tengely és tempó teljes oldalának összefűzése egyetlen önálló HTML-be.

Sorrend: nyitás (fejléc + hero, C · Galéria) → Mi hozott ide? (hat kapu) → A három kincs →
Hová juthatsz el? → Akik formálták az utamat → Találkozzunk a gyakorlásban!

A forrásokat nem módosítja; mindegyik blokk a saját, jóváhagyott fájljából jön:
  ../claude-design-atadas-2026-12-07/01-hero-C-visszahuzas.html
  ../hat-kapu/tengely-es-tempo-hat-kapu-v2.html
  ../harom-kincs/tengely-es-tempo-harom-kincs-v3.html
  ../fejlesztes-v5/ (index.html, design.css, join-core.mjs, join-ui.mjs)

A blokkok CSS-e saját hatókört kap (.s-kapu, .s-kincs, .s-v5), hogy ne
írják felül egymást; a képernyőfüggő szabályok a közös .preview konténerhez
igazodnak, így a „Telefon · 390 px” nézet is működik.
Futtatás a mappából:  python3 osszefuz.py
"""
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = HERE / "tengely-es-tempo-teljes-oldal.html"


# --- egyszerű CSS-hatókörző ----------------------------------------------
def split_blocks(css):
    """Legfelső szintű (előtag, tartalom) párok; a megjegyzéseket eldobja."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            break
        head = css[i:j].strip()
        depth, k = 1, j + 1
        while depth and k < n:
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        out.append((head, css[j + 1:k - 1]))
        i = k
    return out


def scope_selector(sel, scope, keep_global):
    sel = sel.strip()
    if not sel:
        return sel
    if any(sel.startswith(g) for g in keep_global):
        return sel
    if sel in ("body", "html", ":root"):
        return scope
    if sel.startswith("*"):
        return f"{scope} {sel}"
    if re.match(r"main\b", sel):
        sel = ".blokk-main" + sel[4:]
    return f"{scope} {sel}"


def scope_css(css, scope, keep_global=(), viewport_to_container=False):
    parts = []
    for head, body in split_blocks(css):
        if head.startswith("@keyframes"):
            parts.append(f"{head}{{{body}}}")
        elif head.startswith("@media") or head.startswith("@container"):
            inner = scope_css(body, scope, keep_global, viewport_to_container)
            if viewport_to_container and re.search(r"\((max|min)-width", head):
                head = "@container" + head[len("@media"):] if head.startswith("@media") else head
            parts.append(f"{head}{{{inner}}}")
        else:
            sels = ",".join(scope_selector(s, scope, keep_global) for s in head.split(","))
            parts.append(f"{sels}{{{body}}}")
    out = "\n".join(parts)
    if viewport_to_container:
        out = re.sub(r"(\d)vw\b", r"\1cqw", out)
    return out


# --- források ------------------------------------------------------------
def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def styles(html):
    return "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", html, flags=re.S))


def body_of(html):
    return re.search(r"<body[^>]*>(.*)</body>", html, flags=re.S).group(1)


def strip_scripts(html):
    scripts = re.findall(r"<script[^>]*>(.*?)</script>", html, flags=re.S)
    return re.sub(r"<script[^>]*>.*?</script>", "", html, flags=re.S), scripts


# Nyitás: a C (Galéria) kompozíció a „Kapd el a madár tollát” visszahúzó
# figurával (a ChatGPT 2026-12-07-i átadása szerint ez a keresett hero), a
# „Mi hozott ide?” előzetes nélkül, mert utána úgyis a hat kapu jön. A Jövök
# betűi itt is az ecsetvonás ívét követik (szerzői kérés, 2026-12-07).
hero_html = read("claude-design-atadas-2026-12-07/01-hero-C-visszahuzas.html")
hero_body, _ = strip_scripts(body_of(hero_html))
hero_body = re.sub(r'<section class="peek".*?</section>', "", hero_body, count=1, flags=re.S)
hero_body = re.sub(r'<p class="note">.*?</p>', "", hero_body, count=1, flags=re.S)
hero_body = hero_body.replace('<main class="wrap">', '<div class="c"><div class="blokk-main wrap">', 1).replace("</main>", "</div></div>", 1)
hero_body = re.sub(r' data-design-target="[^"]*"', "", hero_body)
for a, b in [('href="#kapcsolodas"', 'href="#gyakorlas"'),
             ('href="#hat-kapu"', 'href="#kapuk"'),
             ('sarkadisandor.hu ↗</a>', 'sarkadisandor.hu</a>'),
             ('</svg><span>Jövök</span></a>',
              '<path id="hero-jovok-iv" d="M40 36 C85 33 125 44 170 50 S215 47 235 40" fill="none"/><text class="cta-text"><textPath href="#hero-jovok-iv" startOffset="50%" text-anchor="middle">Jövök</textPath></text></svg><span class="cta-label">Jövök</span></a>')]:
    assert a in hero_body, a
    hero_body = hero_body.replace(a, b)
hero_css = styles(hero_html).replace("'Lora',", "").replace("'Source Sans 3','Noto Sans',", "system-ui,")
hero_css = scope_css(hero_css, ".s-hero", viewport_to_container=True)

# Hat kapu: a munkasáv és a „Eredeti kép” nézet nélkül.
kapu_html = read("hat-kapu/tengely-es-tempo-hat-kapu-v2.html")
kapu_body, (kapu_js,) = strip_scripts(body_of(kapu_html))
kapu_body = re.sub(r'<div class="work">.*?</div>', "", kapu_body, count=1, flags=re.S)
kapu_body = re.sub(r'<div id="original" hidden>.*?</div>', "", kapu_body, count=1, flags=re.S)
kapu_body = kapu_body.replace("<main>", '<div class="blokk-main">', 1).replace("</main>", "</div>", 1)
kapu_js = re.sub(r"document\.querySelector\('#reset'\)\.onclick=.*?b\.textContent=on\?'Működési próba':'Eredeti kép'\}document\.querySelector\('#reference'\)\.onclick=[^;]*;", "", kapu_js, flags=re.S)
kapu_js = kapu_js.replace("matchMedia('(max-width:700px)').matches", "document.getElementById('preview').clientWidth<=700")
assert "#reset" not in kapu_js and "#reference" not in kapu_js
kapu_css = scope_css(styles(kapu_html), ".s-kapu", viewport_to_container=True)

# Három kincs: a munkasáv, a saját átmenet és a „következő szakasz” felirat nélkül
# (a blokkok között egységes hullám áll).
kincs_html = read("harom-kincs/tengely-es-tempo-harom-kincs-v3.html")
kincs_body, (kincs_js,) = strip_scripts(body_of(kincs_html))
kincs_body = re.sub(r'<div class="demo">.*?</div>', "", kincs_body, count=1, flags=re.S)
kincs_body = re.sub(r'<svg class="transition".*?</svg><p class="next">.*?</p>', "", kincs_body, count=1, flags=re.S)
kincs_body = kincs_body.replace('<main class="section">', '<div class="blokk-main section">', 1).replace("</main>", "</div>", 1)
kincs_css = scope_css(styles(kincs_html), ".s-kincs", viewport_to_container=True)
kincs_css += "\n.s-kincs .blokk-main{padding-bottom:12px}"

# A v5 három blokkja és a kapcsolódás.
v5_html = read("fejlesztes-v5/index.html")
v5_css = scope_css(read("fejlesztes-v5/design.css"), ".s-v5",
                   keep_global=(":root", "body", "*", ".toolbar", ".preview", "[hidden]", "button:focus-visible"))
v5_body = body_of(v5_html)
v5_body = re.sub(r"<script[^>]*></script>", "", v5_body)
toolbar = re.search(r'<div class="toolbar".*?</div>', v5_body, flags=re.S).group(0)
toolbar = toolbar.replace("ÖSSZEFŰZÖTT ELŐNÉZET", "TELJES OLDAL")
inner = re.search(r'<main class="preview" id="preview">(.*)</main>', v5_body, flags=re.S).group(1)
nav = re.search(r'<nav class="preview-index".*?</nav>', inner, flags=re.S).group(0)
inner = inner.replace(nav, "", 1)
nav = nav.replace('aria-label="Ugrás a három blokk egyikére">',
                  'aria-label="Ugrás az oldal egyik blokkjára"><a href="#kapuk">Mi hozott ide?</a><a href="#kincsek">A három kincs</a>')
wave = re.search(r'<div class="transition wave-transition".*?</div>', inner, flags=re.S).group(0)

# Egy oldal, egy főcím (QA 2026-12-11, szerzői jóváhagyással): a nyitás h1-e
# marad; a többi blokk címe h2, a megjelenés változatlan (h2.h1).
def demote_h1(body, css):
    body = re.sub(r"<h1(?=[\s>])", '<h2 class="h1"', body).replace("</h1>", "</h2>")
    css = re.sub(r"(?<![\w.#-])h1\b", "h2.h1", css)
    return body, css
kapu_body, kapu_css = demote_h1(kapu_body, kapu_css)
kincs_body, kincs_css = demote_h1(kincs_body, kincs_css)
inner, v5_css = demote_h1(inner, v5_css)

core = read("fejlesztes-v5/join-core.mjs").replace("export function", "function")
ui = re.sub(r"^\s*import .*?;\s*$", "", read("fejlesztes-v5/join-ui.mjs"), count=1, flags=re.M)

page_css = """
/* teljes oldal */
.s-hero{background:#F7F3EA}
/* A hero-próbában a figura kilógott a saját dobozából, és rácsúszott az
   óraadatokra; most a doboz határain belül marad, arányosan. */
.s-hero .art img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 50% 50% at center,#000 72%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at center,#000 72%,transparent 100%)}
.s-hero details .bio{max-width:520px;margin:12px 0 0;font-size:16px;line-height:1.62;color:#292824}
.s-hero details .bio-facts{max-width:520px;margin:18px 0 0;padding:14px 0 0;border-top:1px solid rgba(41,40,36,.18);list-style:none;font-size:14.5px;line-height:1.55;color:#4a4842}
.s-hero details .bio-facts li{margin:0 0 7px}
.s-hero details .bio-facts b{font-weight:600;color:#292824}
/* Kis linkek kattintható felülete legalább 44 px, a betűméret és a sorköz
   változatlan (QA 2026-12-11). */
.s-hero header a:not(.brand),.s-hero .quiet,.s-v5 .practice a[href^="tel"]{display:inline-block;padding-block:13px;margin-block:-13px;position:relative}
.s-hero header a:not(.brand)::after,.s-hero .quiet::after,.s-v5 .practice a[href^="tel"]::after{content:"";position:absolute;inset:-2px 0;min-height:44px}
/* Nagyított szövegnél (pl. 200%) se lógjon ki semmi mobilon (QA 2026-12-11). */
.preview :is(.hero,.copy,.facts,.fact,.story,.gates,.treasures)>*{min-width:0}
.preview .copy,.preview .fact,.preview .story{min-width:0}
.preview :is(h1,h2,h3,.gate-name,.fact b,.fact small,.fact span,.story p,.story small,.eyebrow){overflow-wrap:anywhere}
.s-hero details summary{cursor:pointer;padding:12px 0;list-style:none;display:inline-flex;align-items:center;gap:12px;text-decoration:none;font:italic 20px/1.2 Georgia,'Times New Roman',serif;color:#292824}
.s-hero details summary::-webkit-details-marker{display:none}
.s-hero details summary::before{content:"";width:22px;height:22px;flex:none;border:1px solid #b8402e;border-radius:50%;background:linear-gradient(#b8402e,#b8402e) center/10px 1.5px no-repeat,linear-gradient(#b8402e,#b8402e) center/1.5px 10px no-repeat;transition:transform .35s ease,background-color .35s ease}
.s-hero details[open] summary::before{transform:rotate(45deg)}
.s-hero details summary:hover::before{background-color:#b8402e14}
.s-hero details summary span.u{border-bottom:1px solid transparent;transition:border-color .3s}
.s-hero details summary:hover{color:#000}
.s-hero{interpolate-size:allow-keywords}
.s-hero details::details-content{block-size:0;overflow:hidden;opacity:0;transition:block-size .45s ease,opacity .45s ease,content-visibility .45s allow-discrete}
.s-hero details[open]::details-content{block-size:auto;opacity:1}
.s-hero .hero:has(details[open]) .art{align-self:start}
@media (prefers-reduced-motion:reduce){.s-hero details::details-content,.s-hero details summary::before{transition:none}}
.s-hero .hero-brush .cta-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.s-hero .hero-brush .cta-text{font:italic 33px Georgia,'Times New Roman',serif;fill:#fff;letter-spacing:.06em}
.s-kapu,.s-kincs{background:#F7F3EA;color:#292824;font-family:Georgia,'Times New Roman',serif}
.s-kapu .blokk-main{padding-top:48px}
.s-v5 .people{padding-top:44px}
.s-v5.wave-only{background:var(--paper)}
#nyitas,#kapuk,#kincsek{scroll-margin-top:12px}\n.s-hero .wrap{padding-bottom:8px}
/* Hat kapu: rámutatásra vagy fókuszra a kapu erősödik, a többi halványul
   (szerzői kérés, 2026-12-07), ugyanúgy, mint kattintás után. */
.s-kapu .gates:has(.gate:hover) .gate:not(:hover) .art,
.s-kapu .gates:has(.gate:focus-visible) .gate:not(:focus-visible) .art{opacity:.23;filter:saturate(.6)}
.s-kapu .gates:has(.gate:hover) .gate:not(:hover) :is(.gate-name,.intent),
.s-kapu .gates:has(.gate:focus-visible) .gate:not(:focus-visible) :is(.gate-name,.intent){color:#766e63}
.s-kapu .gates:has(.gate:hover) .gate:not(:hover) .brush,
.s-kapu .gates:has(.gate:focus-visible) .gate:not(:focus-visible) .brush{opacity:.2;transform:scaleY(.75);width:25%}
.s-kapu .gates .gate:is(:hover,:focus-visible) .art{opacity:1;filter:none}
.s-kapu .gates .gate:is(:hover,:focus-visible) .gate-name{color:#A72C18}
.s-kapu .gates .gate:is(:hover,:focus-visible) .brush{width:63%;opacity:1;transform:scaleY(1.3)}
"""

html = f"""<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tengely és tempó – teljes oldal, előnézet</title><style>
{v5_css}
{hero_css}
{kapu_css}
{kincs_css}
{page_css}
</style></head><body>{toolbar}<main class="preview" id="preview">
<div class="s-v5">{nav}</div>
<section class="s-hero" id="nyitas" aria-label="Tengely és tempó">{hero_body}</section>
<div class="s-v5 wave-only">{wave}</div>
<section class="s-kapu" id="kapuk" aria-label="Mi hozott ide?">{kapu_body}</section>
<div class="s-v5 wave-only">{wave}</div>
<section class="s-kincs" id="kincsek" aria-label="A három kincs">{kincs_body}</section>
<div class="s-v5 wave-only">{wave}</div>
<div class="s-v5">{inner}</div>
</main>
<script>(()=>{{{kapu_js}}})();</script>
<script>(()=>{{{kincs_js}}})();</script>
<script type="module">
{core}
{ui}
</script>
</body></html>"""

# Egységes betű (szerzői kérés, 2026-12-12): az egész oldal a jóváhagyott
# Georgiát használja, a rendszerbetű (system-ui / Segoe / Roboto) kikerül.
SERIF_STACK = "Szamjegy,Georgia,'Noto Serif','Times New Roman',serif"
# Egyenes számjegyek (2026-12-12): a Georgia számjegyei „lógók” (old-style), és
# nincs kapcsolójuk. A tíz számjegyet a Gelasio (OFL, a Georgia méretpárja)
# egyenes számjegyei adják; a betűk Georgiák maradnak. Forrás: public/fonts/.
import base64 as _b64f
_FONTS = HERE.parents[4] / "public" / "fonts"
def _ff(fajl, stilus):
    uri = "data:font/woff2;base64," + _b64f.b64encode((_FONTS / fajl).read_bytes()).decode()
    return ("@font-face{font-family:Szamjegy;src:url(" + uri + ") format('woff2');font-style:" + stilus +
            ";font-weight:400 700;font-display:swap;unicode-range:U+0030-0039}")
SZAMJEGY_CSS = _ff("szamjegy-gelasio.woff2", "normal") + _ff("szamjegy-gelasio-dolt.woff2", "italic")
def egyseges_betu(text):
    text = text.replace("--sans:system-ui,-apple-system,'Segoe UI',sans-serif", "--sans:" + SERIF_STACK)
    text = re.sub(r"--serif:Georgia,'Times New Roman',serif", "--serif:" + SERIF_STACK, text)
    text = re.sub(r"system-ui(,[-\w' ]+)*?,sans-serif", SERIF_STACK, text)
    text = re.sub(r"Georgia,'Noto Serif',serif|Georgia,'Times New Roman',serif|Georgia,serif(?=[;}'\"])", SERIF_STACK, text)
    assert "system-ui" not in text and "Segoe" not in text, "rendszerbetű maradt"
    if "@font-face{font-family:Szamjegy" not in text:
        text = text.replace("<style>", "<style>" + SZAMJEGY_CSS, 1)
    return text

# „Jövök” gomb: a szerző jóváhagyott grafikája (2026-12-12), eredeti arányban,
# árnyék, keret és ráírt felirat nélkül. Akadálymentes név: „Jövök – jelentkezés”.
import base64 as _b64
CTA_DIR = HERE.parents[4] / "public" / "images" / "tai-chi"
CTA_URI = "data:image/webp;base64," + _b64.b64encode((CTA_DIR / "tengely-es-tempo-cta-jovok-720.webp").read_bytes()).decode()
CTA_SRCSET = "/images/tai-chi/tengely-es-tempo-cta-jovok-480.webp 480w, /images/tai-chi/tengely-es-tempo-cta-jovok-720.webp 720w"
CTA_IMG = f'<img class="cta-kep" src="{CTA_URI}" alt="" width="2167" height="726" decoding="async"><span class="cta-label">Jövök – jelentkezés</span>'
def jovok_gomb(text):
    text, n = re.subn(r'(<(?:a|button)[^>]*class="(?:primary hero-brush|brush-cta)"[^>]*>)<svg viewBox="0 0 260 74".*?</svg><span class="cta-label">Jövök</span>',
                      lambda m: m.group(1) + CTA_IMG, text, flags=re.S)
    assert n == 2, n
    text = text.replace("</style>", """
.s-hero .hero-brush,.s-v5 .brush-cta{display:block;height:auto;min-height:0;aspect-ratio:2167/726;padding:0;border:0;background:none!important;box-shadow:none}
.s-hero .hero-brush{width:min(100%,210px)}
.s-v5 .brush-cta{width:min(100%,250px)}
.s-hero .hero-brush .cta-kep,.s-v5 .brush-cta .cta-kep{display:block;width:100%;height:auto;transition:filter .25s ease}
.s-hero .hero-brush:hover .cta-kep,.s-v5 .brush-cta:hover .cta-kep{filter:brightness(.92)}
.s-hero .hero-brush:focus-visible,.s-v5 .brush-cta:focus-visible{outline:2px solid #292824;outline-offset:4px}
</style>""", 1)
    return text

# Egységes vörös (szerzői kérés, 2026-12-12): a „Jövök” grafika mély vöröse.
VOROS, VOROS_SOTET = "#AA1804", "#8C1303"
def egyseges_szin(text):
    for regi in ("#BA2A16", "#ba2a16", "#B8402E", "#b8402e"):
        text = text.replace(regi, VOROS)
    for regi in ("#A72C18", "#a72c18", "#A9281B", "#a9281b", "#9E2312", "#9e2312"):
        text = text.replace(regi, VOROS_SOTET)
    return text

# Elválasztó (2026-12-12): Helen szárazecsetes vonása (a szerző választása) a
# gépi vektorhullámok helyett; minden második tükrözve. Forrás: eredeti-grafika/.
ELV_URI = "data:image/webp;base64," + _b64.b64encode((CTA_DIR / "tengely-es-tempo-elvalaszto-1-760.webp").read_bytes()).decode()
ELV_SRCSET = "/images/tai-chi/tengely-es-tempo-elvalaszto-1-760.webp 760w, /images/tai-chi/tengely-es-tempo-elvalaszto-1-1460.webp 1460w"
def elvalasztok(text):
    n = 0
    def repl(m):
        nonlocal n
        n += 1
        tukor = " tukor" if n % 2 == 0 else ""
        return (f'<div class="transition wave-transition ecset-elvalaszto{tukor}" aria-hidden="true">'
                f'<img src="{ELV_URI}" alt="" width="2172" height="158" decoding="async" loading="lazy"></div>')
    text = re.sub(r'<div class="transition wave-transition"[^>]*>\s*<svg.*?</svg>\s*</div>', repl, text, flags=re.S)
    assert n >= 5, n
    # a „Hová juthatsz el?” zárómondata utáni hullám (más jelöléssel)
    text, m = re.subn(r'<svg aria-hidden="true" class="wave" viewbox="0 0 800 36">.*?</svg>',
                      f'<div class="ecset-elvalaszto ecset-hova tukor" aria-hidden="true"><img src="{ELV_URI}" alt="" width="2172" height="158" decoding="async" loading="lazy"></div>',
                      text, flags=re.S)
    assert m == 1, m
    text = text.replace("</style>", """
.s-v5 .ecset-elvalaszto{padding:6px 0}
.s-v5 .ecset-hova{max-width:729px;margin:26px auto}
.s-v5 .ecset-elvalaszto img{display:block;width:100%;height:auto;opacity:.78}
.s-v5 .ecset-elvalaszto.tukor img{transform:scaleX(-1)}
</style>""", 1)
    return text

# Mozdulatkép-hármas (szerzői jóváhagyás 2026-12-13, beépítés 2026-12-14): a „Hová juthatsz el?”
# bevezetője és a négy állomás közé. Forrás: ../hova-juthatsz-el/mozdulatkepek/README.md.
# Széles nézetben és telefonon is három egymás mellett, a test teljes magassága látszik.
# A webes változat háttere a lap papírszínére igazítva (public/images/tai-chi/mozdulatok/);
# Helen eredeti fájljai a hova-juthatsz-el/mozdulatkepek/ mappában változatlanok.
MOZD_DIR = HERE.parents[4] / "public" / "images" / "tai-chi" / "mozdulatok"
MOZDULATOK = [
    ("01-oldallepes", "Oldalra lépés", "Tai Chi-oldallépés: az egyik láb tart, a másik oldalra nyúlik.", 1280, 1600),
    ("02-nyitas", "Nyitás", "Tai Chi-nyitás: a karok előre emelkednek, a kezek lazán lefelé lógnak.", 1122, 1402),
    ("03-faallas", "Faállás", "Tai Chi-faállás: a karok kört formálnak a mellkas előtt.", 1122, 1402),
]
MOZD_URI = {n: "data:image/webp;base64," + _b64.b64encode((MOZD_DIR / f"{n}.webp").read_bytes()).decode()
            for n, *_ in MOZDULATOK}
MOZD_HORGONY = 'A Tai Chi ennél többet is tartogathat számodra.</p></div><div class="stages">'
def mozdulatkepek(text):
    # Szerzői döntés (2026-12-15): a három mozdulat margóelem a „Hová juthatsz el?” részben,
    # bal oldalon, mellette a négy állomás szövege (nem külön, köztes blokk). Utána még egy
    # „Jövök – jelentkezés” gomb, hogy az oldal közepén is lehessen jelentkezni.
    elemek = "".join(
        f'<li><figure><img src="{MOZD_URI[n]}" alt="{alt}" width="{w}" height="{h}" decoding="async" loading="lazy">'
        f'<figcaption>{cim}</figcaption></figure></li>'
        for n, cim, alt, w, h in MOZDULATOK)
    assert text.count(MOZD_HORGONY) == 1, "a mozdulatképek helye nem egyértelmű"
    i = text.index(MOZD_HORGONY) + len(MOZD_HORGONY) - len('<div class="stages">')
    # a négy állomás <div class="stages"> elemének lezárása (beágyazott div-ek számolásával)
    melyseg, j = 0, i
    for m in re.finditer(r'<div\b|</div>', text[i:]):
        melyseg += 1 if m.group(0) != '</div>' else -1
        if melyseg == 0:
            j = i + m.end()
            break
    assert j > i, "a négy állomás vége nem található"
    racs = (f'<div class="hova-racs"><ul class="mozdulatok">{elemek}</ul>' + text[i:j] + '</div>'
            f'<p class="kozep-cta"><a class="brush-cta" href="#gyakorlas">{CTA_IMG}</a></p>')
    text = text[:i] + racs + text[j:]
    return text.replace("</style>", """
.s-v5 .hova-racs{display:grid;grid-template-columns:clamp(150px,22%,200px) minmax(0,1fr);gap:clamp(24px,4.5vw,60px);align-items:stretch;margin:44px 0 10px}
.s-v5 .hova-racs .stages{margin:0}
.s-v5 .mozdulatok{list-style:none;margin:0;padding:0;display:grid;gap:30px;align-content:start}
.s-v5 .mozdulatok figure{margin:0}
.s-v5 .mozdulatok img{display:block;width:100%;height:auto;aspect-ratio:4/5;object-fit:contain}
.s-v5 .mozdulatok figcaption{margin-top:6px;text-align:center;font:italic 400 16px/1.35 var(--serif,Georgia,serif);color:var(--muted)}
.s-v5 .kozep-cta{display:flex;justify-content:center;margin:34px 0 0}
@media (max-width:600px){
.s-v5 .hova-racs{grid-template-columns:25% minmax(0,1fr);gap:14px;margin-top:30px}
.s-v5 .mozdulatok{gap:22px;padding:4px 0 0;align-content:space-around}
.s-v5 .mozdulatok figcaption{font-size:13px;margin-top:4px}
}
</style>""", 1)

assert html.count('id="preview"') == 1
html = mozdulatkepek(elvalasztok(egyseges_szin(jovok_gomb(egyseges_betu(html)))))
OUT.write_text(html, encoding="utf-8")
print(f"{OUT.name}: {OUT.stat().st_size // 1024} KB")


# =========================================================================
# ÉLES OLDAL: a tusrajzos „Tengely és tempó” a weboldal /tai-chi/ oldala
# (szerzői döntés, 2026-12-12). Ugyanebből az összefűzésből készül:
#  - nincs előnézeti eszközsáv és blokkugró sáv;
#  - a beágyazott képek külön fájlba kerülnek (public/images/tai-chi/tus/);
#  - a próbaűrlap helyén a valódi Google-átadás (src/taichi-form.js),
#    óranaptárral, „más időpont” választással, JS nélkül csak telefon és e-mail;
#  - fej: cím, leírás, kanonikus cím és megosztási adatok.
# A korábbi zöld oldal visszaállítási tartaléka:
#  agy/weboldal/tervek/tai-chi-zold-tartalek/index.html
# =========================================================================
import hashlib
import base64

REPO = HERE.parents[4]
SITE_OUT = REPO / "tai-chi" / "index.html"
IMG_DIR = REPO / "public" / "images" / "tai-chi" / "tus"

HEAD = """<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="theme-color" content="#F7F3EA" />
<title>Tai Chi Budapesten — Tengely és tempó · Sarkadi Sándor</title>
<meta name="description" content="Tai Chi Sarkadi Sándorral: szerdánként 10:30-tól, Kesztyűgyár Közösségi Ház, Budapest VIII. Kezdőknek is. Adományalapú, fix díj nélkül." />
<meta property="og:title" content="Tai Chi — tengely és tempó · Sarkadi Sándor" />
<meta property="og:description" content="Figyelmet használj, erő helyett. Heti Tai Chi Budapesten, kezdőknek is." />
<meta property="og:type" content="website" />
<link rel="canonical" href="https://sarkadisandor.hu/tai-chi/" />
<meta property="og:url" content="https://sarkadisandor.hu/tai-chi/" />
<meta property="og:image" content="https://sarkadisandor.hu/images/tai-chi/tus/megosztas-tengely-es-tempo.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Tusrajzos Tai Chi-figura, mellette a felirat: Tengely és tempó. Találj vissza a saját ritmusodhoz." />
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script src="/config.js"></script>"""

FORM = """<div id="join-preview" hidden>
<p class="draft-note note">Ez még előnézet: a jelentkezés még nem küld adatot. Az órára telefonon vagy e-mailben is jelezhetsz.</p>
<form id="callback-form" data-program="tai-chi" novalidate hidden>
<h3>Mikor jönnél?</h3>
<p class="form-intro">Gyere szerdán a Kesztyűgyárba, vagy írd meg, mikor lenne jó neked.</p>
<fieldset class="time-choice"><legend>Válassz egyet <span aria-hidden="true">*</span></legend><label><input type="radio" name="time_choice" value="szerda" checked> Szerdán, a Kesztyűgyárban</label><label><input type="radio" name="time_choice" value="masik"> Más időpont lenne jó</label></fieldset>
<label class="other-time-field" for="class-other-time" hidden>Melyik nap és napszak lenne jó? <span aria-hidden="true">*</span><input id="class-other-time" name="other_time" maxlength="160" placeholder="Például kedd este" aria-describedby="other-time-help"><small class="field-help" id="other-time-help">Megkeresem a megfelelő termet, és értesítelek, hol és hogyan gyakorolhatunk.</small></label>
<label class="date-field" for="class-date">Melyik szerdán jönnél? <span aria-hidden="true">*</span><input id="class-date" type="date" name="class_date" required aria-describedby="class-date-summary"><small class="date-summary" id="class-date-summary" aria-live="polite">Az óra 10:30-kor kezdődik, érkezés 10:15-től.</small></label>
<label for="class-name">Neved <span aria-hidden="true">*</span><input id="class-name" name="name" required maxlength="120" autocomplete="name" placeholder="Ahogy szólíthatlak"></label>
<p class="field-help contact-help" id="contact-help">Elég az egyik: e-mail-cím vagy telefonszám. Ha e-mail-címet adsz meg, visszaigazolást és az óra előtti napon egy emlékeztetőt küldök.</p>
<label for="class-email">E-mail-címed<input id="class-email" name="email" type="email" maxlength="254" autocomplete="email" placeholder="pelda@email.hu" aria-describedby="contact-help"></label>
<label for="class-phone">Telefonszámod<input id="class-phone" name="phone" type="tel" maxlength="30" autocomplete="tel" placeholder="+36 …" aria-describedby="contact-help"></label>
<label for="class-note">Van kérdésed? <span class="optional-label">Nem kötelező.</span><textarea id="class-note" name="note" rows="3" maxlength="1000" placeholder="Ha szeretnél, írj pár szót."></textarea></label>
<label for="class-health">Van olyan egészségi állapotod, amire figyelnem kell? <span class="optional-label">Nem kötelező. Bizalmasan kezelem, sosem nyilvános.</span><textarea id="class-health" name="health" rows="3" maxlength="1000" aria-describedby="health-help" placeholder="Ha szeretnéd, írd le röviden."></textarea><small class="field-help" id="health-help">Például sérülés, rehabilitáció, gyógyszerérzékenység, epilepsziára való hajlam vagy pszichés nehézség. Elég annyi, amennyit fontosnak tartasz; személyesen, négyszemközt is elmondhatod. Lásd az <a href="/tai-chi/adatkezeles/#egeszseg" target="_blank" rel="noopener">adatkezelési tájékoztató</a> 3. pontját.</small></label>
<label class="consent health-consent" hidden><input type="checkbox" name="health_consent"><span>Kifejezetten hozzájárulok, hogy az egészségi állapotomról írt megjegyzésemet bizalmasan kezeld, és az óra vezetéséhez felhasználd. <span aria-hidden="true">*</span></span></label>
<label class="consent join-consent"><input type="checkbox" name="consent" required><span>Elolvastam az <a id="privacy-link" href="/tai-chi/adatkezeles/" target="_blank" rel="noopener">adatkezelési tájékoztatót</a>, és hozzájárulok, hogy az órával kapcsolatban e-mailben vagy telefonon keress. <span aria-hidden="true">*</span></span></label>
<label class="hp-field" aria-hidden="true">Ezt a mezőt hagyd üresen<input name="website" tabindex="-1" autocomplete="off"></label>
<button class="send-preview submit-button" type="submit"><span data-mod="google">Tovább a véglegesítéshez <span aria-hidden="true">↗</span></span><span data-mod="kozvetlen" hidden>Jelentkezem</span></button>
<p class="field-help" data-mod="google">A közös Google-űrlapon ellenőrizheted az adatokat, majd a Küldés gombbal véglegesíted a jelzésedet. Ez még nem helyfoglalás, és nem jár fizetési kötelezettséggel.</p>
<p class="field-help" data-mod="kozvetlen" hidden>Ez még nem helyfoglalás, és nem jár fizetési kötelezettséggel.</p>
<p class="form-status" role="status" aria-live="polite"></p>
</form>
</div>"""

SITE_CSS = """
/* Éles űrlap a tusrajzos oldalon (2026-12-12) */
[hidden]{display:none!important}
.s-v5 #join-preview .draft-note{margin:0 0 16px}
.s-v5 #join-preview .form-intro{font:17px/1.6 var(--sans);margin:-8px 0 14px}
.s-v5 #join-preview .time-choice{margin:0 0 6px}
.s-v5 #join-preview form>label:not(.consent){display:block;margin:20px 0 0;padding:0;font:600 15px/1.45 var(--sans);color:var(--ink)}
.s-v5 #join-preview input:is([type=text],[type=email],[type=tel],[type=date],:not([type])),.s-v5 #join-preview textarea{display:block;width:100%;margin-top:6px;padding:11px 12px;min-height:46px;border:1px solid #b9ae9c;border-radius:3px;background:#fffdf8;font:400 16px/1.4 var(--sans);color:var(--ink)}
.s-v5 #join-preview :is(input,textarea):focus-visible{outline:2px solid var(--red);outline-offset:2px}
.s-v5 #join-preview .invalid{border-color:var(--red)!important;box-shadow:0 0 0 1px var(--red)}
.s-v5 #join-preview .field-help,.s-v5 #join-preview .date-summary{display:block;margin:6px 0 0;font:400 14.5px/1.5 var(--sans);color:var(--muted)}
.s-v5 #join-preview .date-summary{color:var(--ink);font-weight:600}
.s-v5 #join-preview .contact-help{margin:20px 0 -8px}
.s-v5 #join-preview .optional-label{font-weight:400;color:var(--muted)}
.s-v5 #join-preview .consent{display:block;position:relative;margin:22px 0 0;padding:2px 0 2px 32px;font:15px/1.55 var(--sans)}
.s-v5 #join-preview .consent input{position:absolute;left:0;top:4px}
.s-v5 #join-preview .form-status{margin:14px 0 0;font:15px/1.55 var(--sans)}
.s-v5 #join-preview .hp-field{position:absolute!important;left:-9999px;width:1px;height:1px;overflow:hidden}
.s-v5 .join-done{margin:8px 0 0;padding:18px 20px;border-left:3px solid var(--red);background:rgba(167,44,24,.05)}
.s-v5 .join-done h3{margin:0 0 8px}
.s-v5 .join-done p{margin:0;font:17px/1.6 var(--sans)}
.s-v5 #join-preview .form-status.error{padding:10px 14px;border-left:3px solid var(--red);background:rgba(167,44,24,.06)}
.s-v5 .site-footer{max-width:845px;margin:0 auto;padding:30px 58px 46px;border-top:1px solid var(--line);font:14.5px/1.6 var(--sans);color:var(--muted);display:flex;flex-wrap:wrap;gap:8px 22px}
.s-v5 .site-footer a{color:inherit;display:inline-block;padding-block:12px;margin-block:-12px}
@media (max-width:700px){.s-v5 .site-footer{padding:26px 22px 40px}}
"""

FOOTER = """<footer class="site-footer"><span>© 2026 Sarkadi Sándor</span><a href="https://sarkadisandor.hu/">sarkadisandor.hu</a><a href="/eletutak-talalkozasa/impresszum/">Impresszum</a><a href="/tai-chi/adatkezeles/">Adatvédelem</a></footer>"""


def extract_images(text):
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    keep = set()
    def repl(m):
        mime, data = m.group(1), m.group(2)
        ext = {"image/webp": "webp", "image/png": "png", "image/jpeg": "jpg", "image/svg+xml": "svg"}.get(mime)
        if not ext:
            return m.group(0)
        raw = base64.b64decode(data)
        if len(raw) < 1500:          # apró ikonok maradhatnak beágyazva
            return m.group(0)
        name = hashlib.sha1(raw).hexdigest()[:16] + "." + ext
        path = IMG_DIR / name
        if not path.exists():
            path.write_bytes(raw)
        keep.add(name)
        return f"/images/tai-chi/tus/{name}"
    text = re.sub(r"data:(image/[\w+.-]+);base64,([A-Za-z0-9+/=]+)", repl, text)
    for old in IMG_DIR.iterdir():
        if old.name not in keep and not old.name.startswith("megosztas-"):
            old.unlink()
    return text


site = html
site = re.sub(r"<head>.*?<style>", "<head>\n" + HEAD + "\n<style>", site, count=1, flags=re.S)
site = site.replace("</style></head>", SITE_CSS + "</style></head>", 1)
site = site.replace("<body>" + toolbar, "<body>", 1)
site = site.replace('<div class="s-v5">' + nav + "</div>", "", 1)
site, n = re.subn(r'<div id="join-preview" hidden>.*?</form></div>', lambda m: FORM, site, count=1, flags=re.S)
assert n == 1, "a próbaűrlap cseréje nem sikerült"
site, n = re.subn(r'<script type="module">.*?</script>', '<script type="module" src="/src/taichi-tus.js"></script>', site, count=1, flags=re.S)
assert n == 1, "a próbaszkript cseréje nem sikerült"
site = site.replace("</main>", FOOTER.join(['<div class="s-v5">', "</div>"]) + "</main>", 1)
site = site.replace(f'src="{ELV_URI}"', f'src="/images/tai-chi/tengely-es-tempo-elvalaszto-1-760.webp" srcset="{ELV_SRCSET}" sizes="(max-width: 780px) 100vw, 730px"')
for n, *_ in MOZDULATOK:
    w = dict((m[0], m[3]) for m in MOZDULATOK)[n]
    site = site.replace(f'src="{MOZD_URI[n]}"',
                        f'src="/images/tai-chi/mozdulatok/{n}-480.webp" srcset="/images/tai-chi/mozdulatok/{n}-480.webp 480w, /images/tai-chi/mozdulatok/{n}.webp {w}w" sizes="(max-width: 600px) 25vw, 200px"')
site = site.replace(f'src="{CTA_URI}"',f'src="/images/tai-chi/tengely-es-tempo-cta-jovok-720.webp" srcset="{CTA_SRCSET}" sizes="250px"')
site = extract_images(site)
_visible = re.sub(r"<(style|script)[^>]*>.*?</\1>", "", site, flags=re.S)
for leftover in ("TESZTÜZEM", "Beküldés – próba", "join-receipt", "ellenőrizendő", "PRÓBA", "Minta;"):
    assert leftover not in _visible, f"előnézeti maradvány az éles oldalon: {leftover}"
site = egyseges_betu(site)
SITE_OUT.write_text(site, encoding="utf-8")
print(f"{SITE_OUT.relative_to(REPO)}: {SITE_OUT.stat().st_size // 1024} KB, képek: {len(list(IMG_DIR.iterdir()))}")
