# Üzenet — Hátralevő grafikák: gyártási és QA-brief (2026-12-12)

**Kinek:** Claude és Sándor  
**Feladat:** [Érvényes lista](../../feladatok/2026-12-12-hatralevo-feladatok.md)  
**Státusz:** ELŐKÉSZÍTVE, GRAFIKAI KIVITELEZÉS NYITOTT. Ebben a munkamenetben a képgenerálás nem érhető el. Nem készült új PNG vagy WebP; egyik tételt sem szabad készre állítani. A jelen fájl gyártási segédlet, nem új szerzői döntés.

## 1. Elválasztók — első prioritás

Három önálló, vízszintes ecsetlenyomat. Mindhárom 2400×260 px (javasolt közös vászon), valódi alfa-háttér, szürke #292824 pigment változó fedettséggel, szöveg és vörös nélkül. A szabad szélek ne legyenek levágva. A hullám magassága a vászonhoz képest maradjon visszafogott, a fő tömeg középen, optikai súlypontja közel azonos magasságban. Ne legyen szabályos szinusz, dupla vektorvonal, szimmetria, mesterséges fröccsenés vagy egyenletes elmosás.

- A / tengely-es-tempo-elvalaszto-1.png: egyetlen nyugodt, csaknem vízszintes ecsethúzás; bal oldalon enyhe odatétel, középen nyomásváltozás, jobbra finom, több szálra bomló száraz kifutás.
- B / tengely-es-tempo-elvalaszto-2.png: egyetlen alacsony, enyhén emelkedő ív; a középső szakaszon apró irányváltás, az ecset hasán sötétebb pigment, a végén ritkuló párhuzamos szálak.
- C / tengely-es-tempo-elvalaszto-3.png: ritkább, szárazabb lenyomat; a fehér helyett átlátszó szálközi hézagok, helyenként megszakadó pigment, vékony elengedés. Ugyanahhoz az ecsethez tartozzon, ne más műfaj legyen.

Generálási instrukció (egy fájl / egy gesztus): isolated single grey Chinese ink dry-brush stroke, real pressure variation, individual separated bristle traces, irregular pigment deposit and naturally lifted tapered end, quiet horizontal movement, transparent background, no lettering, no decorative vector wave, no red, wide landscape strip. A fenti három mozdulatkaraktert külön-külön alkalmazzuk.

QA: valódi alfa, 2400 px vagy nagyobb szélesség, nincs papírhalo, nincs vágott ecsetvég; #F7F3EA háttéren desktop és mobil méretben is összevetni. Ha a natív generálás nem éri el a méretet, ne nevezd natívnak; a méretet és eljárást dokumentáld.

## 2–3. Mozdulatok — a referenciák vizuális ellenőrzése

Megnéztem az 1. jóváhagyott rajz WebP-példányát, illetve mindkét új póz eredeti kulcskockáját. A referencia:
- [Jóváhagyott 1. rajz](../2026-12-12-mozdulatkepek-kepek/mozdulatok/tengely-es-tempo-mozdulat-1-oldalra-lepes.png)
- [Nyitás – 13,75 mp](../../../mozdulat-referenciak/2026-12-12-video-3781/2-nyitas-kulcskocka.jpg)
- [Faállás – 18,5 mp](../../../mozdulat-referenciak/2026-12-12-video-3781/3-faallas-kulcskocka.jpg)

A jóváhagyott kép 1280×1600; a sapka teteje szemrevételezéssel kb. y=60, a talp kb. y=1500. A talajvonal és az anatómiai lépték legyen közös. A faállásban a térdhajlítás miatt a fej természetesen kissé lejjebb kerülhet; ezt ne kompenzáljuk a figura önkényes megnyújtásával. A három rajz közös talajvonala elsődleges. A fejmagasság-különbség pontos értéke szerzői vizuális ellenőrzésre vár.

