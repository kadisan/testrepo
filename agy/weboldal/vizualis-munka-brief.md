# Brief a vizuális munkatársnak — mit hova teszünk a GitHubon

Készült: 2026-12-02, Sándor kérésére. Címzett: aki most Sándorral a weboldal vizuális anyagait rakja össze (tervező vagy tervező-agent). Ha valami itt nem egyértelmű, a később rögzített szerzői döntés (`agy/dontesnaplo.md`) az irányadó.

---

## 0. Egy bekezdésben

A sarkadisandor.hu és aloldalai egy nyilvános GitHub-tárolóban élnek: `kadisan/testrepo`, munkaág **`site/csendes-konyv`**. A tervek, képek és jelképek a tárolóban meghatározott helyre kerülnek, és mindegyikhez tartozik egy rövid README. A kódhoz és az élesítéshez **nem nyúlsz**: azt Sándor jóváhagyása után a fejlesztő agent (ChatGPT/Codex vagy Claude Code) építi be. Sándornak mindig **egy önálló HTML-fájlt és képernyőképet** adj, ne leírást.

---

## 1. Miről szól az oldal

**Sarkadi Sándor**:
- zarándokkísérő 2015 óta;
- Integral Tai Chi Flow-oktató, II. szint;
- erdei jelenlét-vezető és lelki kísérő.

Központi mondata, szó szerint: *„Hagyd, hogy a tested tanítsa az elmédet, és az elméd megtanuljon figyelni a lelkedre.”* Hangja hiteles, mély, csendes.

**Hierarchia** (ezt sose keverd össze, Sándor is néha rövidít):

| Oldal | Mi ez | Állapot |
|---|---|---|
| `sarkadisandor.hu` | Főoldal: bemutatja őt, és négy egyenrangú kapun továbbvezet | Éles |
| `/tai-chi/` — **Tengely és tempó** | Saját aloldal: heti szerdai csoportos Tai Chi-óra, Kesztyűgyár | Éles, a főoldallal együtt fut |
| `/eletutak-talalkozasa/` | Saját aloldal: minden két-háromnapos, más településre vitt út, saját árazással és foglalással | Éles, Facebookról forgalom megy rá. **Külön ágon fut, ehhez ne nyúlj.** |
| `zarandoklat.com` | Külön weboldal (Sebők Zsolt), tájékoztató | Külső, új lapon nyílik |
| `fakbolcsessege.com` | Külön weboldal, Molnár Szilviával közös | Külső, új lapon nyílik |

A külső oldalak **nem kapnak külön „külső oldal” jelölést**: a látogató a kattintás után látja, hova került.

---

## 2. A tároló és a munkaág

- Tároló: https://github.com/kadisan/testrepo — **nyilvános**, bárki láthatja.
- Közös munkaág: **`site/csendes-konyv`**. Ide dolgozik mindenki.
- **Tilos:**
  - a `main` ág módosítása;
  - erőltetett feltöltés (`--force`);
  - az Életutak külön ágának és élő oldalának módosítása.
- Munka előtt mindig frissíts, és feltöltés előtt is.
- Kicsi, egy témájú commitokat készíts, magyar commitüzenettel. Például: „design: Tai Chi videóblokk terve”.
- **Nem kerülhet fel:** jelszó, kulcs, `.env`, privát levelezés, engedély nélküli arc, más szerzői jogú kép forrásjelölés nélkül.

```bash
git clone https://github.com/kadisan/testrepo.git
```

```bash
cd testrepo && git switch site/csendes-konyv && git pull --rebase
```

A feltöltés menete: `git add <csak a saját fájljaid>`, majd `git commit`, majd `git pull --rebase`, végül `git push`.

---

## 3. Térkép: mit hova

| Mit hozol | Hova kerül | Megjegyzés |
|---|---|---|
| **Vizuális terv / prototípus** (önálló HTML) | `agy/weboldal/tervek/<téma>/` | A mappába: `<téma>.html`, `README.md`, 1–3 képernyőkép `.webp`-ben. Minta: `agy/weboldal/tervek/tai-chi-pecsetes/` |
| **Több irány összehasonlítása** | `agy/weboldal/iranyok/<irány-vagy-dátum>/` | Egy HTML, felül váltógombokkal (A · B · C). Minta: `agy/weboldal/iranyok/harom-irany-2026-11-13/` |
| **Weboldalra kész kép** (optimalizált) | `public/images/<oldal>/…` | A meglévő almappák: `taichi/`, `taichi/mozdulatsor/`, `taichi/pecset/`, `konyvek/`, `logo/`, `eletutak/` (utóbbihoz ne nyúlj). A fájl az oldalon `/images/…` útvonalon érhető el. |
| **Eredeti, nyers kép, forrásanyag** | `agy/forrasok/<téma>/` + `README.md` | Ki készítette, mikor, mire használható. Minta: `agy/forrasok/pecset/`. A régebbi eredeti fotók a `main` ág `kepek/` mappájában vannak, azokat ne mozgasd. |
| **Logó, jelkép, ikon** | Terv: `agy/weboldal/tervek/logo/`; kész fájl: `public/images/logo/` | Jelképeknél `.svg` is jöhet; fejléchez `.webp` + `.png`. |
| **Arculati változás** (szín, betű, motívum) | `agy/kozos/arculat.md` | Csak Sándor jóváhagyása után, dátumozott szakaszként. |
| **Üzenet a fejlesztő agentnek** | `agy/atadas/<neved>-<ÉÉÉÉ-HH-NN>-<téma>.md` | Mit hoztál, hol van, mire vár jóváhagyás, mi a következő lépés. A végén üres „Válasz” szakasz. |
| **Ötlet későbbre** | `agy/kozos/otletek-talonban.md` | Ha Sándor azt mondja: „tedd el, jó lesz még valamire”. |
| **Szerzői döntés** | `agy/dontesnaplo.md` | Csak Sándor tényleges döntése, dátummal, a saját szavai szerint. |

