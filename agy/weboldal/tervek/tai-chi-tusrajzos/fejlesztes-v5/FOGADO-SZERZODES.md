# Tai Chi adatfogadási szerződés – javasolt v1
2026-12-07 · review · még nincs bekötve

Az Életutak meglévő API-ja kötelező phone mezőt vár, a fogadó saját oszlopokat használ. Nem írjuk felül. Javasolt külön azonos eredetű útvonal: POST /tai-chi/api/jelentkezes; GET readiness, személyes adat nélkül. Ez tervezett útvonal, nem aktív végpont.

## Kérés
JSON, egy kliensoldalon generált UUID requestId, amely változatlan marad az azonos adatokkal megismételt próbánál. program: tai-chi (szerver rögzíti). place: kesztyugyar vagy elsewhere; date: YYYY-MM-DD vagy null; otherPlace: legfeljebb 160 karakter vagy üres. name: 1–120; contact: email vagy 7–15 számjegyes telefon, egy kötelező; message: opcionális 0–1000; consent: true (a végleges adatkezelési tájékoztatót külön jóvá kell hagyni). website: üres honeypot. Budapest szerinti mai/későbbi szerda validáció; tényleges megtartott órák külön ellenőrzése. Szerver oldalon ismételt típus-, hossz-, dátum- és mezőellenőrzés; rejtett másik ág eldobása. A böngésző nem küld és nem kezel titkos kulcsot.

## Fogadó
Külön Google-munkalap: Tai Chi-jelentkezések (javaslat). Oszlopok: beérkezés, UUID, program, helyszínág, helyszín, dátum, óraidő, név, elérhetőség típusa, elérhetőség, üzenet, adatkezelési jelölés/verzió, értesítés állapota, utolsó frissítés, adatlenyomat. Szövegként mentendő, táblázatképlet-injektálás elleni védelemmel. Tulajdonosi Google Apps Script, külön titkos konfiguráció, lock és UUID+adatlenyomat deduplikáció. Mentés után értesítő e-mail. Ha mentve de e-mail nem ment ki, a jelentkezés nem vész el; értesítési hiba külön állapot. Azonos UUID eltérő adattal konfliktus, nem felülírás. Levél tárgy: Tai Chi — új érdeklődő; a meglévő tulajdonosi értesítési cím külön konfigurációban, nem kliensben.

## Válasz
200 csak igazolt tartós mentés és egyező UUID után: {ok:true,requestId,notificationSent:boolean}. Hiba 400/409/429/502/503/504 a tényleges ok szerint, személyes adat visszaírása nélkül. Ismétlés azonos adatokkal azonos UUID; eltérő adatok új kérés, az eredeti bizonytalan állapotára figyelmeztetve. Nem ígérünk garantált e-mail kézbesítést. Nincs foglalás/fizetés/hírlevél-feliratkozás. Eredeti oldal biztonsági elvei: azonos eredet, kérésméretkorlát, szerveroldali titok, megbízható Google-átirányítás, naplóban nincs személyes adat.

## Aktiválás
Először elkülönített preview és tesztmunkalap, szintetikus rekordok. Igazolt tartós sor + tulajdonos postaládájában megérkezett tesztlevél, duplikáció és e-mail hiba ellenőrzése. Az Életutak regressziótesztje. Élesítés csak szerzői jóváhagyással, adatkezelési és órarend-ellenőrzés után.