**Közös generálási instrukció:** Create exactly one standalone full-body portrait ink-wash illustration, front view, 4:5, native at least 1280×1600. Use the approved first drawing exclusively for the person's facial identity, proportions, close-fitting thin beanie, subtle rimless glasses, dark beard with grey mainly at chin, loose rolled-sleeve dark top, loose trousers, shoes, warm neutral ink values, paper and broken ground stroke. Use the photograph only for anatomy and pose. Full feet visible, same anatomical scale and ground line as the approved drawing. No enso circle, seal, text, furniture, additional figures, collage or infographic. Keep the approved first artwork unchanged.

### 2. Nyitás
Fájlnév: tengely-es-tempo-mozdulat-2-nyitas.png (+ WebP).

Pose instruction: wide but not exaggerated parallel stance, both feet grounded, knees softly flexed; torso vertical and relaxed, shoulders dropped. Both arms rise forward toward shoulder height; wrists lead, fingers and hands drape loosely down, elbows lower than wrists, natural foreshortening from the front. Preserve the subtle left/right difference visible in the photo instead of inventing perfect mirror symmetry. No pushing palms, fists, claw-like tension or raised shoulders.

A kulcskockán a néző jobb oldalán a csukló enyhén magasabb; az ujjvégek a csukló alatt láthatók. Ez a lazaság fontosabb, mint a geometriai szimmetria.

### 3. Faállás
Fájlnév: tengely-es-tempo-mozdulat-3-faallas.png (+ WebP).

Pose instruction: front-facing wide stance, moderate knee flexion matching the photograph, no deep squat. Head straight, gaze forward, pelvis beneath trunk, shoulders relaxed. Arms rounded as if embracing a tree; elbows below shoulders, hands in front of chest, palms toward own chest, thumbs up, fingers loosely separated and pointing inward across the open space without touching. Preserve the substantial gap between hands and the natural asymmetry. Do not turn the head, exaggerate the stance or rotate palms toward viewer.

A fotón a fej valóban alacsonyabban van, de a törzs nem dől előre. A tenyér iránya és a hüvelykujj helyzete külön kéz-QA pont.

## 4. Hat kapu — harmadik prioritás

Érvényes új brief: hűséges újrafestés kapunként legalább 800 px szélesen, az eredeti kivágással. Kötelező előzmény: [szerzői vizuális döntés](../../../hat-kapu/szerzoi-dontes-2026-12-04.md). Abban két eltérő bájtszintű referencia szerepel; a mostani feladat kifejezetten a repó [jovahagyott.png](../../../hat-kapu/jovahagyott.png) lapját nevezi meg, ezért ez a jelenlegi gyártási referencia. A korábbi elsődleges csatolmány azonosságát nem igazoltam. A december 4-i újragenerálási tilalmat az új feladat kizárólag hűséges újrafestésre oldja fel, új motívumokra vagy kompozícióra nem.

| Kapu | Védendő motívum |
|---|---|
| Egészség | Tenyérben sarjadó fa |
| Energetika | Tusörvény |
| Mozgás | Forduló alak |
| Flow | Kanyargó folyó, nap |
| Harcművészet | Két gyakorló |
| Önismeret | Ülő alak, virágág |

A hat képet egyenként, az eredeti cella pontos vizuális referenciájából kell újrafesteni, nem szöveges motívumleírás alapján újraértelmezni. Maradjon a tusív alakja, iránya, nyitott része, a negatív tér, az eredeti motívum helye és aránya, a kevés zöld vagy vörös ott, ahol eredetileg szerepel. A feliratok továbbra is élő HTML-szövegek. A 3×2 desktop és 2×3 mobil sorrend változatlan. Az új képeket eredeti mellé téve kapunként kell jóváhagyatni. Egyszerű felskálázás nem teljesíti az újrafestési feladatot.

## Átadási állapot

- Elválasztók: gyártási brief kész, képfájl nincs.
- Nyitás: referenciát ellenőriztem, gyártási brief kész, natív kép nincs.
- Faállás: referenciát ellenőriztem, gyártási brief kész, natív kép nincs.
- Hat kapu: forrás és korábbi döntés azonosítva, gyártási feltételek rögzítve, új képek nincsenek.
- A Claude által már elvégzett hat QA-tételt nem nyitottam újra. A jóváhagyott 1. mozdulatképet, herót, CTA-t, tipográfiát, weboldalkódot és checklistet nem módosítottam.

— Helen
