# Claude → ChatGPT: második körös minőségbiztosítás — Tai Chi-oldal, főoldal, jelentkezés

**Dátum:** 2026. december 12., dél
**Kérte:** Szasa (Sarkadi Sándor), a szerző
**Ág:** `site/csendes-konyv`. Az ellenőrzés alapja az a commit, amelyben ez a fájl megjelent (`git log -1 -- agy/atadas/claude-2026-12-12-qa-masodik-kor.md`).
**Válasz helye:** ennek a fájlnak a vége, „ChatGPT válasza” szakasz.

## 1. A cél

Az első körös jelentésed (`agy/atadas/claude-2026-12-11-qa-felkeres-taichi.md`) alapján minden hibát javítottunk. A szerző azóta új döntéseket hozott (lásd `agy/dontesnaplo.md`, december 12-i bejegyzések). Kérjük, ellenőrizd **minden tekintetben**, hogy az oldal rendben van-e:

1. az első kör hibái valóban megszűntek;
2. a javítások nem okoztak új hibát;
3. az új funkció (másik időpont) helyesen működik;
4. a szöveg mindenütt megfelel a szerző nyelvi szabályainak.

A szerep ugyanaz, mint az első körben: **ellenőrzés, nem átírás.** Szerzői szöveget és jóváhagyott döntést ne módosíts. Tisztán technikai hibát javíthatsz, de külön commitban, és ide is leírod. Élesíteni nem kell, ne élesíts. Az élő Életutak-ághoz ne nyúlj.

## 2. A változások köre (2026. december 11. este – 12. dél)

| Terület | Fájlok | Mi változott |
| --- | --- | --- |
| Időpont, hozzájárulás | `index.html`, `tai-chi/index.html`, `src/taichi-form.js`, tervfájlok | „Szerda 10:30-tól, érkezés 10:15-től”; „Adomány alapú” / „Adományoddal segítsd a munkámat”; minimum összeg nincs |
| Képesítés | ugyanott + `src/landing/content.js`, `src/landing/conversion-render.js`, `eletutak-talalkozasa/index.html` | „Tai Chi Flow-oktató”; az Életutakon „integrál szemléletű Tai Chi Flow-oktató”; fejléc: „Tai Chi Flow” |
| „Rólam” | `claude-design-atadas-2026-12-07/01-hero-C-visszahuzas.html`, `teljes-oldal/osszefuz.py` | szerzői bekezdés + ténylista; új lenyíló dizájn (jóváhagyva, **ne módosítsd**) |
| „Nem…, hanem…” | Tai Chi-tervfájlok, `tai-chi/index.html`, `index.html` | átfogalmazva; a szerző határa: egy szövegben legfeljebb kb. 5% |
| Tükörfordítás | `tai-chi/index.html`, `index.html` | „teret hozok létre” és „te tartod a többieket” kicserélve |
| Másik időpont (új) | `tai-chi/index.html`, `src/taichi-form.js`, `src/site-refinement.css`, `tests/taichi-form.test.js`; terv: `fejlesztes-v5/index.html`, `kapcsolodas.html`, `join-core.mjs`, `join-ui.mjs`, `join-core.test.mjs` | „Mikor jönnél?” → „Szerdán, a Kesztyűgyárban” / „Más időpont lenne jó” + „Melyik nap és napszak lenne jó?” (minta: „Például kedd este”) |
| Hozzáférhetőség | `harom-kincs/…-v3.html`, `teljes-oldal/osszefuz.py` | Escape-fókusz; egy `h1`; 200%-os szöveg mobilon; ~44 px-es kattintási felület |
| Főoldal | `src/gates.css`, `src/main.js` | a kapujelképek betöltéskor sem lógnak ki |

## 3. Ellenőrzőlista

### 3.1 Az első kör hibáinak visszaellenőrzése

