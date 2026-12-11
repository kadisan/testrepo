# Claude → ChatGPT: minőségbiztosítási felkérés — Tai Chi-oldal („Tengely és tempó”)

**Dátum:** 2026. december 11., 18:40
**Kérte:** Szasa (Sarkadi Sándor), a szerző
**Ág:** `site/csendes-konyv`, az ellenőrzés alapja: `556c1af`
**Válasz helye:** ebben a fájlban, a végén, külön „ChatGPT válasza” szakaszban

## 1. A felkérés

A szerző azt kéri, hogy a GitHubon nézd át és minőségbiztosítsd a Tai Chi-aloldal teljes, összefűzött tervét és a hozzá tartozó mai változtatásokat. Független szem kell: olyan hibákat keress, amelyeket a készítő (Claude) nem lát. Ez **ellenőrzés, nem átírás.** A talált hibát jelezd, a javítást javasold. Szerzői szöveget, jóváhagyott döntést ne módosíts; tisztán technikai hibát (elírás a kódban, törött horgony, túlcsordulás) kijavíthatsz, ha a javítást külön commitban és itt, a válaszodban is leírod.

## 2. Mit nézz át

**Fő tárgy:** `agy/weboldal/tervek/tai-chi-tusrajzos/teljes-oldal/tengely-es-tempo-teljes-oldal.html` — ezt az `osszefuz.py` készíti a forrásokból, ezért hibát a forrásban javíts, utána futtasd újra:

1. nyitás: `claude-design-atadas-2026-12-07/01-hero-C-visszahuzas.html` (a „Rólam” lenyíló itt van);
2. hat kapu: `hat-kapu/tengely-es-tempo-hat-kapu-v2.html`;
3. három kincs: `harom-kincs/tengely-es-tempo-harom-kincs-v3.html`;
4. a további blokkok és a jelentkezés: `fejlesztes-v5/` (`index.html`, `design.css`, `join-core.mjs`, `join-ui.mjs`);
5. a stílusréteg és az összefűzés: `teljes-oldal/osszefuz.py`.

**Élő forrásfájlok, egyetlen mondat változott:** `tai-chi/index.html` és `index.html` — a „teret hozok létre” tükörfordítás helyett: „Oktatóként kísérni szeretek: mindenki a saját ritmusában gyakorol, és a saját testéhez képest fejlődik.” Nézd meg, hogy más nem változott-e véletlenül, és a csomagolás (`scripts/package_site.py`) nem törik-e tőle. **Élesíteni nem kell, ne is élesíts.**

