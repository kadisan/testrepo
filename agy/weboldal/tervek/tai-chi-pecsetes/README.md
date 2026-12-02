# Tai Chi-oldal — pecsétes vizuális terv

Készült: 2026-12-02, Claude (Claude Design-munkamenet). Állapot: **terv, szerzői jóváhagyásra vár. Nem éles, nincs beépítve.**

> **Színei elavultak (2026-12-02 késő délután):** a szerző a Tai Chi-aloldalon feloldotta a kötelező zöldet. Az új kiindulópont a törtfehér papír, a tusfekete, a ködszürke és a cinóbervörös (lásd `agy/weboldal/vizualis-munka-brief.md`). Ebből a tervből a szerkezet, a sorrend, a képnéző, a szerda-választó és a pecsétek elhelyezése vehető át; a zöld sávok nem.

## Mi ez

`tai-chi-pecsetes.html` — a `/tai-chi/` („Tengely és tempó”) oldal újrarajzolt változata egyetlen önálló HTML-fájlban, a képek és a betűk beágyazva. Böngészőben megnyílik, és a szerző a Claude Designnak is ezt adja oda. A képnéző és a szerda-választó működik, az űrlap nem küld adatot.

Képek a fontos részekről: `nyitas-asztali.webp`, `tengely-es-tempo-szakasz.webp`.

## Forrás és korlát

A szöveg és a képek a november 13-i referencia-pillanatképből származnak (a `site/chatgpt-figyelemvezetes` ág akkori Tai Chi-oldala). A munkamenet nem érte el az élő oldalt. **Beépítéskor a szöveg forrása a mostani `tai-chi/index.html`**, ebből a tervből csak a szerkezetet, a ritmust és a vizuális elemeket kell átvenni. A kapcsolati cím már a jelenlegi: melletted@sarkadisandor.hu.

## Mi változik a jelenlegi oldalhoz képest

1. **Nyitás:** sötét lombkorona, nagy, vékony „TAI CHI” felirat, mellette a közös pecsét (中軸 節奏), alatta „Tengely és tempó” okker ecsetvonással. Jobbra a kerti, egylábas mozdulat fotója. Alatta a három fő adat és az okker „Jelzem, hogy jövök” gomb.
2. **Sorrend:**
   - nyitás;
   - „Ismerős? / Egész nap ülsz, és a tested szól” a két külön pecséttel;
   - három alapelv;
   - hat termi fotó mélyzöld sávban;
   - az óra menete;
   - a próbaalkalom és a tudnivalók egy blokkban;
   - a tanár;
   - tanulási út;
   - „Öt perc reggel”;
   - GYIK;
   - jelzés;
   - „Máshol is együtt járhatunk”.
3. **Ritmus:** világos, sötét és lágy zöld sávok váltakoznak; a lombkorona kétszer jelenik meg (nyitás, „Öt perc reggel”).
4. **Képnéző:** a hat termi fotó helyben nyílik nagyban (`<dialog>`), nyilakkal és billentyűvel lapozható. Mobilon a képsor oldalra húzható.
5. **Szerda-választó:** a dátummező a következő szerdát ajánlja fel, és kiírja: „december 2., szerda · 10:00–11:30”.
6. **Tanár:** a hosszabb bemutatkozás a lenyitható „Rólam” rész alá kerül.
7. **„Máshol is együtt járhatunk”:** a három kártya ugyanúgy mélyzöldre vált rámutatáskor, mint a főoldal kapui, külön jelölés nélkül.
8. **Akadálymentesség:** fókuszkeret, csökkentett mozgásnál nincs animáció, a számokban nem törő szóköz.

## Új szöveg, jóváhagyásra

- A két pecsét alatt: „中軸 · zhōngzhóu” és „節奏 · jiézòu”.

Kihagyva: az „Ez még előnézet, az űrlap nem küld adatot” sor, és a videó (nincs még valódi link).

## Beépítéshez

- Pecsétfájlok: `public/images/taichi/pecset/` (lásd `agy/forrasok/pecset/README.md`).
- A terv CSS-e a HTML `<style>` blokkjában van, szakaszonként megjegyzéssel (`/* tengely és tempó */`, `/* képsor */` stb.). A meglévő Tai Chi-stílusokba szakaszonként érdemes átvenni, nem egyben.
- A képnéző és a szerda-választó JavaScriptje a fájl végén van, függőség nélkül.