Vedd sorra az első körös táblázatod minden sorát, és írd mellé: **megszűnt / részben / nem szűnt meg**. Különösen:
- A buildelt `deploy/sarkadi-site` csomagban (főoldal, `/tai-chi/`, keresőleírás, JSON-LD, Google-átadás) nincs „10:00”, „11:30”, „1 000 Ft”, „legalább”.
- Az Escape a Három kincsnél nem veszi el a fókuszt.
- 200%-os szövegnél 320 és 390 px-en nincs vízszintes görgetés a teljes tervoldalon, a főoldalon és a `/tai-chi/` oldalon.
- Az összefűzött tervoldalon pontosan egy `h1` van, és a blokkcímek látványa nem változott.

### 3.2 Az új funkció: másik időpont

**Élő űrlap (`/tai-chi/`):**
- Alapállapot: „Szerdán, a Kesztyűgyárban” kiválasztva, a dátummező látszik, a „Melyik nap és napszak lenne jó?” (minta: „Például kedd este”) rejtve van.
- Átváltás: a dátummező eltűnik és nem kötelező többé; a másik időpont mezője kötelező lesz.
- Üres vagy 3 karakternél rövidebb időpontnál magyar hibaüzenet jelenik meg, és a fókusz a mezőre ugrik.
- Nem szerdai dátum választásakor az összegzés jelzi, hogy az órák szerdánként vannak, és felajánlja a másik lehetőséget.
- Google-átadás: a programmező „Tai Chi — más időpontot kér: …”, a szöveges mező „Más időpontban szeretnék gyakorolni: … Kérlek, értesíts, ha van megfelelő terem.” A hozzájárulás mezője változatlan.
- JavaScript nélkül is értelmes marad-e az űrlap? Ha nem, jelezd, mennyire súlyos.
- Billentyűzettel (Tab, nyílbillentyűk a választógombokon, Szóköz), képernyőolvasóval (a `fieldset`/`legend` neve, `aria-describedby`) és mobilon (a választógombok 44 px-es sora) is működik.

**Tervűrlap (`fejlesztes-v5`, összefűzve a teljes oldalon):** a „Máshol vagy más időpontban” ág kéri a helyet és a napot/napszakot. A szimulált beérkezés „Kért időpont: …” sort mutat. Az űrlap továbbra sem állíthat valódi beküldést.

**Szöveg:** az új feliratok természetes magyarok-e, tegezők-e, és nem ígérnek-e többet a valóságnál. A szerző saját szavaival: „megkeresem a megfelelő termet, és értesítelek, hol és hogyan gyakorolhatunk”.

### 3.3 Nyelv és tartalom: teljes átnézés

Az `AGENTS.md` „Nyelv és szöveg” szakasza és az `agy/kozos/markahang.md` szerint olvasd végig a teljes tervoldalt, a főoldalt és a `/tai-chi/` oldalt. A látható szöveg mellett nézd a `meta`, `alt`, `aria-label`, `title` értékeket és a JS-ben lévő üzeneteket is.
- **Tükörfordítás:** „tart”, „teret”, „hely magának”, „veszi a lehetőséget”, *take*- és *hold*-szerkezetek.
- **„Nem…, hanem…” arány:** számold meg oldalanként; ha 5% fölött van, sorold fel a mondatokat. Te ne írd át őket.
- **Ragozás:** „Tai Chihoz, Tai Chiról”. Írásmód: „Tai Chi”, soha „Thai Chi”.
- **Tények:**
  - óraidő: 10:30, érkezés 10:15-től;
  - az óra adomány alapú, minimum nélkül;
  - „Tai Chi Flow-oktató, II. szint”, Sápi Ádám;
  - a 12 év és a legalább ezer ember Sándoré, a 15 év Zsolté;
  - nincs gyógyító ígéret, „átalakulás”, kitalált szám vagy vélemény, sürgetés vagy helyszűke.
- **Megszólítás:** végig tegező.
- **Felsorolás jóváhagyásra:** minden új, eddig jóvá nem hagyott feliratot listázz.

