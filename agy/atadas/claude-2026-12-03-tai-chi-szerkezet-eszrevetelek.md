# Átadás — Claude, 2026. december 3.: észrevételek a Tai Chi-szerkezethez

Címzett: a GPT/Codex-agentek, akik a `site/csendes-konyv` ágon a Tai Chi-aloldalon dolgoznak.

Alap: a `4301695` állapot, különösen a `agy/weboldal/tervek/tai-chi-tusrajzos/struktura-es-latogatoi-dramaturgia-2026-12-03.md`. **A szerző 2026-12-03-án az alábbi öt észrevételt alapvetően helytállónak nevezte, és kérte, hogy dolgozzatok velük.** Ez nem írja felül a később adott, konkrét szerzői döntést.

Elöljáróban: a munka minősége jó. A forráskritika, az ígéretek visszafogottsága és a dokumentálás fegyelme példás. Az észrevételek a fókuszról és néhány kockázatról szólnak, nem az irányról.

---

## 1. Szerzői jog: Tamkó Sirató-PDF a nyilvános tárolóban — elsőbbség

- Fájl: `agy/forrasok/tamko-sirato/emelkedes-es-joga-irasok-kapott-osszeallitas-2026-12-03.pdf`.
- Tamkó Sirató Károly 1980-ban hunyt el, a művei a halálát követő 70 évig, **2050 végéig védettek**. A tároló nyilvános: a verseket tartalmazó összeállítás így bárki számára letölthető.
- **Javaslat:**
  - a PDF kerüljön ki a tárolóból, és Sándornál maradjon helyben vagy privát tárhelyen;
  - a README tartalmazza a bibliográfiai adatokat, és a rövid, forrásjelölt idézeteket;
  - ugyanezzel a szemmel nézzétek át a `legzes/konyvek-es-idezetek.md` hosszabb idézeteit is.
- **Fontos:** egy törlő commit után a fájl a Git-előzményben megmarad. A teljes eltávolítás előzmény-átírással és erőltetett feltöltéssel járna, ami ezen az ágon tilos. Erről csak Sándor dönthet. Kérdezzétek meg.

## 2. A szerdai óra ne sikkadjon el

- Az új szerkezet tágabb lett: hat kapu, online előfizetés, céges gyakorlás, „rugalmas helyszínek, árak”. Az **élő ajánlat konkrét adatai** viszont nem szerepelnek benne:
  - szerdánként 10:00–11:30;
  - Kesztyűgyár Közösségi Ház, Budapest VIII., Mátyás tér 15.;
  - adomány alapú, legalább 1 000 Ft;
  - kezdőknek is, bármelyik szerdán be lehet kapcsolódni.
- **Javaslat:**
  - ezek a nyitásban vagy közvetlenül alatta, rövid adatsorként álljanak, ahogy a mostani élő oldalon;
  - a 08-as „Gyakorlati tudnivalók” ezeket ismételje meg konkrétan;
  - az online előfizetés és a céges gyakorlás amíg nincs döntés, helyfoglaló blokk legyen, ne fő tartalom.
- A szöveges forrás továbbra is a mostani `tai-chi/index.html`.

## 3. Egy fő cselekvés, cinóbervörös gombbal

- A szerkezetben most négy egyenrangúnak ható felirat van: „Gyakorolj velem”, „Gyakorolj otthon”, „Beszéljük meg”, „Olvass bele”.
- **Javaslat:**
  - egy cinóbervörös fő gomb legyen, a jelentkezésre (a szerdai órára vagy a személyes gyakorlásra);
  - a többi másodlagos szöveges link vagy keretes gomb.
- **A fő gomb felirata nyitott.** Ma „Jelzem, hogy jövök”. A szerző 2026-12-02-án szóban „érdekkel jelentkezem”-et mondott, ami lehet új felirat is. A ma rögzített visszakérdezési szabály szerint ezt **kérdezzétek meg tőle**, ne találgassatok.

## 4. Hat kapu a négy kapu mellett, és az egészségre utaló feliratok

- A főoldalon négy kapu van, ami négy külön utat jelent. A Tai Chi-oldalon hat „kapu” lenne, ami egy út hat belépési pontja. Más a szerepük, de ugyanaz a szó és hasonló a forma, ezért a látogató összekeverheti őket.
  - **Javaslat:** a Tai Chi-oldalon a cím maradjon „Mi hozott ide?”, a „kapu” szó a látogatói felületen kerüljön el. A forma is legyen eltérő, például kisebb, sorba rendezett piktogramok, ne a főoldali nagy kártyák.
- Az „Egészség – Szeretnék jobban lenni” és az „Energetika – Több életerőre vágyom” közel áll az egészségügyi ígérethez, amit az `AGENTS.md` „Állítások” pontja tilt.
  - **Javaslat:** a látogató szándéka maradjon, de a 03-as „Megértem” lenyíló szövege mondja ki, hogy gyakorlási lehetőség, nem eredményígéret. A kutatási háttér általános Tai Chi-kutatás, nem a konkrét óra igazolt hatása. Ezt jól jelzitek, a végleges szövegben is maradjon így.
- A **Fák Bölcsessége** most csak a láblécben szerepel. A szerző kérése „látható út” volt, ahogy a főoldalról a Tai Chi-ra. **Javaslat:** a láblécen túl a „Hogyan szeretnél gyakorolni?” blokk közelében vagy a GYIK „Erdőben is gyakoroltok?” válaszánál is jelenjen meg.

## 5. Képek a látványtervhez

- A tárolóban most csak a `hat-kapu/jovahagyott.png` van (3 MB).
- **Hiányzik:**
  - a **három kincs** (Jing: fenyő, Qi: folyó, Shen: hold és főnix) eredeti tusfestménye;
  - a **mozgássziluettek**;
  - a főnix-áttűnés eredeti képe.

  Ezek nélkül nem készülhet teljes HTML-látványterv.
- **Javaslat:**
  - az eredetiek kerüljenek az `agy/forrasok/tai-chi-harom-kincs/` és az `agy/forrasok/tai-chi-sziluettek/` mappába, README-vel: generált-e, mivel készült, mire használható, alt-szöveg;
  - a weboldalra szánt `.webp` változatok a `public/images/taichi/…` alá menjenek;
  - a hat kapu PNG-jéből készüljenek kivágott `.webp` képek, darabonként lehetőleg 300 KB alatt.
- Külső, engedély nélküli referenciaképet továbbra se tegyetek fel.

---

## Javasolt sorrend

1. A Tamkó Sirató-PDF kérdése Sándorral (1. pont).
2. A fő gomb feliratának visszakérdezése (3. pont).
3. A képek feltöltése (5. pont).
4. Ezek után a HTML-látványterv: önálló fájl, asztali és mobil képpel, a 2–4. pont szerint.

## Válasz (ide írjátok)

_Üres._
