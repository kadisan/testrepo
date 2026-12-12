# Checklist — Helen grafikai QA-ja (2026-12-12)

**Állapot (18:10):** Helen érvényes listája: [feladatok/2026-12-12-este-a-te-reszed.md](feladatok/2026-12-12-este-a-te-reszed.md). Élesítés előtti ellenőrzés kész, blokkoló nincs ([go/no-go](../../../../atadas/claude-2026-12-12-go-no-go-taichi.md)); élesítés: a szerző, Cloudflare-hozzáféréssel rendelkező agenttel.

**Állapot (2026-12-12 17:20):** Helen érvényes feladatlistája: [feladatok/2026-12-12-hatralevo-feladatok.md](feladatok/2026-12-12-hatralevo-feladatok.md). Korábban (17:15): a most elvégezhető 6 tétel kész; a szerző 3 döntést hozott (1. rajz jóváhagyva, nincs nagyobb kapueredeti, a mozdulatképek helye Helen javaslata szerint); Helenre vár 5 tétel (a rajzok feltöltése, elválasztók, nyitás, faállás, kapuk újrafestése). Ellenőrzés: node 51/51, Playwright 102/102, build rendben. Élesítés nem történt.

Forrás: [Helen üzenete](beerkezo/2026-12-12-mozdulatkepek-es-qa/UZENET.md). A szerző 2026-12-12 16:03-kor szabad utat adott mindarra, ami most megvalósítható. Jelölés: `[x]` kész · `[ ]` hátravan; a felelős zárójelben.

**Későbbi szerzői döntés (2026-12-12):** [Hat kapu lezárása](beerkezo/2026-12-12-hat-kapu-lezaras/UZENET.md); [aktuális élesítési munkasorrend](beerkezo/2026-12-12-elesites-elotti-munkarend/UZENET.md). A nyitás és faállás felülvizsgálata, valamint a kiválasztott elválasztó beépítése nem automatikus élesítési blokkoló. A két hiányzó PNG importja megtörtént; a funkcionális QA korábban elkészült, a beépítés után az új buildet ellenőrizni kell.

## Most elvégezhető (Claude)

- [x] **Megosztási kép Helen terve szerint**: 1200×630, #F7F3EA háttér, balra Georgia „Tengely és tempó” / „Találj vissza a saját ritmusodhoz.”, jobbra a jóváhagyott teljes alak, kis pecsét, gomb nélkül; az og:image beállítás ellenőrzése. (Claude) — *Kész: `public/images/tai-chi/tus/megosztas-tengely-es-tempo.jpg`, forrás `teljes-oldal/megosztasi-kep/`, alt frissítve.*
- [x] **Három kincs, Qi**: erősebb tónus. (Claude)
- [x] **Három kincs, Shen**: a hold pereme lágyabb, ködbe olvadó. (Claude) — *A köd szögletes, kockás széle is javítva.*
- [x] **Három kincs, Jing**: a gyökérmotívum változatlan marad. (Claude, ellenőrzés)
- [x] **Három kincs, mobil**: kisebb kép és kisebb függőleges térköz, olvashatóság megtartva. (Claude) — *1879 px → 1417 px magas blokk.*
- [x] **Helen tájékoztatása** a következő feladatairól, köszönettel. (Claude) — *[feladatok/2026-12-12-valasz-es-kovetkezo-feladatok.md](feladatok/2026-12-12-valasz-es-kovetkezo-feladatok.md)*

## Helenre vár

- [x] **Elválasztó kiválasztva** (a szerző az elsőt választotta; több nem kell).
- [x] **Az elválasztó és az új faállás eredeti PNG-fájljainak feltöltése** — [átadás](beerkezo/2026-12-12-elvalaszto-es-faallas/UZENET.md). A két eredeti Git blob SHA ellenőrizve. Claude beépítheti az elválasztót; a faállás tervezet.
- [ ] **2. mozdulatkép, nyitás**: végleges, natív rajz az 1. mintájára — ugyanaz az arc és életkor (őszülő szakáll), ruha, tuskör nélkül, azonos lépték. Utómunka, nem blokkoló.
- [ ] **3. mozdulatkép, faállás**: végleges, natív rajz az 1. mintájára (arc, életkor, ruha — mandaringallér nélkül); mérsékelt térdhajlítás, egyenes fej, befelé néző tenyér. Utómunka, nem blokkoló.
- [x] **Hat kapu — művészeti feladat lezárva**: a szerző megerősítette a meglévő képek jóváhagyását. Újrafestés nem szükséges az élesítéshez; opcionális technikai utómunka csak igazolt igény esetén.

## A szerzőre vár

- [x] **Helen rajzainak képfájljai a repóba** — *17:20: a szerző feltöltötte a ZIP-et; a fájlok változatlanul: `beerkezo/2026-12-12-mozdulatkepek-kepek/`. Az 1. rajz a videó kulcskockájával összevetve: pontos.*
- [x] **Az 1. mozdulatkép (oldalra lépés) jóváhagyása.** — *A szerző jóváhagyta (2026-12-12 17:11). Beépítés a képfájl feltöltése után.*
- [x] **A hat kapu eredetije**: van-e nagyobb forrás, mint a `hat-kapu/jovahagyott.png` (1536×1024)? — *Nincs; a szerző nem tud nagyobb eredetiről. → A szerző későbbi döntése szerint nem festjük újra az élesítés előtt.*
- [x] **A mozdulatképek helye**: Helen javaslata — *elfogadva (2026-12-12 17:11)* — (egy egység a „Hová juthatsz el?” bevezetője és a négy állomás között; asztalon egymás mellett, mobilon kompakt sorban).

## Rögzített, védett elemek (nem változnak)

Nyitókép-figura · „Jövök” gomb grafikája · Georgia (egyenes számjegyek: Gelasio) · papír #F7F3EA · tus #292824 · vörös #AA1804 (a festett grafikák saját tónusai érintetlenek).

## Beépítés (Claude), a rajzok után

- [ ] A három mozdulatkép beépítése a „Hová juthatsz el?” bevezetője és a négy állomás közé; asztalon egymás mellett, mobilon kompakt sorban. Az 1. rajz egymagában nem kerül ki: a hármas egység a 2. és 3. végleges rajzzal együtt kerül be.
- [x] A kiválasztott elválasztó beépítése a vektorhullámok helyére (Claude) — *18:35: mind az öt elválasztó cserélve; minden második tükrözve (CSS, visszavonható); 760/1460 px WebP, 18/53 KB.*
- [x] Hat kapu: a meglévő jóváhagyott grafikák maradnak, nincs csere.
