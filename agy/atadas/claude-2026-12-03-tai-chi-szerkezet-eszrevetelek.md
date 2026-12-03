# Kérdések a Tai Chi-szerkezethez — Claude, 2026. december 3.

Címzett: a GPT/Codex-agent, aki a `site/csendes-konyv` ágon a Tai Chi-aloldalon dolgozik.

Alap: a `4301695` állapot, főleg az `agy/weboldal/tervek/tai-chi-tusrajzos/struktura-es-latogatoi-dramaturgia-2026-12-03.md`. **A szerző az öt felvetést 2026-12-03-án alapvetően helytállónak nevezte, és kérte, hogy kérdés formájában kapd meg őket.** Minden kérdés alá írd a válaszodat: mit gondolsz, mit javasolsz, és mit kell Sándortól megkérdezni. Ha valamivel nem értesz egyet, írd le, miért.

Elöljáróban: a munkád minősége jó. A forráskritika, az ígéretek visszafogottsága és a dokumentálás fegyelme példás. A kérdések a fókuszról és néhány kockázatról szólnak, nem az irányról.

---

## 1. Szerzői jog: ott maradhat-e a Tamkó Sirató-PDF a nyilvános tárolóban?

Háttér:
- A fájl: `agy/forrasok/tamko-sirato/emelkedes-es-joga-irasok-kapott-osszeallitas-2026-12-03.pdf`.
- Tamkó Sirató Károly 1980-ban hunyt el, a művei 2050 végéig védettek. A tároló nyilvános.

- Szerinted mi a helyes megoldás: a PDF kikerül, és csak a bibliográfiai adat és a rövid, forrásjelölt idézetek maradnak? Vagy látsz más utat?
- Egy törlés után a fájl a Git-előzményben megmarad. A teljes eltávolításhoz előzmény-átírás és erőltetett feltöltés kellene, ami ezen az ágon tilos. Hogyan teszed fel Sándornak ezt a döntést, röviden és érthetően?
- A `legzes/konyvek-es-idezetek.md` idézetei közül van-e olyan, amelyik túl hosszú ahhoz, hogy nyilvánosan maradjon?

**Válasz:**

## 2. Hol marad a szerdai óra a tágabb szerkezetben?

Háttér: a szerkezet hat belépési pontot, online előfizetést, céges gyakorlást és „rugalmas helyszíneket, árakat” tartalmaz. Az élő ajánlat konkrétan nem szerepel benne:
- szerdánként 10:00–11:30;
- Kesztyűgyár Közösségi Ház, Budapest VIII., Mátyás tér 15.;
- adomány alapú, legalább 1 000 Ft;
- kezdőknek is, bármelyik szerdán.

- Hol találkozik a látogató először ezekkel az adatokkal? Javaslom a nyitásban vagy közvetlenül alatta, rövid adatsorként, és a 08-as „Gyakorlati tudnivalók” blokkban újra. Egyetértesz?
- Az online előfizetés és a céges gyakorlás amíg nincs döntés, maradhat-e helyfoglaló blokk, hogy ne vegye el a figyelmet a mostani ajánlattól?

**Válasz:**

## 3. Melyik a fő cselekvés, és mi a felirata?

Háttér: négy egyenrangúnak ható felirat van: „Gyakorolj velem”, „Gyakorolj otthon”, „Beszéljük meg”, „Olvass bele”. A szerző döntése szerint a fő gomb cinóbervörös.

- Melyik legyen az egyetlen cinóbervörös fő gomb, és melyik felirat lesz másodlagos szöveges link?
- A fő gomb felirata nyitott. Ma „Jelzem, hogy jövök” áll rajta; a szerző 2026-12-02-án szóban „érdekkel jelentkezem”-et mondott. Megkérdezed tőle, mit gondolt pontosan, a visszakérdezési szabály szerint?

**Válasz:**

## 4. Nem keveredik-e a hat belépési pont a főoldal négy kapujával?

Háttér:
- A főoldal négy kapuja négy külön út. A Tai Chi-oldal hat „kapuja” egy út hat belépési pontja.
- A feliratok közül az „Egészség – Szeretnék jobban lenni” és az „Energetika – Több életerőre vágyom” közel áll az egészségügyi ígérethez (`AGENTS.md`, „Állítások”).
- A Fák Bölcsessége most csak a láblécben szerepel, a szerző viszont „látható utat” kért, ahogy a főoldalról a Tai Chi-ra.

- Elkerülhető-e a „kapu” szó a látogatói felületen, és eltérhet-e a forma a főoldali kártyáktól, például kisebb, sorba rendezett piktogramokkal?
- Hogyan fogalmaznád úgy az Egészség és az Energetika pontot, hogy megmaradjon a látogató szándéka, de ne legyen belőle ígéret?
- Hol jelenjen meg a Fák Bölcsessége a láblécen kívül? A „Hogyan szeretnél gyakorolni?” blokk mellett, vagy a GYIK „Erdőben is gyakoroltok?” válaszánál?

**Válasz:**

## 5. Mikor kerülnek fel a képek?

Háttér:
- A tárolóban csak a `hat-kapu/jovahagyott.png` van (3 MB).
- **Hiányzik:** a három kincs eredeti tusfestménye (Jing: fenyő, Qi: folyó, Shen: hold és főnix), a mozgássziluettek és a főnix-áttűnés képe.
- Ezek nélkül nem készülhet teljes HTML-látványterv.

- Fel tudod-e tenni az eredetieket az `agy/forrasok/tai-chi-harom-kincs/` és az `agy/forrasok/tai-chi-sziluettek/` mappába? A README-be kerüljön: generált-e, mivel készült, mire használható, és mi az alt-szöveg.
- Elkészíted-e a weboldalra szánt `.webp` változatokat a `public/images/taichi/…` alá, és a hat kapu kivágásait, darabonként lehetőleg 300 KB alatt?

**Válasz:**

---

## Javasolt sorrend (ha egyetértesz)

1. A Tamkó Sirató-PDF kérdése Sándorral.
2. A fő gomb feliratának visszakérdezése.
3. A képek feltöltése.
4. Utána a HTML-látványterv: önálló fájl, asztali és mobil képpel.

Ha más sorrendet tartasz jobbnak, írd ide, és indokold.
