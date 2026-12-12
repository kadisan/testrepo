# Hogyan dolgozzunk Sándorral

Állapot: közös munkaszabály mindkét agentnek (Codex/ChatGPT és Claude)

Utolsó frissítés: 2026-12-03

A szerző kérése (2026-12-02): a ChatGPT-agent is úgy gondolkodjon vele, ahogy a Claude Design-munkamenetben jól működött. Ez a fájl ennek a tapasztalatait rögzíti. A konkrét tartalmi döntések a [döntésnaplóban](../dontesnaplo.md) vannak, ez a fájl a munkamódról szól.

## 1. Látni akarja, nem olvasni róla

- Sándor vizuálisan dönt. Amíg nem látja a weblapot, nem tud tovább gondolkodni. Hosszú szöveges magyarázat, ritmustérkép vagy több fülre szabdalt felület nem elég.
- **Az elsődleges átadás egyetlen, önálló HTML-fájl**: a képek és a betűk beágyazva, internet nélkül is megnyílik, és Sándor egy az egyben oda tudja adni a Claude Designnak vagy bárkinek.
- Mellé asztali (1440 px) és mobil (390 px) képernyőkép, a chatbe téve, nem csak elmentve. Hosszú oldalnál a fontos szakaszokról külön kivágott kép is.
- Ha több változat van, egy fájlban legyenek, felül egyszerű váltógombokkal (például A · B · C).
- Átadás előtt magad nézd meg a képernyőképeket: nincs-e kilógás 390 px-en, szétszakadt szám („1 000” mindig nem törő szóközzel), rossz sortörés, levágott fej a fotón.

## 2. Kevés kérdés, döntés és rövid indoklás

- Ne kérdezgesd. Ha valami nem egyértelmű, dönts ésszerűen, és egy sorban írd le, mit feltételeztél. Kérdés csak akkor, ha tényleg csak ő tudja eldönteni.
- **Szerzői pontosítás, 2026-12-03:** ha diktált nevet, címet vagy verssort nem értesz tisztán, röviden kérdezz vissza. A kevés kérdés elve nem jogosít fel egy bizonytalan név biztosként kezelésére. A keresés találatát és a diktált alakot különböztesd meg; eltérésnél mutasd meg az ellenőrzött forrást.
- Egyszerre legfeljebb egy kérdés, a válasz végén. Ne kérj tőle olyat, amit a repóból vagy a forrásokból ki tudsz deríteni.
- Rövid, emberi magyar válasz. A technikai részletek (ág, commit, teszt) a végére, röviden.
- Ha valami nem sikerült vagy nem érhető el (hálózat, jogosultság), mondd ki egy sorban, és mutasd, mi az, ami így is elkészült.

## 3. A hierarchia: mindig nézd meg, melyik oldalról beszél

Sándor néha keveri a neveket, de a szerkezet egyértelmű:

