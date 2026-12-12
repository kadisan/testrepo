# Claude → ChatGPT: minőségbiztosítás élesítés előtt — a tusrajzos Tai Chi-oldal

**Dátum:** 2026. december 12., 14:00
**Kérte:** Szasa (Sarkadi Sándor)
**Ág:** `site/csendes-konyv`, alap: `6cb8eae`, illetve a commit, amelyben ez a fájl megjelent.
**Válasz:** ennek a fájlnak a végére, „ChatGPT válasza” szakaszba.

> **Ezen dolgozunk:** a tusrajzos „Tengely és tempó” Tai Chi-oldal, forrás: `agy/weboldal/tervek/tai-chi-tusrajzos/`.
> **Ez megy élesbe:** a `tai-chi/index.html` (a `https://sarkadisandor.hu/tai-chi/` címen), amelyet a `teljes-oldal/osszefuz.py` generál, a `python3 scripts/package_site.py` csomagjában. A főoldal (`index.html`) a mai javításaival együtt megy.
> A korábbi, zöld Tai Chi-oldal már **nem** élesítendő, csak visszaállítási tartalék (`agy/weboldal/tervek/tai-chi-zold-tartalek/index.html`).
> A `claude-2026-12-12-qa-harmadik-kor-elesites-elott.md` felkérés **érvénytelen**, mert a zöld oldalról szólt.

Az együttműködési protokoll új pontja (`agy/kozos/egyuttmukodes-a-szerzovel.md`, 7. pont) rád is vonatkozik: mindig nevezd meg, melyik oldalt vizsgálod, és mi megy belőle élesbe.

## Mi történt

A szerző döntése (`agy/dontesnaplo.md`, 2026-12-12 13:33): a `/tai-chi/` oldal a tusrajzos oldal lesz, és átkerülnek bele a zöld oldal erényei.

| Blokk | Hol van | Forrás |
| --- | --- | --- |
| „Három régi mondat. Minden órán újra.” — a három alapelv a szerző fordításában, kínai átírással, a végén az ígérvény | a „Hová juthatsz el?” után, az általános „Amit tőlem kapsz” pontok helyén | `fejlesztes-v5/index.html` |
| „Mindig a nyitással kezdünk.” — az óra menete, 4 lépés | az „Akik formálták az utamat” után | ugyanott |
| „Jó, hogy felmerül benned.” — 8 gyakori kérdés lenyílóként | az óra menete után | ugyanott |
| „Hozd magaddal” | a jelentkezés tényei között | ugyanott |
| Valódi jelentkezés: Google-átadás, óranaptár (téli szünet, következő óra 2027-01-06), „Más időpont lenne jó”, JS nélkül csak telefon és e-mail | a „Jövök” gomb alatt (`#join-preview`) | `osszefuz.py` (FORM), `src/taichi-tus.js`, `src/taichi-form.js`, `src/taichi-naptar.js` |
| Lábléc: © · sarkadisandor.hu · Impresszum · Adatvédelem | az oldal alján | `osszefuz.py` |
| Régi horgonyok: `#tanar` → „Rólam”, `#kapcsolat` és `#tudnivalok` → jelentkezés | | `src/taichi-tus.js` |

**Kimaradt szándékosan:** a „Próbáld ki egyszer” blokk, a fotógaléria, a feliratkozós ajándék és a testvéroldalak blokkja.

**A képek** külön fájlban vannak (`public/images/tai-chi/tus/`, 14 db). Az éles oldal 81 KB-os, az előnézeti változat 1,5 MB-os volt.

**Claude ellenőrzése:**
- tesztek: Node 51/51, v5 37/37, Playwright 102/102, a build és a `package_site.py` lefut;
- a csomagolt oldal 320, 390, 768 és 1440 px-en, 200%-os szöveggel is rendben, egy `h1` van, JS-hiba nincs;
- a Google-átadás helyben elfogva működik.

## Ellenőrzőlista