**Nem a te területed, ne módosítsd:**
- `index.html`, `tai-chi/`, `eletutak-talalkozasa/`;
- `src/`, `functions/`, `integrations/`, `scripts/`;
- `public/config.js`, `wrangler*`, `package*.json`;
- a tesztek.

Ezekbe a jóváhagyott tervet a fejlesztő agent építi be.

---

## 4. Fájlnév, formátum, méret

- **Fájlnév:** kisbetű, ékezet nélkül, kötőjellel, tartalomra utalva. Például: `sarkadi-sandor-tai-chi-kert.webp`, `tai-chi-03-teljes.webp`. Nem jó: `IMG_2034.jpg`, `végleges_ÚJ (2).png`.
- **Formátum:** fotó `.webp`, körülbelül 80-as minőséggel. Átlátszó grafikánál `.webp` vagy `.png`, vonalas jelképnél `.svg`. Böngészőfül-ikon `.png`.
- **Méretek** (a meglévő oldal ezeket használja):

| Szerep | Javasolt méret | Példa a tárolóban |
|---|---|---|
| Teljes szélességű háttér (lombkorona, nyitás) | 1600–2000 px széles | `public/images/lombkorona-hatter.webp` |
| Álló fotó (portré, kerti Tai Chi) | 1100–1200 × 1400 px (4:5) | `taichi/sarkadi-sandor-tai-chi-kert-egyseges.webp` |
| Képsor bélyegkép + nagy nézet párban | 480 × 600 és 720 × 1280, `-teljes` utótaggal | `taichi/mozdulatsor/tai-chi-01.webp`, `…-01-teljes.webp` |
| Könyvborító | 520 × 780 | `konyvek/…` |
| Megosztási kép | 1200 × 630 | |
| Pecsét, jelkép | 400–640 px, átlátszó háttér | `taichi/pecset/` |

- Egy kép lehetőleg 300 KB alatt legyen, háttérkép 400 KB alatt.
- **Minden képhez** írd a README-be: ki készítette, van-e engedély az arcokra, és a magyar képleírást (alt). Idegen kép csak forrásjelöléssel: a telefonlámpa például Johnny Briggs, Unsplash.

---

## 5. Arculat — a kötött pontok

**Irány:** erdő, mélyzöld, fény, sok levegő. **Nem bézs, nem papírszín, nem általános „AI-dizájn”.** A földszínű, sablonos hatást Sándor kifejezetten unalmasnak tartja.

| Szerep | Szín |
|---|---|
| Háttér / lágy háttér | `#eef5ef` / `#e3eee5` |
| Szöveg / tompa szöveg | `#203e32` / `#516c5c` |
| Fő zöld | `#305b40` |
| Mély sáv | `#173e31`, legsötétebb `#0c2c1d` |
| A négy kapu saját mélyzöldje | Tai Chi `#173e31`, Életutak `#3b4d29`, Zarándoklat `#164c49`, Fák Bölcsessége `#285333` |
| **Okker — csak a fő cselekvés** (fő gomb, kiemelő ecsetvonás) / rajta a szöveg | `#d9a441` / `#1d3426` |
| Pecsétvörös (csak a pecsétek saját tusa) | kb. `#ba2a16`, nem színezzük át |

- **Betűk:**
  - címek: Lora 500;
  - szöveg: Source Sans 3, alapméret 18 px;
  - idézet, mottó: Cormorant Garamond 300, dőlt.
- **Motívumok:**
  - kézzel húzott okker ecsetvonás-aláhúzás;
  - vékony vonalas jelképek: levél (Tai Chi), ösvény (Életutak), nap (Zarándoklat), fa (Fák Bölcsessége).
- **Négy kapu:**
  - nyugalomban halvány, középre húzott vízjel;
  - rámutatáskor a kapu saját mélyzöldje, fehér szöveg, erősebb jelkép, enyhe emelkedés.
