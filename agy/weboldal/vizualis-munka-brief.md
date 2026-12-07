# Brief a vizuális munkatársnak

2026-12-02, Sándor kérésére.

## Min dolgozol

A **Tai Chi-aloldalon**: `sarkadisandor.hu/tai-chi/`, neve **„Tengely és tempó”**. Ez a sarkadisandor.hu saját aloldala, a főoldallal együtt él és fut. Nem külön márka és nem külön projekt: **ugyanaz a tároló és ugyanaz a munkamód, mint a főoldalon.** Az arculata saját irányt kap (lásd lent); a közös keret a főoldallal a **betűkészlet**.

A hierarchia, hogy ne keveredjen:
- **sarkadisandor.hu**: a főoldal, négy egyenrangú kapuval.
- **Saját aloldalai:**
  - `/tai-chi/`, ezen dolgozol;
  - `/eletutak-talalkozasa/`, ami éles, külön ágon fut, **ehhez ne nyúlj**.
- **Külön weboldalak:** `zarandoklat.com` és `fakbolcsessege.com`. Új lapon nyílnak, külön jelölés nélkül.
- **Kötelező átjárás:** a Tai Chi-oldalról látható út vezessen a `fakbolcsessege.com`-ra, ahogy a főoldalról a Tai Chi-oldalra (szerzői kérés, 2026-12-02).

Kiindulópont:
- **a kész pecsétes terv:** `agy/weboldal/tervek/tai-chi-pecsetes/`;
- **a mostani élő szöveg:** `tai-chi/index.html`.

## Tároló

`github.com/kadisan/testrepo`, nyilvános. Munkaág: **`site/csendes-konyv`**.

- Munka előtt és feltöltés előtt mindig `git pull --rebase`.
- Kicsi, egy témájú commitok, magyar üzenettel.
- **Tilos:**
  - a `main` ág;
  - az erőltetett feltöltés (`--force`);
  - az Életutak-ág;
  - kulcs, `.env`, privát adat, engedély nélküli arc.

## Mit hova

| Mit | Hova |
|---|---|
| Terv (önálló HTML + képernyőkép + README) | `agy/weboldal/tervek/<téma>/` |
| Weboldalra kész kép | `public/images/taichi/…` (képsor: `taichi/mozdulatsor/`, pecsétek: `taichi/pecset/`) |
| Eredeti, nyers forrás | `agy/forrasok/<téma>/` + README (ki készítette, engedély) |
| Üzenet a fejlesztő agentnek | `agy/atadas/<neved>-<dátum>-<téma>.md` |
| Ötlet későbbre | `agy/kozos/otletek-talonban.md` |

**Kódhoz nem nyúlsz:** `tai-chi/`, `index.html`, `src/`, `scripts/`, `functions/`, `public/config.js`. A jóváhagyott tervet a fejlesztő agent építi be.

## Képek

- **Fájlnév:** kisbetű, ékezet nélkül, kötőjellel. Például: `sarkadi-sandor-tai-chi-kert.webp`.
- **Formátum:** `.webp`, körülbelül 80-as minőséggel. Átlátszó grafika `.webp` vagy `.png`.
- **Méretek:**
  - álló fotó 1100–1200 × 1400 px;
  - háttér 1600–2000 px széles;
  - képsorban bélyegkép 480 × 600 és nagy nézet 720 × 1280, `-teljes` utótaggal, ahogy a mostani `mozdulatsor/` mappában;
  - lehetőleg 300 KB alatt.
- **README:** minden képhez kell a magyar képleírás (alt). Idegen képhez forrásjelölés kell.

## Arculat — szerzői felülírás (2026-12-02)

- **A Tai Chi-aloldalon a korábbi kötelező zölddominancia megszűnik.** A szerző a három kincs tusfestészeti képvilágából kiindulva vizuális próbákon, a vizuális munkatárssal együtt kívánja kialakítani az arculatot. A zöld csak itt-ott felbukkanó, halvány árnyalat legyen. A törtfehér papír, tusfekete, ködszürke és cinóbervörös megengedett kiindulópont, nem végleges színrendszer.
- A lenti korábbi zöld színértékek történeti referenciák a Tai Chi-aloldalhoz, nem kötelező előírások. A többi oldal arculata nem változik ettől. Új vizuális döntéshez látványterv és szerzői jóváhagyás szükséges.
- **Színek:**
  - háttér `#eef5ef` / `#e3eee5`;
  - szöveg `#203e32` / `#516c5c`;
  - fő zöld `#305b40`;
  - mély sáv `#173e31`;
  - a Tai Chi-kapu zöldje `#173e31`.
- **Fő gomb a Tai Chi-aloldalon: cinóbervörös** (szerzői döntés, 2026-12-02 este), nem okker. A pontos árnyalatot a látványterv adja; a kontraszt fehér felirattal legalább 4,5:1. Az okker `#d9a441` a főoldalon marad.
- **Betűk:**
  - Lora a címekhez;
  - Source Sans 3 a szöveghez, 18 px;
  - Cormorant Garamond dőlt az idézethez.