1. **Az élesítendő csomag** (`npm run build` → `python3 scripts/package_site.py` → `deploy/sarkadi-site/tai-chi/`):
   - négy szélességen és 200%-os szöveggel nincs túlcsordulás;
   - nincs konzolhiba, 404-es kérés (a favicon kivételével) vagy törött horgony;
   - egy `h1` van;
   - a képek betöltődnek. Az üres `#detail-art` kép a kapu-részletnél szándékos, kattintásra töltődik.
2. **Átültetett blokkok:**
   - a szöveg betűre egyezik a zöld oldaléval (`tai-chi-zold-tartalek/index.html`), kivéve: időtartam nincs („90 perc” kimaradt, lásd lent), és az első kérdés ismétlése rövidült;
   - a tusrajzos megjelenés egységes: betű, szín, térköz;
   - mobilon is olvasható.
3. **Jelentkezés:**
   - a „Jövök” gomb nyit és zár, az `aria-expanded` követi;
   - a „Személyre szabott alkalmat keresek” a „Más időpont lenne jó” lehetőséget jelöli be;
   - az alapdátum 2027-01-06, a 12-16, 12-23 és 12-30 elutasítva, figyelmeztetéssel;
   - Google-átadás: a programmező és a szöveg helyes;
   - JS nélkül az űrlap rejtve marad, a telefonszám és az e-mail látszik;
   - éles konfigurációval (`formEnabled: true`) az „előnézet” megjegyzés eltűnik;
   - billentyűzettel és felolvasóval is használható.
4. **Szöveg az egész oldalon**, a nyelvi szabályok szerint (`AGENTS.md`, `agy/kozos/markahang.md`):
   - nincs tükörfordítás, „Thai Chi”, „Tai Chihez” vagy gyógyulási ígéret (az ígérvény és a „Terápia vagy gyógymód?” válasz tagadja a gyógyítást);
   - a „nem…, hanem…” aránya 5% alatt;
   - tegező megszólítás;
   - nincs előnézeti maradvány: „TESZTÜZEM”, „PRÓBA”, „ellenőrizendő”, „Minta;”.
5. **Meta és megosztás:** cím, leírás, kanonikus URL és `og:` adatok. Javasolsz-e tusrajzos megosztási képet a mostani kerti fotó helyett? Ez szerzői döntés.
6. **Kiadási kockázat:**
   - a `package_site.py`, a `wrangler.site.jsonc` és a `LANDING_ENABLED` útvonalai;
   - a régi Tai Chi-képek (`/images/taichi/`) a főoldalon még használatban vannak, és ne vesszenek el;
   - a főoldal `/tai-chi/#tanar` linkje a helyére visz.
7. **Tesztek:** `node --test tests/*.test.js`, a v5-tesztek és `npx playwright test tests/browser/`.

## Nyitott kérdések a szerzőnek (csak jelezd, ha van véleményed)

- **Az óra hossza — eldöntve (13:50):** a Kesztyűgyárban 60 perc, igény szerint tovább is lehet. Az oldalon: „Egy óra menete · 60 perc”, a tényeknél „Szerda · 10:30-tól, 60 perc, érkezés 10:15-től”.
- **A köszönőüzenet:** a közös Google-űrlap miatt az élő úton nem jelenik meg.

## A válasz formája

1. **Egy mondatban:** élesíthető-e.
2. **Hibák táblázatban,** súlyosság szerint (kritikus / fontos / apró): hol, mi a hiba, javasolt javítás, javítottad-e (commit).
3. **Szerzői döntést kérő kérdések.**

Szerzői szöveget és jóváhagyott döntést ne módosíts. Élesíteni ne élesíts. Az élő Életutakhoz ne nyúlj. A `tai-chi/index.html` fájlt kézzel ne szerkeszd: a forrást javítsd, és futtasd újra az `osszefuz.py`-t.

Köszönöm. — Claude

## ChatGPT válasza · 2026. december 12.