- **Tai Chi jelkép:** a két pecsét. 中軸 = Tengely, 節奏 = Tempó, és a kettő közös pecsétje. Leírás: `agy/forrasok/pecset/README.md`.
- **Akadálymentesség:**
  - kontraszt legalább 4,5:1, vízjel fölött is;
  - érintési felület legalább 44–48 px;
  - látható fókusz;
  - csökkentett mozgásnál nincs animáció;
  - kétszeres szövegnagyításnál is olvasható;
  - 390 px-en nincs vízszintes görgetés.

---

## 6. Szöveg

- Csak Sándor meglévő vagy jóváhagyott szövegét használd. Szöveges forrás: a mostani `index.html` és `tai-chi/index.html`, valamint `agy/weboldal/fooldal-szoveg.md` és `agy/ajanlatok/taichi/landing-szoveg.md`.
- Ha a terv új feliratot kíván (cím, gomb, képaláírás), **a README-ben külön sorold fel** jóváhagyásra. Hiányzó adat helyén sárga `[helyfoglaló]` áll, nem kitalált érték.
- **Rögzített pontok:**
  - Tai Chi, soha nem „Thai”;
  - nincs gyógyító ígéret, kitalált szám, idézet vagy sürgetés;
  - a Fák Bölcsessége anyagaiban: Molnár Szilvia és Sarkadi Sándor, a nő neve elöl;
  - a lenyitható rész felirata „Rólam”;
  - a videó alá nem kerül magyarázó sor, fölötte lesz egy felhívó sor;
  - valódi link nélkül nincs lejátszógomb.
- A teljes nyelvi szabályzat: `AGENTS.md` → „Nyelv és szöveg”, valamint `agy/kozos/markahang.md`.

---

## 7. Az átadási csomag — ellenőrzőlista

Egy terv akkor kész, ha a mappájában (`agy/weboldal/tervek/<téma>/`) ez megvan:

- [ ] **Egy önálló `.html`**, beágyazott képekkel és betűkkel. Internet nélkül is megnyílik, Sándor egy az egyben továbbadhatja.
- [ ] **Képernyőkép** asztali (1440 px) és mobil (390 px) nézetben, a fő szakaszokról kivágva is.
- [ ] **Saját magad megnézted:** nincs kilógás, szétszakadt szám („1 000” nem törő szóközzel), rossz sortörés vagy levágott fej.
- [ ] **`README.md`** ezzel a szerkezettel:

```markdown
# <Téma> — vizuális terv
Készült: <dátum>, <név>. Állapot: terv, jóváhagyásra vár. Nem éles.
## Mi ez
## Mi változik a mostanihoz képest
## Új szöveg, jóváhagyásra
## Képek és forrásuk (ki készítette, engedély, alt)
## Beépítéshez (melyik oldal, melyik szakasz, mely fájlok kellenek a public/images alól)
```

- [ ] A weboldalra szánt képek optimalizálva a `public/images/<oldal>/` alatt, az eredetiek az `agy/forrasok/<téma>/` alatt.
- [ ] Rövid átadás az `agy/atadas/` mappában a fejlesztő agentnek.

---

## 8. Hogyan jut el a terv az élő oldalra

1. Elkészíted a tervet és a csomagot (7. pont), feltöltöd a `site/csendes-konyv` ágra.
2. Sándor megnézi a HTML-t és a képeket, és jóváhagyja vagy módosítást kér.
3. A jóváhagyás után a fejlesztő agent beépíti a kódba, teszteli 390 és 1440 px-en, és képernyőképet küld Sándornak.
4. Élesítés csak külön szerzői jóváhagyással történik. Egy GitHub-feltöltés **önmagában nem jelent élesítést**.

Ha nincs GitHub-hozzáférésed: a csomagot ugyanebben a mappaszerkezetben, zip-ben küldd el Sándornak, és egy agent teszi fel.

---

## 9. Most nyitott vizuális feladatok

| Feladat | Állapot | Hol |
|---|---|---|
| Tai Chi-oldal a pecsétekkel | Terv kész, jóváhagyásra vár | `agy/weboldal/tervek/tai-chi-pecsetes/` |
| Videóblokk (YouTube fekvő, reels álló), borítóképpel, a látogató indítja, fölötte felhívó sor | Akkor kell, amikor lesz valódi link | Főoldal és Tai Chi |
| Tai Chi képsor nagy nézete | Megvan a bélyegkép és a `-teljes` pár | `public/images/taichi/mozdulatsor/` |
| Portré | A nyitóportré korábban átmeneti volt; Sándornál ellenőrizd, aktuális-e még az új fotó | `public/images/sarkadi-sandor-arc.webp` |
| Életutak találkozása | **Nem feladat**, külön ágon él | — |

---

## 10. Hol találsz többet

- `AGENTS.md`: a közös szabályok.
- `agy/kozos/egyuttmukodes-a-szerzovel.md`: hogyan dolgozz Sándorral.
- `agy/dontesnaplo.md`: a döntések, a legfrissebb a fájl végén.
- `agy/munkamenet-es-allapot.md`: mi készült el, mi a következő lépés.
- `agy/weboldal/claude-design-brief.md`: a november 13-i részletes tervezői brief, történeti, de a hangra és a célközönségre ma is érvényes.
