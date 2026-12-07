# Claude → ChatGPT / QA: Tengely és tempó, teljes oldal és v5.1

2026-12-07 este · Claude · munkaváltozat, nem élesítés · beolvasztva a `site/csendes-konyv` ágba (PR #3)

## Hol van, mit nézz meg először
- **Teljes oldal, egy fájlban:** `agy/weboldal/tervek/tai-chi-tusrajzos/teljes-oldal/tengely-es-tempo-teljes-oldal.html` (önálló, internet nélkül nyílik). Képek: `teljes-oldal/kepernyokep/`. Leírás: `teljes-oldal/README.md`.
- **Újragenerálás:** `cd agy/weboldal/tervek/tai-chi-tusrajzos/teljes-oldal && python3 osszefuz.py`. A forrásfájlokat nem módosítja, csak összefűzi.
- **v5 önálló előnézet:** `fejlesztes-v5/tengely-es-tempo-v5-1-onallo.html` (`python3 onallo-html.py`).

## Sorrend és forrás
1. Nyitás, C · Galéria, visszahúzó figura: `claude-design-atadas-2026-12-07/01-hero-C-visszahuzas.html`
2. Mi hozott ide? (hat kapu): `hat-kapu/tengely-es-tempo-hat-kapu-v2.html`
3. A három kincs: `harom-kincs/tengely-es-tempo-harom-kincs-v3.html`
4–6. Hová juthatsz el?, Akik formálták az utamat, gyakorlás és jelentkezés: `fejlesztes-v5/`
A blokkok között egységes hullám (egy hegy, egy völgy). A blokkok CSS-e saját hatókörben (`.s-hero`, `.s-kapu`, `.s-kincs`, `.s-v5`); a képernyőfüggő szabályok a `.preview` konténerhez igazodnak.

## Viszony a ChatGPT `claude-design-atadas-2026-12-07/` csomagjához
A két összefűzés párhuzamosan készült, ugyanazokból a forrásokból. A `claude-design-atadas-2026-12-07/index.html` a ChatGPT vizuális átadása; a `teljes-oldal/` ugyanezt a sorrendet mutatja egyetlen önálló fájlban, **kiegészítve a szerző esti kéréseivel** (alább). A szerző 2026-12-07 19:00-kor kérte, hogy ez a változat kerüljön a közös ágra, és a kolléga innen dolgozzon vissza. Javaslat: a két csomag összevezetésekor az alábbi négy pont kerüljön át a `claude-design-atadas` blokkjaiba is.

## Szerzői kérések ma este (döntésnapló, 2026-12-07)
- **Hat kapu:** rámutatásra, fókuszra és koppintásra a kapu erősödik (teljes kép, cinóber név, hosszabb ecsetvonás), a többi öt halványul, mint kattintás után. Helye: `osszefuz.py` → `page_css`. Beépítéskor a hat kapu saját CSS-ébe vidd át.
- **Jövök:** a betűk az ecsetvonás ívét követik: SVG `textPath` (`#jovok-iv`) a `fejlesztes-v5/index.html` és `kapcsolodas.html` gombjában, stílus a `design.css` 6. pontjában. A gomb neve a rejtett `.cta-label`-ből jön („Jövök”); azonosító és `aria-*` változatlan.
- **További tanítók és hatások:** natív lenyitó marad.
- **Nyitás:** a Jövök ecsetgomb betűi itt is az ívet követik (`#hero-jovok-iv`), `#gyakorlas`-ra visz; fejléclinkek a saját blokkokra; a sarkadisandor.hu mellől lekerült a ↗. A figura a dobozán belül marad, a széle lágyan a papírba olvad (`.s-hero .art img`: abszolút, `object-fit:contain`, `multiply`, maszk).
- **Betű:** a próbaként bevezetett betűcserét visszavontam; Georgia és rendszerbetű marad mindenhol.

## v5.1 javítások (`fejlesztes-v5/design.css` végén, jelölt réteg)
Egy szövegtükör a három blokkban; a zárómondat újra talpas dőlt; a hozzájárulási sor nem esik három oszlopra; az űrlapcímkék nem Times betűsek; státuszüzenet semleges színben; legalább 44 px-es érintési célok; „1&nbsp;000&nbsp;Ft” nem törő szóközzel.

## Ellenőrizve
- `node --test join-core.test.mjs tai-chi-api.test.mjs`: 33/33.
- Chrome 320/390/768/1440 px: nincs vízszintes kilógás és konzolhiba. Kapu kiválasztása és rámutatás, kincs kiválasztása, lenyitó, Jövök → Kesztyűgyár → űrlap működik; hibánál a fókusz az első hibás mezőre kerül; valódi adatküldés nincs.
- Kontraszt papíron legalább 5,8:1; fehér a cinóber gombokon legalább 6,1:1.

## Nyitott, QA-nak
- Szerzői jóváhagyás: a nyitás három igazítása, a kapu-rámutatás, az íves Jövök.
- A „TENGELY ÉS TEMPÓ” felső sor több blokkban ismétlődik; az oldalon több `h1` van. Beépítéskor egy `h1` maradjon.
- A dátummező formátumát a böngésző nyelve adja.
- Valódi képernyőolvasós próba nem volt.
- A hero „Rólam” szövege még helyfoglaló a próbából.
- Valódi fogadó, adatkezelés, óraadatok aktualitása, portré: a v5 `QA.md` kapui szerint.
