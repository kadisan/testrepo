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
[ ] V5 Node tesztek önálló futtatása.
[ ] Desktop és mobil teljes böngészős ellenőrzés (képernyőképek, konzol).
[ ] Vizuális QA Claude Design / szerző.
[ ] Benedek tartalmi ellenőrzés.
[ ] Valódi fogadó kódja és szerveroldali tesztek.
[ ] Tulajdonosi konfiguráció, külön Google munkalap és e-mail próba.
[ ] Adatkezelés, aktuális órarend és portré jóváhagyása.
[ ] Életutak regresszió, élesítés külön jóváhagyása.