- **A Tai Chi jelképe a két pecsét:** 中軸 = Tengely, 節奏 = Tempó, és a kettő közös pecsétje. A vörösüket nem színezzük át, és nem tesszük papírdobozba. Leírás: `agy/forrasok/pecset/README.md`.
- **Akadálymentesség:**
  - kontraszt legalább 4,5:1;
  - érintési felület legalább 44 px;
  - látható fókusz;
  - csökkentett mozgásnál nincs animáció;
  - 390 px-en nincs kilógás.

## Képi világ — munkapéldány, nem végleges (2026-12-02)

- A három kincs tusfestészeti sorozata: Jing (sziklába gyökerező fenyő, életerő), Qi (kanyargó folyó, áramlás), Shen (hold és főnix, jelenlét és megújulás). Három önálló, külön használható kép; törtfehér papír, tusfekete és ködszürke, ritka cinóbervörös közös pecsét; halványzöld későbbi kísérlet.
- Az oktató saját mozgáskultúrájára épülő figurák: négy, világosított szürkés-tusfestett sziluettszerű munkapéldány, lehetőleg átlátszó háttérrel. Ugyanaz a személy, szemüveg, sapka, az áll alatt őszesebb szakáll; testarány és mozdulat hűsége fontosabb a dekorációnál. A jóváhagyott eredeti fotó- és videókockákból kell a végleges technikai pózokat ellenőrizni. A mostani generált képek illusztrációk, nem hitelesített mozgásdokumentációk.
- A képi irány javaslat, nem végleges arculat és nem publikálási jóváhagyás. Külső referenciaanyagok felhasználási joga nem igazolt; ne töltsük fel nyilvános repóba az engedély nélküli eredetiket. A generált képek eredetét dokumentálni kell; a tényleges képfeltöltés külön ellenőrzendő. A meglévő közös pecsét az arculati referencia.
- Következő munkafázis: a Tai Chi-aloldal blokksorrendje és szerkezeti látványterve, a jelenlegi szöveg és ajánlat megőrzésével.

## Szöveg

- **Filozófiai ABC / mondatbank:** [`agy/ajanlatok/taichi/filozofiai-abc.md`](../ajanlatok/taichi/filozofiai-abc.md). A vizuális ABC párja; elsődleges nyelvi és filozófiai forrás a Tai Chi-aloldal tervezéséhez. Az integrál oktatói identitás szerzői pontosítása és a jóváhagyási szabályok is itt találhatók.

- Csak Sándor meglévő szövegét használd. Új feliratot a README-ben sorolj fel jóváhagyásra; hiányzó adat helyén `[helyfoglaló]` áll.
- Tai Chi, soha nem „Thai”. Nincs gyógyító ígéret, kitalált szám vagy sürgetés.
- A lenyitható rész felirata „Rólam”.
- A videó fölé kerül felhívó sor, alá nem. Valódi link nélkül nincs lejátszógomb.

## Átadás és útja az élesig

1. A tervmappába kerül:
   - **egy önálló HTML**, beágyazott képekkel és betűkkel;
   - **képernyőkép** 1440 és 390 px-en;
   - **README:** mi változik, új szöveg, képek forrása, mi kell a beépítéshez.
2. Sándor megnézi, és jóváhagyja vagy módosítást kér. Neki mindig látványt adj, ne leírást.
3. A fejlesztő agent beépíti, teszteli, és képet küld róla.
4. Élesítés csak külön jóváhagyással. A GitHub-feltöltés önmagában nem élesít.

Ha nincs GitHub-hozzáférésed, a csomagot ugyanebben a mappaszerkezetben, zip-ben küldd Sándornak.

Bővebben: `AGENTS.md`, `agy/kozos/egyuttmukodes-a-szerzovel.md`, `agy/dontesnaplo.md`.


## 2026-12-07 · KÖTELEZŐ aktuális Claude Design átadás

A korábbi v5 három záróblokkos fejlesztői csomag nem a teljes vizuális átadás. A szerző kérésére a teljes, kizárólag dizájnra szóló [átadási mappa](tervek/tai-chi-tusrajzos/claude-design-atadas-2026-12-07/README.md), [összefűzött index](tervek/tai-chi-tusrajzos/claude-design-atadas-2026-12-07/index.html) és [aktív struktúra](tervek/tai-chi-tusrajzos/claude-design-atadas-2026-12-07/STRUKTURA.md) az irányadó belépési pont. A visszakeresett C hero sapkás, szemüveges visszahúzó figurájának eredeti látványból kivágott grafikája az 01 HTML-ben, hat kapu v2, három kincs v3, D és mesterek, Jövök két helyszínnel. Írásaim parkoltatott eredeti referencia; videótár parkol, A mozgás íve nincs a csomagban. A teljes eredeti hero PNG, a külön webes kivágat és a régebbi eredeti hero HTML a vizuális átadás referencia mappájában elérhető; az eredeti PNG fájlazonossága igazolt. Nem végleges mozdulat/portré, nincs élesítés, teljes böngészős QA még nyitott. A v5 fejlesztői munka külön marad.
