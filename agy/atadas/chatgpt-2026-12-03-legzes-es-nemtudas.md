# Átadás — légzés, nemtudás és a Tai Chi oktató műhely

2026-12-03 · v1.3 · közös munkaág: `site/csendes-konyv`

## Feladat és eredmény

A szerző a Wilber-háttér mellé légzésszótárat, Buteyko-gyakorlatokat, történeti és kutatási hátteret kért a honlap és későbbi ajándékanyag előkészítéséhez. Munka közben külön referenciaként megadta D’Souza–Renner A nemtudás című könyvét és Sárvári Intuitív út című művét, majd kérte a meglévő műhelyhez való kapcsolódás tisztázását.

Belépési pontok:

- [Légzés — teljes gyűjtemény](../ajanlatok/taichi/legzes/README.md)
- [A nemtudás és az intuitív tanulás](../ajanlatok/taichi/nemtudas-es-bizonytalansag.md)
- [Műhelykapcsolat és hozzáférési határ](../ajanlatok/taichi/muhely-kapcsolodas.md)
- [Tamkó Sirató — szócikk, idézetbank és kapott PDF](../ajanlatok/taichi/tamko-sirato-kepvers-es-joga.md)

A forrásolt összefoglalók és saját feladatok mellett az indexek és a közös állapot/döntésnapló frissült. Az új látogatói címek, bekezdések, LM01–LM05 mondatok, GYIK-válaszok és a Hét nap légzésfigyelem teljes kézirata szerzői átnézésre várnak. Ezek nem jóváhagyott honlapfeliratok.

## A következő szerkesztőnek

1. A fiziológiai magyarázat, kutatási eredmény, hagyomány és saját alkalmazás eredetjelölését őrizd meg.
2. A nyilvános kezdőanyag az egyszerű észlelésből indul. A B01–B02 Buteyko-elemek nem kerültek a hét napos kezdőkéziratba.
3. Az asztmás vizsgálatok nem a Tai Chi-program hatásvizsgálatai. A GINA egészségügyi háttérforrás, nem marketinges igazolócímke; anyagát ne másold ki.
4. A 42 forrás rekordja megkülönbözteti a teljes cikket, absztraktot, indexelt részletet és bibliográfiai adatot.
5. A szerző által megadott eKönyv-adatlap lezárta a keresett könyv azonosítását: James Nestor, **Lélegzet**, 2021; az adatlap 372 oldalt és 9789635681006 azonosítót közöl. A 17 oldalas magyar beleolvasó hozzáférhető, a teljes könyv most nem feldolgozott. Norberg és Bostock kapcsolódó további könyvek.
6. A lépcsővers azonosított: **Tamkó Sirató Károly: Emelkedés**. Az új szerzői pontosításban elhangzott Tersánszky-nevet a szövegegyezés és az irodalomtörténeti forrás helyesbíti; a korábbi Teilhard-nyom visszavont téves azonosítás. A vers Weninger- vagy Yesudian-kötetbeli helye és a Gauguin-idézet eredeti szöveghelye nyitott. A szerző saját átfordítását ne címkézd át hiteles idegen idézetté.
7. A teljes Tai Chi oktató műhely ChatGPT-projekt nem volt egyben elérhető. A szerző által átadott Rodu v1.1 helyzetjelentésének keretei a műhelykapcsolódási dokumentumban szerepelnek, az eredetük megjelölésével. Ez nem közvetlen hozzáférés a másik beszélgetéshez.
8. A 45 perces szervezetfejlesztési váz saját javaslat, nem új szolgáltatás és nem a könyvek módszerének változatlan másolata.
9. Az „Öt perc reggel” és a szerző által tervezett tízperces bővítés továbbra is külön ügy. Új feliratkozási szabály nem készült.

## Ellenőrzés

- Dokumentumellenőrzés: 44 egyedi LG-fogalom, 13 egyedi A/B-kártya és 42 egyedi L-forrásrekord. A CSV minden sora 11 mezős, az ellenőrzési dátumok és HTTPS-forráscímek rendben. A Tamkó-szócikk külön hat TK-fogalmat és három TQ-idézetet ad.
- 17 kapcsolódó Markdown-fájl relatív dokumentumhivatkozásainak ellenőrzése: nincs hiányzó helyi cél. A légzésdokumentumokban és a Tamkó-szócikkben nincs definiálatlan L-forrásazonosító.
- `git diff --check`: sikeres.
- `npm test`: 48/48 sikeres.
- `npm run build`: sikeres. A prebuild által újragenerált oldalak nem hoztak feladaton kívüli módosítást.

A változás dokumentációs jellegű; új alkalmazásteszt nem készült. Megjelenítési vagy interakciós változás nem volt, ezért új böngészős tesztkör nem indult.

## Kiadási határ

A repóba mentés a szerző kifejezett kérése. A feltöltést a szerző a könyv azonosítása és a műhelybeszámoló átvétele után külön is engedélyezte: „Megadom az engedélyt, hogy a GitHubon elvégezd a változásokat.” Cél: a meglévő nyilvános `kadisan/testrepo` repó `site/csendes-konyv` ága, a mostani 17 dokumentációs fájl változásaival.

Honlapélesítés nem történt. Az új anyag nem került `public/` alá, nincs új űrlap, e-mail-folyamat vagy szolgáltatási adat.

## v1.2 — Versazonosítás és munkamód-helyesbítés

A szerző új verssora és a lépcsőforma alapján megtaláltuk Tamkó Sirató Emelkedését, valamint bibliográfiailag azonosítottuk Yesudian Sport és jóga című könyvét. A könyvjegyzet, az indexek és a forrásjegyzék együtt javultak. A közös együttműködési szabály kiegészült: bizonytalanul értett diktált névnél, címnél vagy verssornál röviden vissza kell kérdezni, mielőtt arra biztos állítás épül. A 17 fájlos eredeti csomaghoz ebben a körben a meglévő közös együttműködési fájl módosítása is társul.

## v1.3 — A kapott Tamkó-PDF archiválása a szótárhoz

A szerző külön átadta a teljes Emelkedés-átiratot és további jógaírások listáját tartalmazó kétoldalas PDF-et, és kifejezetten kérte a repóban való megőrzését. Az `agy/forrasok/tamko-sirato/` alá az eredeti fájl bájtról bájtra változatlan másolata került, SHA-256-adattal és eredetleírással. Mindkét oldal szövege és megjelenése ellenőrizve.

Az önálló szócikket a filozófiai ABC, a légzéses index és a tudástárterv is hivatkozza. A rövid idézetbank forrást és felhasználási irányt ad. A Terebess-gyűjtemény és az 1959-es korabeli lapszkennelés L41–L42 rekordként került a forrásjegyzékbe. A kapott PDF bibliográfiai eltérései a szócikkben szerepelnek; az archivált fájlt nem írtuk át. A teljes vers tárolására vonatkozó korábbi hiányjelzés e kapott dokumentummal felülírt. Az új szócikk és forrásarchívum a korábbi 18 fájlos bővítést összesen 21 fájlra egészíti ki.