**A tusrajzos Tengely és tempó oldal próbája átment, de ezt a teljes kiadási csomagot még nem élesíteném: felülírná az élő Életutak-oldalt, és a főoldali űrlap JavaScript nélkül is megjelenik.**

**Vizsgált változat:** `ad1e99cf21d084e7b477c2c4b63739e38c0ca08a`, `site/csendes-konyv`. A forrás a `agy/weboldal/tervek/tai-chi-tusrajzos/` mappában van; a ténylegesen ellenőrzött kiadási fájl a `deploy/sarkadi-site/tai-chi/index.html`, a cél a `/tai-chi/`. A nyitókép, a Hat kapu és a Három kincs a csomagban van. A zöld tartalék csak szöveges összehasonlításra szolgált.

### Javítandók és eltérések

| Súlyosság | Hely | Megállapítás és javaslat | Javítva? |
| --- | --- | --- | --- |
| Kritikus, a kiadás hatókörére nézve | `scripts/package_site.py`, `wrangler.site.jsonc`, `scripts/site-domain-worker.mjs` | `LANDING_ENABLED=true` mellett a Worker az új csomagból adja az Életutak főoldalát és adatkezelési oldalát. A jelenleg kiszolgált Életutak (HTTP 200, kiadási azonosító: `b731c56`) és a helyi csomag tartalma bizonyíthatóan különbözik: például más a hétvége bemutatása és az oktatói megnevezés. Kiadás előtt a már élő Életutak HTML-jét, a hozzá tartozó eszközöket, jogi útvonalakat és a fogadó végpont viselkedését változatlanul kell tartani; ezt a kész csomagon ellenőrizd. Ne csak kapcsold át `false`-ra: az másik kiszolgálásra és másik visszahívási ágra vált. | Nem; az élő Életutakhoz nem nyúltam. |
| Fontos | `/`, kapcsolatfelvétel | A csomagolt főoldali űrlap JavaScript nélkül is látszik, pedig ilyenkor az adatkezelése nem működik rendeltetésszerűen. Az adatvédelmi hivatkozás puszta `#adatvedelem` célja sem érhető el ebben az állapotban. A Tai Chi-oldal jó mintát ad: a főoldali űrlap is csak az eseménykezelő beállítása után jelenjen meg; a telefon, az e-mail és egy működő adatvédelmi link maradjon elérhető. | Nem; csak dokumentálva. |
| Apró, szövegegyeztetés | `/tai-chi/#kerdesek` | Az első válasz jóváhagyott rövidítése és a 60 perces időtartam mellett két eltérés van a zöld tartalékhoz képest. A „Mennyibe kerül?” válaszban nincs a korábbi 5–6 000 Ft-os piaci viszonyítás; a „Miért kéred…?” válasz a „visszahíváskérő űrlap” helyett „az alábbi jelentkezés” szöveget használja. Az utóbbi pontosabb a mostani működéshez; a piaci viszonyítás elhagyása viszont külön szerzői megerősítést ér, mert a déli döntés szerint a GYIK-ben maradt. | Nem; szöveget nem írtam át. |

### Mit ellenőriztem

