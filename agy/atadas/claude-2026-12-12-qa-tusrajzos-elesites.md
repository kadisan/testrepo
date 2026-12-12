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
