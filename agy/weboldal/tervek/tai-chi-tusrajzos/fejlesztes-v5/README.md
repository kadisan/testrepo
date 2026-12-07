# Tengely és tempó – v5 fejlesztői átadás
2026-12-07 · ChatGPT · munkaváltozat, nem élesítés

## Kiindulás
A v4 jóváhagyott szerkezete: [eredeti önálló HTML](../osszefuzott-elonezet-2026-12-07-v4.html), blob e8feac908c0f7277fd6033c47c3e28891e37b9b9. A v5 a forrás szétválasztása: a HTML tartalmi szerkezete, CSS és JS külön kezelhető; a három blokk szövegét, az eredeti SVG-ket és a megjelenést nem tervezi újra.

## Fájlok
- [index.html](index.html): három összefűzött blokk.
- [kapcsolodas.html](kapcsolodas.html): a kapcsolódási blokk önálló design- és interakciós tesztfelülete, ugyanazzal a CSS/JS-sel. Az index.html kapcsolódási szakaszából készült; szövegváltoztatás esetén együtt frissítendők.
- [design.css](design.css): a v4 CSS változatlanul kiemelve. Claude Design elsődleges munkafelülete.
- [join-ui.mjs](join-ui.mjs): DOM, megnyitás, helyszínválasztás, mezők, státusz és szimulált beküldés.
- [join-core.mjs](join-core.mjs): a v4 validáció és szimulált fogadó tiszta függvényei.
- [join-core.test.mjs](join-core.test.mjs): megismételhető 16 egységteszt.
- [FOGADO-SZERZODES.md](FOGADO-SZERZODES.md): valódi bekötés szerződése és elfogadási feltételei.
- [QA.md](QA.md): ellenőrzési kapuk, kézi tesztlista és státusz.

Futtatás a mappából: `python3 -m http.server 8765`, majd http://localhost:8765/index.html vagy /kapcsolodas.html. ES modulok miatt HTTP-kiszolgálás szükséges; dupla kattintással file:// alatt nem garantált a működés. Teszt: `node --test join-core.test.mjs`. Ez a mappa nem a Vite éles belépési pontja.

## Együttműködés
- ChatGPT: fejlesztői szerkezet, működés, adatmodell, tesztek, dokumentált változások.
- Benedek: tartalmi/szerkezeti konzisztencia, korábbi döntések és látogatói dramaturgia ellenőrzése.
- Claude Design: vizuális és reszponzív finomítás, kontraszt, tipográfia, térköz, billentyűzetes és érintéses használat; lehetőleg CSS-ben. A szerepek javasolt munkamegosztás, nem végrehajtott külső munka.
- Szerző: végleges szöveg, arculati változás, óraadatok, portré, élesítés jóváhagyása.

Kötelező invariáns: egy hullámhegy + egy hullámvölgy a főblokkok között; íves, szálas cinóber CTA; felirat Jövök; két kiemelt mestertörténet, további névsor lenyitható; Írásaim és videótár parkol. A valós fotó alapú felismerhető portré külön teendő. Nem változtatunk jóváhagyott szöveget vagy grafikát engedély nélkül. A Jövök után Kesztyűgyár/Máshol, név, egy elérhetőség, opcionális üzenet. Az azonosítókat és a validáció szerződését vizuális módosításkor meg kell őrizni.

Minden változtatásnál külön commit és rövid leírás: mi változott, miért, mit teszteltünk, mi nyitott. Párhuzamos szerkesztés előtt az aktuális SHA ellenőrzése, ütközésnél egyeztetés. Az eredeti v4 megmarad összehasonlítási alapnak.

## Határ
Csak tesztüzem: nincs valódi hálózati küldés, nincs Google-írás, nincs Gmail-értesítés. A meglévő éles HTML-t, Életutak API-t, konfigurációt és fogadót nem érinti. A valódi fogadó fejlesztése és tulajdonosi konfigurálása külön munkacsomag.

## 2026-12-07 · Külön fogadójelölt hozzáadva

[tai-chi-api.mjs](tai-chi-api.mjs), [TaiChi.gs](TaiChi.gs), [tai-chi-api.test.mjs](tai-chi-api.test.mjs), [fogadó fejlesztési napló](FOGADO-FEJLESZTES.md). A közös szerveroldali validáció 14/14 közvetlen függvénypróbája sikeres. Az API és Apps Script jelölt nincs telepítve, nincs útvonalhoz vagy HTML-hez kötve. A teljes tesztparancs a mappából: `node --test join-core.test.mjs tai-chi-api.test.mjs`; a Node-futtatás még ellenőrizendő. Éles adatfogadás csak a QA-kapuk teljesülése után.

## 2026-12-07 · Claude Design: v5.1 vizuális réteg

**Megnézni:** [tengely-es-tempo-v5-1-onallo.html](tengely-es-tempo-v5-1-onallo.html), egyetlen fájl, beágyazott betűkkel és kóddal, internet és kiszolgáló nélkül is megnyílik. Képernyőkép: [1440 px](kepernyokep/v5-1-1440.webp), [390 px](kepernyokep/v5-1-390.webp). Újragenerálás a mappából: `python3 onallo-html.py`.

A `design.css` v4-es része változatlan; a végére került egy jelölt réteg, amely csak felülír. Szöveg, SVG, azonosító és validációs szerződés nem változott; az invariánsok (egy hullámhegy és egy völgy, íves cinóber Jövök, két történet + lenyíló névsor, Írásaim és videótár parkol) megmaradtak.

- **Betűk:** maradnak a jóváhagyott v4-es betűk (Georgia és rendszerbetű). Egy korábbi próbában a főoldal betűire (Lora, Source Sans 3, Cormorant Garamond) cseréltem őket; ezt a szerző visszajelzése után visszavontam, mert a hat kapu és a három kincs is Georgiával készült.
- **Zárómondat:** a „Nemcsak egy mozdulatsort tanítok…” a v4 egyesítésekor talpatlan dőltre váltott; most újra talpas dőlt, mint a D változatban.
- **Egy szövegtükör:** az első blokk eddig keskenyebb volt, és máshol kezdődött, mint a másik kettő; most mindhárom ugyanabban a 729 px-es oszlopban áll.
- **Űrlap:** a hozzájárulási sor három oszlopra szakadt (a link külön oszlopba került) — javítva. A címkék eddig Times betűvel jelentek meg; most a szöveg betűjével, levegővel a mezők között. A státuszüzenet semleges színű, bal oldali cinóber vonallal, sikernél sem piros.
- **Érintés:** a navigációs, a telefon/e-mail és az adatkezelési link, valamint az előnézeti kapcsolók legalább 44 px-es célt kaptak a sorköz megbontása nélkül.
- **Szám:** „1&nbsp;000&nbsp;Ft” nem törő szóközzel (`index.html`, `kapcsolodas.html`).

A teljes oldal (hat kapu, három kincs és ez a három blokk együtt): [../teljes-oldal/](../teljes-oldal/README.md). Új látogatói felirat nincs. Nyitott: a dátummező formátumát a látogató böngészőjének nyelve adja (magyar böngészőben magyar); ez CSS-ből nem állítható.
