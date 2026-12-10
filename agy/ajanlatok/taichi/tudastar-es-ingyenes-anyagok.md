# Tengely és tempó — tudástár és ingyenes anyagok

2026-12-02 · tervezési javaslat, nem implementáció és nem élesítés.

## Referencia: Vadas Mihály

A 2026-12-02-án indexelt nyilvános tartalom alapján Vadas Mihály külön kezeli az olvasható szakmai írásokat, az oktatóvideók bemutatását és a fizetős online kurzusokat. A főoldal élő megnyitását hozzáférés-ellenőrző oldal blokkolta; a teljes vásárlási folyamat és üzleti eredmények nem ellenőrzöttek.

- [Blog](https://vadasmihaly.com/blog/)
- [Tai Chi online](https://vadasmihaly.com/tai-chi-online/)
- [Online kurzusok](https://vadasmihaly.com/online-kurzusok/)
- [Elméleti oktatóanyag példája](https://vadasmihaly.com/online-kurzusok/tai-chi-chuan-elmelet-1-oktato-videok/)

Átvehető a tartalmi lépcső, nem a szöveg vagy a grafika.

## Induló kínálat — címjavaslatok

1. A mozdulat belső élete — közérthető saját esszé az átmenet, elengedés és figyelem témájáról. Az eredeti szakmai PDF forráskritikai korlátait megőrizzük.
2. A három kincs — Jing, Qi, Shen: saját ismeretterjesztő cikk, három önálló grafikával, a képek publikálási jogának ellenőrzése után.
3. Öt perc reggel — saját, szakmailag ellenőrzött rövid letölthető gyakorlat, opcionális videó. Nem egészségügyi ígéret.

Az írások regisztráció nélkül olvashatók. A letöltés szabad; külön, önkéntes hírlevél-feliratkozás kínálható. Ne kössük a hírlevél-hozzájárulást a letöltéshez. A későbbi fizetős tananyag külön hozzáférés-kezelést kap. Minden cím és új szöveg szerzői jóváhagyásra vár.

## Technika

A jelenlegi sarkadisandor.hu GitHub–Cloudflare infrastruktúra elegendő a kisméretű statikus tartalmakhoz. GitHub a verziózott forrás, Cloudflare a kiszolgáló. Új tárhely megvásárlása nem indokolt a pilothoz, ha a meglévő szolgáltatási keretek elegendőek.

- Javasolt nyilvános URL: /tai-chi/tudastar/ és cikkenként önálló URL.
- Javasolt publikálásra jóváhagyott fájlhely: public/downloads/taichi/ (PDF), public/images/taichi/ (képek). A fejlesztő ellenőrizze a meglévő Vite buildet, csomagoló scriptet és Worker útvonalakat; csak jóváhagyott anyagot tegyen nyilvános mappába.
- Belső vázlat és forrásjegyzék az agy/ajanlatok/taichi/ alatt; a testrepo nyilvános, így a nem publikálható oktatóképzési anyag, teljes idegen könyv, fizetős PDF, engedély nélküli kép és privát adat oda sem kerülhet.
- Cloudflare Workers statikus fájlméret maximum 25 MiB, ingyenes csomagban 20 000 fájl/verzió; érdemes a PDF-eket jóval kisebbre optimalizálni. A felhasználó tényleges előfizetési csomagját és kvótáját még nem ellenőriztük.
- GitHub Pages üzleti célú kiszolgálásának feltételei korlátozóak; ne használjuk a jelenlegi Cloudflare helyett.
- Ingyenes videó: jóváhagyott YouTube-videó, opcionálisan beágyazva megfelelő adatvédelmi megoldással. Fizetős videóknál a nem listázott link nem valódi jogosultságkezelés.
- Hírlevél: külön hozzájárulás, tájékoztatás, leiratkozás és ténylegesen működő adatkezelés. A jelenlegi feliratkozási csatorna működését a fejlesztő ellenőrizze.

Források: [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Static assets billing and limitations](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Ellenőrzés: 2026-12-02.

## Szerkesztési alapok

[Filozófiai ABC](filozofiai-abc.md) · [Ken Wilber – integrál filozófiai háttér](integral-filozofia-wilber.md). A meglévő Tai Chi-oldal ajánlati adatai és a jelentkezési folyamat változatlanok. Első lépés a szerzői szövegválogatás és vizuális terv, utána fejlesztői ellenőrzés, végül külön élesítési jóváhagyás.

## 2026-12-03 — Elkészült tartalmi bővítés

A [légzéses gyűjtemény](legzes/README.md) összekapcsolja a közös szókincset, a Buteyko-módszert, az eltérő hagyományokat és a kutatási adatokat. [Honlapszöveg-javaslatok](legzes/webszoveg-es-csali.md) és egy önálló [hét napos ajándékanyag-kézirat](legzes/het-nap-legzesfigyelem.md) is készült. A [nemtudás-háttér](nemtudas-es-bizonytalansag.md) külön filozófiai kapcsolódás, nem légzésterápia.

A későbbi, 2026-12-02 esti szerzői döntés szerint az „Öt perc reggel” **feliratkozási ajándék marad**; a tízperces bővítéshez a tartalmat és címet a szerző adja meg. Ez a döntés az első, december 2-i tudástárjavaslatnál későbbi. A mostani gyűjtés nem alakít ki új feliratkozási feltételt vagy letöltési folyamatot. Az új kézirat önálló javaslat, nem a meglévő ajándék átdolgozása.

### Megőrzött irodalmi referencia — Tamkó Sirató

A szerző kérésére a [Tamkó Sirató-szócikk](tamko-sirato-kepvers-es-joga.md) a filozófiai szótár része: hat munkafogalom, három rövid, forrással megadott idézet és az ellenőrzött jógaírások térképe. A [kapott kétoldalas PDF](../../forrasok/tamko-sirato/emelkedes-es-joga-irasok-kapott-osszeallitas-2026-12-03.pdf) változatlanul megőrizve. Lehetséges későbbi felhasználás: légzésről szóló esszé, a gyakorlás személyes bemutatása vagy egy ajándékanyag irodalmi nyitánya. A konkrét honlapközlés szövegét és helyét még szerkesztjük.

## 2026-12-10 — Saját videóleirat: átkötések

[Bevezetés – Átkötések és ami mögötte van](bevezetes-atkotesek-es-ami-mogotte-van-2026-12-10.md) — Sarkadi Sándor 2026. december 9-i, 17-es felvételének teljes, időkódos leirata. Szerzői átolvasásra és pontosításra váró tananyag-alap, az eredeti és a feliratos videó hivatkozásával; a két bizonytalanul hallható szó külön jelölve.