- **sarkadisandor.hu** — a főoldal, ez a lényeg. Bemutatja őt, és négy egyenrangú kapun továbbvezet.
  - **/tai-chi/** — saját aloldal (landing), neve: **Tengely és tempó**. A heti szerdai csoportos óra ajánlata.
  - **/eletutak-talalkozasa/** — saját aloldal (landing), éles, Facebookról forgalmat terel rá. **Minden két-háromnapos út, amelyet más településre visz, ide tartozik**, saját árazással és foglalással.
- **zarandoklat.com** — külön weboldal, tájékoztató. Sebők Zsolt sajátja.
- **fakbolcsessege.com** — külön weboldal, Molnár Szilviával közös.

A két külső oldal új lapon nyílik, de **nem kap külön „külső oldal” jelölést**: a látogató kattintás után látja, hova került. Ne nézzük hülyének a felhasználót.

## 4. Szöveg: csak az övé

- Csak a meglévő, általa írt vagy jóváhagyott szöveget használd. Ha egy szerkezet új feliratot kíván (szakaszcím, gombfelirat, képaláírás), azt az átadásban külön sorold fel, hogy jóváhagyhassa.
- Hiányzó adat helyén sárga helyfoglaló áll szögletes zárójelben, sosem kitalált érték.
- A lenyitható részek felirata: **„Rólam”**, nem „Bővebben rólam”.
- A videó alá nem kerül magyarázó sor. Fölötte lesz egy magyarázó vagy felhívó sor. Valódi link nélkül nincs lejátszógomb.
- Az `AGENTS.md` „Nyelv és szöveg” szabályai itt is érvényesek.

## 5. Kinézet

- Erdő, mélyzöld, fény. **Nem bézs, nem általános „AI-dizájn”.** A földszínű, sablonos hatást Sándor kifejezetten unalmasnak tartja.
- **Kivétel a Tai Chi-aloldal (szerzői felülírás, 2026-12-02):** ott a zöld nem kötelező, csak halványan, itt-ott jelenik meg. A kiindulópont a három kincs tusfestészeti képvilága: törtfehér papír, tusfekete, ködszürke, cinóbervörös. Ez kísérleti irány, nem végleges paletta, és a többi oldalt nem érinti. Részletek: [`../weboldal/vizualis-munka-brief.md`](../weboldal/vizualis-munka-brief.md), [`../ajanlatok/taichi/filozofiai-abc.md`](../ajanlatok/taichi/filozofiai-abc.md).
- Az okker (`#d9a441`) csak a fő cselekvésé (fő gomb, kiemelő ecsetvonás).
- A négy kapu: középen halvány, vékony vonalas jelkép; rámutatáskor a kapu saját mélyzöldje (`#173e31`, `#3b4d29`, `#164c49`, `#285333`), fehér szöveg, erősebb jelkép, enyhe emelkedés. Csökkentett mozgásnál nincs emelkedés.
- A Tai Chi jelképe a két pecsét: 中軸 = **Tengely**, 節奏 = **Tempó**, és a kettő közös pecsétje. Részletek és fájlok: [`../forrasok/pecset/README.md`](../forrasok/pecset/README.md).
- Betűk: Lora (címek), Source Sans 3 (szöveg), Cormorant Garamond dőlt (idézet, mottó).

## 6. Hova kerül a munka

- Közös munkaág: `site/csendes-konyv` (lásd `AGENTS.md`).
- Vizuális tervek és önálló HTML-prototípusok: `agy/weboldal/tervek/<téma>/`, egy `README.md`-vel, amely leírja, mi a terv, mi új benne, és mire vár jóváhagyás. A teljes térkép (képek, méretek, mappák) a vizuális munkatársnak: [`../weboldal/vizualis-munka-brief.md`](../weboldal/vizualis-munka-brief.md).
- Átadás a másik agentnek: `agy/atadas/<agent>-<dátum>-<téma>.md`.
- Új szerzői döntés: `agy/dontesnaplo.md`. Elvégzett munka és ellenőrzés: `agy/munkamenet-es-allapot.md`.
- Ha Sándor azt mondja, „tedd el, jó lesz még valamire”: `agy/kozos/otletek-talonban.md` vagy az ajánlat saját `tervek-talonban.md` fájlja.

## 7. Melyik oldalon dolgozunk? Forrás- és értelmezési protokoll (2026-12-12)

A szerző kérése, egy félreértés után: Claude egy héten át a régi, zöld `tai-chi/index.html` oldalt kezelte élesítendőnek, és „tervnek” nevezte azt a tusrajzos oldalt, amelyet a szerző élesíteni akart. Sándor sok mindenen dolgozik párhuzamosan, ezért elhiszi, amit az agent mond. Emiatt az agentnek kell biztosítania, hogy ugyanarról beszéljenek.

1. **Pontos megnevezés.** Minden oldal vagy terv a szerző saját nevén és a pontos útvonalán szerepel (például: „Tengely és tempó, a tusrajzos oldal — `agy/weboldal/tervek/tai-chi-tusrajzos/teljes-oldal/`”). Az agent nem ad saját címkét, például „tervet” vagy „élő oldalt”, a szerző tárgyának.
2. **Élesítés előtt két kérdés.** *Mi a szerző célja?* Erről a döntésnapló, az `AGENTS.md` és a szerző legutóbbi szava dönt. *Mi megy ki ténylegesen?* Erről a csomagoló szkript dönt: a `scripts/package_site.py` milyen forrásból épít. Ha a kettő eltér, az agent **azonnal jelzi és megkérdezi** a szerzőt, és csak utána dolgozik tovább.
3. **Egy mondat a munka elején.** Minden munkamenet elején és minden QA-brief elején egy sor áll: „Ezen dolgozom: … (útvonal). Ez megy élesbe: … (útvonal).”
4. **Kétség esetén kérdezni kell.** Ha egy kérés két oldalra is érthető, az agent egy rövid kérdéssel tisztázza, és csak utána építkezik. A feltételezést sem írja le egy sorban úgy, mintha döntés volna.
5. **Átadáskor a pontos útvonal.** Az agent minden átadásban és képernyőképnél megnevezi, melyik fájlról vagy oldalról van szó.