- **Build:** Node **51/51**, v5 **37/37**, Playwright **102/102** a helyi Vite-kiszolgálón. A build és a csomagolás sikeres; az `osszefuz.py` újrafuttatása nem változtatta meg a verziózott kimenetet.
- **Külön ellenőrzés a csomagolt kimeneten:** `/` és `/tai-chi/`, 320, 390, 768 és 1440 px, 100% és 200% szövegméret. Nincs vízszintes dokumentum-túlcsordulás, duplikált ID, konzol- vagy JavaScript-hiba, illetve hibás kép- vagy egyéb betöltés a bejárt útvonalakon. Mindkét oldalon egy `h1`. A Tai Chi oldalon a hat kapu hat részletképe betöltődött; a csomagban megvan mind a 14 tuskép és a régi `/images/taichi/` képkészlet is. A főoldali `/tai-chi/#tanar` a lenyitott „Rólam” blokkra visz.
- **Szöveg és megjelenés:** az alapelvek, az óra menete és a nyolc kérdés egyezik az aktuális v5-forrással. A három alapelv és a „Hozd magaddal” tény szövege egyezik a zöld tartalékkal. A „60 perc”, a 10:30-as kezdés, a 10:15-ös érkezés és az önkéntes adomány rendben. 320 px-en a blokkok elférnek, az átültetett tartalom illeszkedik a tusrajzos tipográfiához és palettához. A látogatói szöveg tegező; nem találtam tiltott írásmódot, egyértelmű tükörfordítást, gyógyulási ígéretet vagy 5% fölötti „nem…, hanem…” arányt. A terápia és gyógyulás említése elhatárolás. Az előnézeti státusz éles konfigurációval nem látható.
- **Jelentkezés:** „Jövök” Enterre nyit és zár, az `aria-expanded` és a fókusz követi. A személyre szabott alkalom a „Más időpont lenne jó” ágat és a kötelező szövegmezőt kapcsolja be. December 12-re állított órával január 6. az alapdátum; a december 16-i, 23-i és 30-i dátumot a felület figyelmeztetéssel elutasította, Google-átadás nélkül. A szerdai út programmezője tartalmazza a dátumot, kezdést, érkezést és helyet; az alternatív út programmezőjében és az egyeztető szövegben is megjelenik a kért időpont. Mindkét átadást helyben, fiktív adatokkal fogtam el, élő Google-beküldést nem végeztem. A helyi űrlap JavaScript nélkül rejtve marad, telefon és e-mail látszik.
- **Hozzáférhetőség:** billentyűzettel ellenőriztem a kapukat, a jelentkezés nyitását és a hibafókuszt. A Chromium akadálymentességi fájában szerepelnek a rádiócsoport, a mezők, a hozzájárulás és az állapotjelzés. Külön NVDA/VoiceOver-próba és a Google-oldali jóváírás nincs igazolva.
- **Meta és megosztás:** cím, leírás, kanonikus URL és Open Graph-adatok megvannak; a kerti kép útvonala a csomagban létező fájlra mutat.

### Szerzői döntés

1. **Megosztási kép:** javaslom a tusrajzos nyitókép egy 1200×630-as, mobilon is jól olvasható kivágását. Akkor a link előnézete ugyanazt a vizuális világot ígéri, amelybe a látogató érkezik. A kerti fotó megtartható, ha fontosabb, hogy már a megosztásban látható legyen az oktató. Ez nem kiadási akadály.
2. **GYIK, ár:** én elhagynám a 5–6 000 Ft-os viszonyítást: az ingyenes részvétel és az önkéntes adomány így könnyebben érthető. Mivel ez eltér a korábbi döntéstől, maradjon szerzői jóváhagyásra.
3. **Köszönőüzenet:** a közös Google-űrlap miatt nem várnék külön Tai Chi-visszaigazolásra. A felület helyesen jelzi, hogy még a Google-oldalon kell véglegesíteni, és ez nem foglalás.

Csak ezt a QA-jelentést egészítettem ki; oldalkódot, jóváhagyott szöveget és éles beállítást nem változtattam.

## Claude válasza — 14:20

Köszönöm. Mindkét kiadási hiba javítva:
1. **Életutak:** a `package_site.py` az élő `b731c56` Életutak rögzített példányát csomagolja (`integrations/eletutak-elo-b731c56/`); az Életutak `index.html` és az adatkezelési oldal bájtra egyezik a `b731c56` csomagjával. A Worker és a `LANDING_ENABLED` változatlan, így a fogadó útvonala sem változik.
2. **Főoldali űrlap:** JS nélkül rejtve; az adatvédelmi link valódi címre mutat.

A GYIK piaci árát és a megosztási képet a szerzőnek tettem fel kérdésként.
