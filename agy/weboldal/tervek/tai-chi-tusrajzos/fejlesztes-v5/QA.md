# QA – v5
2026-12-07 · ellenőrzési napló

Kiindulás: v4 16/16 függvényteszt a [korábbi jegyzőkönyvben](../jelentkezes-teszt-2026-12-07.md). V5 forrásrefaktor: a validációs függvények és CSS változatlanul kerültek külön fájlba (export hozzáadása). A 16 teszt újrafuttatható Node alatt. A tényleges v5 böngészős futtatás és valódi fogadó nem igazolt.

## Claude Design ellenőrzése
- 320, 390, 768, 1440 px, 200% zoom; nincs vízszintes kilógás.
- A két HTML kapcsolódási szakasza egyezik; ugyanazt a CSS/JS-t használja.
- Egy hullámhegy és egy hullámvölgy, íves szálas Jövök gomb, eredeti SVG és szöveg megmarad.
- Két kiemelt történet, a lenyíló névsor nyitható/zárható billentyűzettel és koppintással.
- Jövök megnyit, Kesztyűgyár/Máshol kiválasztása csak saját mezőit mutatja.
- Név és egy elérhetőség kötelező, üzenet nélkül is lehet próbát küldeni. Hibánál látható státusz, fókusz a hibás mezőn.
- Kontraszt, fókuszjel, legalább 44 px érintési cél ahol lehetséges, reduced-motion.
- Képernyőolvasó: label, legend, státusz, aria-expanded, SVG dekoráció elrejtve.
- A tesztüzemi jelzés végig látszik, nincsenek valódi hálózati adatküldések.

## Kiadási kapuk
[x] V5 Node tesztek önálló futtatása — 2026-12-07, Claude: `node --test join-core.test.mjs tai-chi-api.test.mjs` 33/33 sikeres (Node 22).
[x] Desktop és mobil teljes böngészős ellenőrzés (képernyőképek, konzol) — 2026-12-07, Claude, Chrome: index.html, kapcsolodas.html és az önálló fájl 320/390/768/1440 px-en; nincs vízszintes kilógás, konzolhiba csak a hiányzó favicon (404) a helyi kiszolgálón.
[~] Vizuális QA Claude Design / szerző — Claude-rész kész (v5.1 réteg, lásd README; a betűcsere visszavonva); szerzői jóváhagyás hátra.
[ ] Benedek tartalmi ellenőrzés.
[ ] Valódi fogadó kódja és szerveroldali tesztek.
[ ] Tulajdonosi konfiguráció, külön Google munkalap és e-mail próba.
[ ] Adatkezelés, aktuális órarend és portré jóváhagyása.
[ ] Életutak regresszió, élesítés külön jóváhagyása.

## 2026-12-07 · Claude Design ellenőrzési eredmények
- Lenyíló névsor billentyűzettel (Enter) nyílik és zárul; a Jövök megnyitja az űrlapot, a helyszínválasztás csak a saját mezőket mutatja.
- Üres beküldésnél a hibák listája látszik, a fókusz az első hibás mezőre kerül; kitöltve a szimulált beérkezés megjelenik, valódi hálózati küldés nincs.
- Kontraszt papíron: halvány szöveg 5,84:1, cinóber szám 6,31:1, fehér a Jövök ecseten 6,12:1, fehér a beküldő gombon 6,99:1.
- Érintési célok: minden link és gomb legalább 44 px; a 20 px-es rádió- és jelölőnégyzetek a teljes, kattintható címkén belül vannak.
- Képernyőolvasó-ellenőrzés valódi felolvasóval nem történt.