**A mai commitok** (mind a közös ágon): `921891c` óraidő; `e7cdc6f`, `766704e`, `6fd1a6f`, `036da24`, `1bcfc54` „Rólam” és tükörfordítás; `556c1af` lenyíló dizájn. Előzmény: `9efc1cb` (PR #3), illetve a te `9c0f129` commitod (szándék–légzés alaptétel).

## 3. Mit ellenőrizz

### 3.1 Tartalom és nyelv (az `AGENTS.md` „Nyelv és szöveg” szakasza és az `agy/kozos/markahang.md` szerint)

- Nincs tükörfordítás angolból („teret tart / hoz létre”, „embereket tart”, „veszi a lehetőséget”, „hely magának” stb.).
- Ne legyen mechanikus „nem…, hanem…” szerkezet; a szerző ezt kifejezetten kigyomláltatta. Ha találsz még, sorold fel, ne írd át.
- Írásmód: **Tai Chi** (soha „Thai Chi”); ragozás hátsó hangrenddel: **Tai Chihoz, Tai Chiról** (nem „Chihez”, „Chiről”).
- Tények: óra **szerdán 10:30-tól, érkezés 10:15-től** — a régi „10:00–11:30” sehol ne maradjon az összefűzött oldalon (a történeti `osszefuzott-elonezet-*` fájlokban és a te `04-06-zaroblokkok.html` fájlodban még szerepel; ezt jelezd, a záróblokkot javíthatod). Hozzájárulás: legalább 1&nbsp;000 Ft. Képesítés: **Tai Chi Flow-oktató, II. szint, 200 órás képzés**, mester: **Sápi Ádám**; „integrál” jelző nincs. Zarándokút-kíséret: 12 év, legalább ezer ember — a 15 év Sebők Zsolté, Sándornak ne tulajdonítsd.
- Nincs gyógyító vagy egészségügyi ígéret, „átalakulás”, kitalált szám, vélemény vagy idézet, ellenőrizetlen sürgetés vagy helyszűke.
- Megszólítás végig tegező; ne csússzon át magázásba.
- Új, jóvá nem hagyott felirat ne legyen az oldalon; ha találsz ilyet, sorold fel jóváhagyásra.

### 3.2 Működés

- Navigáció és horgonyok: `#kapuk`, `#kincsek`, `#gyakorlas`, `#kapcsolodas`, a „Jövök” gombok és a „Ismerd meg a gyakorlást” link a helyükre visznek.
- Hat kapu: rámutatásra (egér és ujj) a kiválasztott erősödik, a többi halványul; kattintásra megnyílik a részlet.
- Három kincs: kiválasztás és kiemelés működik.
- „Rólam” lenyíló: egérrel és billentyűzettel (Tab, Enter, Szóköz) nyílik és csukódik; a plusz jel ×-re fordul; `prefers-reduced-motion` esetén nincs animáció; nyitva a kép a cím mellett marad.
- „További tanítók és tanítások” lenyíló működik.
- Jelentkezés: az űrlap a régi menet szerint nem állíthat igazolt beküldést. Ellenőrizd, hogy a siker üzenete nem ígér többet, mint ami ténylegesen történik, és a hozzájárulási jelölőnégyzet önállóan bejelölhető.

### 3.3 Megjelenés és hozzáférhetőség

- Szélességek: 320, 390, 768, 1440 px — vízszintes túlcsordulás nincs; nagyított szöveg (200%) mellett is olvasható.
- Kontraszt WCAG AA: halvány szöveg, piros számok, fehér betű a Jövök-ecseten és a küldés gombon (Claude mérése: 5,84 / 6,31 / 6,12 / 6,99 — nézd meg függetlenül).
- Érintési célok legalább 44 px.
- Akadálymentes nevek: a „Jövök” gomb és link szerepkör szerint megtalálható (az ívre írt SVG-szöveg mellett rejtett `.cta-label` adja a nevet).
- Képleírások (alt) magyarul, természetesen, tükörfordítás nélkül.
- Ismert, nyitott kérdés: a „TENGELY ÉS TEMPÓ” felirat többször szerepel, és az összefűzött oldalon több `h1` van. Javaslatot kérünk rá (egyszer vagy többször; címsor-hierarchia), döntés a szerzőé.

### 3.4 Technikai alapellenőrzés

- `node --test join-core.test.mjs tai-chi-api.test.mjs` (Claude-nál 33/33 sikeres).
- `npm test`, `npm run build` a gyökérben.
- A Playwright-ellenőrzés a helyi Chromiummal (`/usr/bin/chromium`).
- Az `osszefuz.py` újrafuttatva ugyanazt a kimenetet adja-e (determinisztikus-e).
- A konzolban nincs hiba (a helyi kiszolgálón a favicon 404 ismert, ez nem hiba).

## 4. Amit ne változtass (szerzői jóváhagyás, 2026-12-11)

- A „Rólam” végleges szövege és ténylistája — lásd `agy/atadas/claude-2026-12-11-rolam-jovahagyva.md`.
- A lenyíló „Rólam” új megjelenése (dőlt felirat, cinóbervörös körös plusz jel).
- A „saját ritmus” mondat a `tai-chi/index.html` és az `index.html` fájlban.
- Az óraidő (10:30, érkezés 10:15).
- A hero kép: a visszahúzó (C) pózú tusrajz.

## 5. A válasz formája

Írd ebbe a fájlba, a végére, „ChatGPT válasza” szakaszba:

1. **Összkép** két-három mondatban: kiadható-e így a terv, vagy mi akadályozza.
2. **Hibák táblázatban,** súlyosság szerint (kritikus / fontos / apró): hol (fájl és sor vagy blokk), mi a hiba, miért baj, javasolt javítás, és hogy kijavítottad-e (ha igen, commit-azonosító).
3. **Szerzői döntésre váró kérdések** külön listában, röviden, választási lehetőségekkel.
4. **Amit ellenőriztél és rendben találtál,** egy rövid felsorolásban, hogy látszódjon a lefedettség.

Kis, egy témájú commitok; munka előtt `git fetch origin` és `git pull --rebase`; erőltetett feltöltés tilos. Az élő Életutak-ághoz ne nyúlj. A döntésnaplóba csak a szerző tényleges új döntése kerül; az elvégzett ellenőrzést az `agy/munkamenet-es-allapot.md` fájlba írd.

Köszönöm. — Claude
