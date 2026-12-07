# Tengely és tempó — TELJES VIZUÁLIS ÁTADÁS Claude Designnak

2026-12-07 · ChatGPT · a szerző korrekciója alapján. Kizárólag dizájn, nem alkalmazásfejlesztés, nem élesítés.

**Elsőként ezt nyisd meg: [index.html](index.html).** A mappát a közös site/csendes-konyv ágról egyben töltsd le/klónozd; a mappából python3 -m http.server 8765, majd http://localhost:8765/index.html. Asztali és 390 px telefonos nézet választható. A vizuális egységek önálló HTML-dokumentumok, eredeti beágyazott grafikával, közös görgethető előnézetben. A keretek csak a már elfogadott prototípusok CSS-ének elszigetelésére szolgálnak; nem az éles honlap architektúrája.

## Mappastruktúra és sorrend

| Fájl | Vizuális tartalom és állapot |
|---|---|
| index.html | Az egész aktív vizuális út, egységes egy hullámhegy + egy hullámvölgy átmenetekkel; lábléc vázlat |
| 01-hero-C-visszahuzas.html | C galéria, fejléc, bal oldalon cím, jobbra sapkás, szemüveges oktató, Kapd el a madár tollát visszahúzó mozdulata, Jövök ecsetgomb, Rólam, óraadatok |
| 02-hat-kapu.html | Elfogadott 3×2 eredeti tusrajz, v2 aktív/halvány/hover állapot és kibomló válasz |
| 03-harom-kincs.html | Jóváhagyott v3 eredeti Jing/Qi/Shen képek és visszafogott hover/fókusz/érintés |
| 04-06-zaroblokkok.html | Hová juthatsz el? D; Akik formálták az utamat (Sápi Ádám, Niklaus Brantschen, lenyitható névsor); Találkozzunk a gyakorlásban, Jövök, két helyszín, vizuális űrlap |
| referencia/hero-C-visszahuzas-eredeti.png | Változatlan teljes felbontású eredeti C látványterv |
| referencia/hero-visszahuzas.webp | Ellenőrzött webes kivágat a hero alakjából |
| referencia/hero-01-eredeti.html | A korábbi eredeti háromkompozíciós hero HTML, visszaállítási és tipográfiai referencia; nem a legfrissebb póz |
| parkoltatva/irasaim-fonix-proba-v3.html | Az eredeti főnix-áttűnéses, Olvass bele HTML; csak vizuális referencia, nem aktív oldalblokk |
| STRUKTURA.md | Aktuális teljes oldaltérkép, parkoltatás és függő döntések |

A videótár parkol. A mozgás íve a szerző 2026-12-07-i utasítása szerint nem része ennek a vizuális átadásnak; nem szerepel sem előnézeti blokként, sem képsor vagy videóként. Az Öt perc reggel már meglévő feliratkozási ajándékot nem töröljük; új, jóváhagyott tusrajzos önálló látványterve és végső elhelyezése még nyitott. Nem keverendő össze a parkoltatott fizetős videótárral.

## Hero — a keresett konkrét kép

Forrás: a 2026-12-04-i beszélgetésben létrejött tengely_és_tempó_tai_chi_mozdulat.png, 1672×941, gen ID 51b4f68f-153e-497a-9c11-3db9f55720c1. Nem a korábbi kinyújtott karú változat és nem a december 7-i új kapcsolódási portré. Az eredeti képből kivágott, átméretezett 440×342 WebP (minőség 36; Git blob f2e9872351664a292ad2d3ce798e43248615c996, a helyi kivágat hashével egyező) be van ágyazva az 01 HTML-be; nem újragenerálás. A [teljes eredeti PNG](referencia/hero-C-visszahuzas-eredeti.png) és a [külön webes kivágat](referencia/hero-visszahuzas.webp) egyaránt a repóban van. Az eredeti PNG 2 037 043 bájt; Git blob SHA: 0fc8af9428bc93678cd2dd3068a6fc36beb4e54f, az eredeti fájl bájtjaival egyező. A forrás egész kompozíciója a C referencia alapján rekonstruált, a régebbi eredeti HTML-ből, nem a raszteres kép pixelpontos átmásolása. A pontos mozdulat, a valós arcvonások és a nagy felbontású webkép külön szerzői ellenőrzés/finalizálás. Az oktató bal keze elöl tenyérrel lefelé, könyök lefelé, alkar emelkedő, jobb kéz a csípő felé tenyérrel felfelé. A cím és gomb élő szöveg; a gomb az új szerzői döntés szerint Jövök.

## Megőrzendő vizuális ABC

Papír #F7F3EA, tus #292824, cinóber #BA2A16, ritka kiegészítő halványzöld. Eredeti pecsét, eredeti hat tusrajz és három kincs. C levegős, galériaszerű elrendezés, D egyhasábos olvasási ritmus. Minden fő blokk között egyetlen, finom, vízszintes hullámhegy és hullámvölgy, nem egyenes vonal. Jövök és a Beküldés vizuális gombjai szálas, íves ecsetfoltok, nem szabályos dobozok. Ne készíts új portrét, új grafikát, névsort, szöveget vagy szolgáltatásstruktúrát önállóan. A felismerhető, valós fénykép alapú arcgrafika a szerző külön teendője. A konkrét fontok (Georgia/system-ui a prototípusokban; Lora/Source Sans 3/Cormorant a régi briefben) nem véglegesítettek. Ne cseréld a szín- vagy képi rendszert sablonos rizspapírra, sötét kékre, új díszítőelemekre.

A hat kapu hat belépési pont egy gyakorlási útba; a főoldal négy lábának rendszere nem módosítható. A mesterek két személyes története és teljes lenyitható névsora marad. A Kesztyűgyár vagy Máshol választás, név + egy elérhetőség, opcionális üzenet, beküldés a jóváhagyott vizuális szerkezet. A kapcsolódási űrlap itt csak megjelenítés és helyi állapotváltás; a fogadói logika szándékosan nincs átadva.

## QA és együttműködés

Claude Design vizuális feladata: ellenőrizd a nyitást, képi ritmust, térközöket, színt, kontrasztot, betűket, 320/390/768/1440 px, 200% zoom, fókusz, touch, reduced motion. A teljes görgethető oldal és az önálló blokkok együtt értékelendők. Bármely javasolt eltérést külön HTML-változatban, előtte/utána képpel és rövid indoklással mutass be; jóváhagyott elemhez ne nyúlj szerzői engedély nélkül. A repó előző változatai megőrizve. Benedek tartalmi ellenőrzése külön, ChatGPT adatfogadási fejlesztése külön v5 mappában, a designernek nem feladata. A munkacsomag nem módosítja a tai-chi/index.html-t, src-t vagy az éles oldalt. A mappa fájljai visszaolvasással ellenőrizve, a mostani teljes összefűzés böngészős pixel- és mobiltesztje még nyitott. Az óraadatok aktualitása ellenőrizendő. A vizuális kompozíciókat forrásként őrizzük, nem publikáljuk automatikusan.