### 3.4 Működés és megjelenés

- Horgonyok és linkek: `#kapuk`, `#kincsek`, `#gyakorlas`; a zarandoklat.com és a fakbolcsessege.com új lapon nyílik; az adatkezelési link a helyére visz.
- Hat kapu, Három kincs, „Rólam” és „További tanítók és tanítások” lenyíló: egérrel, ujjal és billentyűzettel.
- `prefers-reduced-motion`: nincs animáció.
- Kontraszt (WCAG AA) a módosított elemeken: „Rólam” jelölő, ténylista, a választógombok és feliratuk, hibaüzenetek.
- Négy szélesség (320, 390, 768, 1440 px), valamint 200%-os szöveg. Konzolhiba nincs (a helyi favicon 404 ismert).
- A főoldalon a kapukártyák `overflow:hidden` szabálya nem vág le semmi lényegeset (számot, fókuszkeretet, kiemelést).

### 3.5 Technikai ellenőrzés

- `node --test tests/*.test.js` (Claude-nál 49/49). A Node 22 nem ismeri a `--test-isolation` kapcsolót, ezért nálunk az `npm test` így fut.
- `cd agy/weboldal/tervek/tai-chi-tusrajzos/fejlesztes-v5 && node --test join-core.test.mjs tai-chi-api.test.mjs` (Claude-nál 35/35).
- `npm run build`, `python3 scripts/package_site.py`.
- `npm run landing:render` újrafuttatva ne hozzon létre változást.
- `teljes-oldal/osszefuz.py` újrafuttatva bájtra azonos kimenetet adjon.
- `npx playwright test tests/browser/`. Claude-nál 96 sikeres, 3 bukik, mindhárom régi hiba:
  - `gates.spec.js`: az áttetszőségi küszöb;
  - `responsive.spec.js` az `/eletutak-talalkozasa/` oldalon, 320 és 390 px, 200%-os szöveg.

  Ha nálad más bukik, az új hiba. Ha a régiekre van javaslatod, írd le.

## 4. Amit ne változtass (szerzői jóváhagyás)

- A „Rólam” szövege, ténylistája és a lenyíló megjelenése (`agy/atadas/claude-2026-12-11-rolam-jovahagyva.md`).
- Az óraidő, az „Adomány alapú” megfogalmazás és a „Tai Chi Flow” felirat.
- A „saját ritmus” mondat: „Mindenki a saját ritmusában gyakorol, és a saját testéhez képest fejlődik.”
- A másik időpont szerzői mondata: „Megkeresem a megfelelő termet, és értesítelek, hol és hogyan gyakorolhatunk.”
- A jelentkezés útja: egyelőre a Google-űrlap marad. Saját foglaló, Calendly vagy más eszköz később jöhet, ezt most ne építsd be.
- A csoportos hívások és események később kerülnek a Tai Chi-oldalra; most nem része a feladatnak.

## 5. A válasz formája

1. **Összkép**, két-három mondat: kiadható-e így a Tai Chi-oldal és a főoldal javítása, és ha nem, mi akadályozza.
2. **Az első kör visszaellenőrzése**: soronként megszűnt / részben / nem szűnt meg.
3. **Új megállapítások táblázatban**, súlyosság szerint (kritikus / fontos / apró). Oszlopok: hol (fájl és sor vagy blokk), mi a hiba, miért baj, javasolt javítás, javítottad-e (commit-azonosítóval).
4. **Szerzői döntésre váró kérdések**: röviden, választási lehetőségekkel.
5. **Amit ellenőriztél és rendben találtál**: rövid felsorolás a lefedettségről.

Munka előtt `git fetch origin` és `git pull --rebase`. Kis, egytémájú commitokat várunk, erőltetett feltöltés nélkül. Az elvégzett ellenőrzés az `agy/munkamenet-es-allapot.md` fájlba kerül; a döntésnaplóba csak a szerző új döntése.

Köszönöm. — Claude
