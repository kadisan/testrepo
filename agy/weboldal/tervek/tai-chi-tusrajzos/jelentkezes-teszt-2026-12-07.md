# Jelentkezés — v4 tesztjegyzőkönyv

2026-12-07 · szimulált fogadás, nem élesítés

[Összefűzött v4 HTML](osszefuzott-elonezet-2026-12-07-v4.html), commit f270ffa8209ac6bb9839010d27df4915394932f5.

Szerzői követelmény: Jövök → Kesztyűgyár vagy Máshol → név, egy elérhetőség (e-mail vagy telefon), opcionális üzenet, beküldés. Az ág szerinti dátum/helyszín és adatkezelési jelölés is ellenőrzendő. A jelen v4 nem küld hálózati kérést és nem ment személyes adatot. A fogadó csak memóriában szimulált. Kitalált tesztadatok.

## Futtatott JavaScript-függvénytesztek

- PASS — Kesztyűgyár, e-mail, üres üzenet
- PASS — Máshol, telefon, üzenet
- PASS — Helyszín nélkül elutasít
- PASS — Név nélkül elutasít
- PASS — Elérhetőség nélkül elutasít
- PASS — Hibás elérhetőség elutasítva
- PASS — Nem szerdai dátum elutasítva
- PASS — Múltbeli szerda elutasítva
- PASS — Máshol helyszín nélkül elutasít
- PASS — Hozzájárulás nélkül elutasít
- PASS — Másik ág rejtett dátuma nem kerül rekordba
- PASS — Opcionális üzenet üresen megmarad
- PASS — Szimulált fogadó siker
- PASS — Szimulált fogadó hiba nem ad sikert
- PASS — Nem mentett válasz nem siker
- PASS — Hosszú üzenet elutasítva

Összesen: 16/16 sikeres. A teszt közvetlenül a HTML-be illesztett validációs és fogadási függvényeket futtatta; nem teljes böngészős vagy éles integrációs teszt. A fájl visszaolvasása azonos.

## Valós bekötés nyitott

A public/config.js szerint a korábbi Google-űrlap-átadás formEnabled=false. A src/callback-api.js meglévő Életutak fogadója kötelező telefonszámot vár, és nem tartalmaz Tai Chi helyszín/dátum/e-mail mezőket. Az e-mailes alternatíva és a két ág így nem köthető rá változtatás nélkül. A fogadó és Google-munkalap adatmodelljének bővítése, végleges adatkezelés, tényleges próbaküldés és postaládabeli visszaigazolás még szükséges. Az éles oldal, a meglévő fogadó és a Google-táblázat változatlan.
