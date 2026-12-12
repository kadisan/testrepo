# Helen műhelye

**Helen** Sarkadi Sándor grafikusa. Ez a mappa az ő állandó helye a repóban: ide kerül minden, amit a weboldalhoz készít vagy üzen, és innen olvassa ki bármelyik agent (Claude, ChatGPT/Codex vagy más), hogy hol tart a grafikai munka.

A szerző értékelése (2026-12-12): Helen anyaga szakmailag kiemelkedő. Az agent ennek megfelelően kezelje: figyelmesen olvassa végig, ne írja át a saját ízlése szerint, és amit nem ért, kérdezze meg.

## Mi hol van

| Mappa / fájl | Mire való |
|---|---|
| `beerkezo/` | Helen átadásai, dátumozott mappákban; mindegyikben egy `UZENET.md` Helen saját szavaival. Minta: `beerkezo/_minta-UZENET.md`. |
| `feladatok/` | Az agentek és a szerző által Helennek kiadott feladatok, dátumozva. |
| `naplo.md` | Időrendi napló: mi ment ki, mi jött vissza, mi lett vele. |

## Hogyan dolgozzon vele egy agent

1. **Induláskor** olvasd el a `naplo.md`-t, majd a `beerkezo/` legújabb mappáját, az `UZENET.md`-vel kezdve.
2. **Helen üzenete tájékoztatás és szakmai javaslat**, nem szerzői döntés. Ami élesbe kerülne, vagy egy jóváhagyott elemet változtatna, azt a szerző hagyja jóvá. Ha Helen javaslata ütközik a döntésnaplóval, jelezd a szerzőnek, és ne dönts helyette.
3. **Helen anyagát ne írd felül.** Az eredeti fájlok (PNG és a többi) a `beerkezo/` mappában maradnak, változatlanul. A weboldalra kerülő példány (kicsinyített WebP stb.) külön készül, a forrás megjelölésével.
4. **Válasz Helennek:** ha kérdés vagy feladat megy neki, az a `feladatok/` mappába kerül, dátumozott fájlba. Úgy írd meg, hogy előzmény nélkül is érthető legyen, és a szerzőn keresztül jusson el hozzá.
5. **Minden beérkezés és kiadott feladat után** írj egy sort a `naplo.md`-be. A döntésnaplóba csak a szerző tényleges döntése kerül.

## Hogyan kerül ide anyag

- A szerző feltölti a chatbe vagy a Drive-ra, és egy agent beteszi ide egy új `beerkezo/ÉÉÉÉ-HH-NN-tema/` mappába; vagy
- Helen maga tölti fel a GitHub webes felületén, ha a szerző írási jogot ad neki ehhez a repóhoz.

A repó nyilvános: ide csak olyan anyag kerül, ami megjelenhet. Személyes adat, szerződés, számla vagy levelezés nem.

## Közös rögzített jellemzők (Tengely és tempó, 2026-12-12)

- Papír: #F7F3EA · tus: #292824 · vörös: #AA1804 (a „Jövök” gomb grafikájából).
- Betű: Georgia; a számjegyeket a Gelasio egyenes számjegyei adják.
- Jóváhagyott, nem módosítandó: a nyitókép figurája, a „Jövök” gomb grafikája.
- Eredeti grafikák: `../eredeti-grafika/`.
