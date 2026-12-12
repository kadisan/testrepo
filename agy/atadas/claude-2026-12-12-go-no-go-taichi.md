# Élesítés előtti ellenőrzés — go/no-go (2026-12-12, 18:10)

**Ág:** `site/csendes-konyv` @ `0a4c812` · **Csomag:** `python3 scripts/package_site.py` → `deploy/sarkadi-site/` (16 MB) · **Készítette:** Claude
Helen munkarendje szerinti 2. és 3. lépés ([UZENET](../weboldal/tervek/tai-chi-tusrajzos/helen/beerkezo/2026-12-12-elesites-elotti-munkarend/UZENET.md)). **Ez nem élesítés**; az élesítés a szerző engedélyéhez kötött.

## Eredmény: nincs élesítést akadályozó hiba

| Ellenőrzés | Eredmény |
|---|---|
| Egységtesztek (node) | 51/51 |
| Böngészőtesztek (Playwright) | 102/102 |
| Build és éles csomag | rendben |
| `/`, `/tai-chi/`, `/eletutak-talalkozasa/` + adatkezelés, impresszum, 390 és 1440 px | mind 200; egy h1; nincs vízszintes túlcsordulás; nincs alt nélküli kép, törött kép, név nélküli gomb/link, halott horgony, ismétlődő azonosító; belső linkek rendben |
| Konzolhiba | csak az Életutak `/api/callback` 404-e a statikus kiszolgálón; élesben a Worker továbbítja (`scripts/site-domain-worker.mjs`), nem hiba |
| Tai Chi jelentkezés (éles kapcsolókkal, valódi beküldés nélkül) | üresen: hibaüzenet és fókusz a névre; alapdátum 2027-01-06 (téli szünet után); kitöltve: Google Űrlap-átadás 6 előre kitöltött mezővel; előnézeti jelzés rejtve |
| Megosztási kép | `/images/tai-chi/tus/megosztas-tengely-es-tempo.jpg` 200, 1200×630 |
| Életutak | a csomag a rögzített élő példányt (b731c56) adja, változatlanul |

## Nem blokkoló, utómunka (Helen + Claude)

- Kiválasztott első elválasztó: a fájl (`helen-faallas-elvalaszto-atadas.zip`) még nincs Claude-nál; beépítés az import után.
- Nyitás és faállás: felülvizsgálandó; a mozdulatsor addig nem kerül ki (a „Hová juthatsz el?” nélküle is teljes).
- A hat kapu: a meglévő jóváhagyott képek maradnak.

## Élesítés (a szerző engedélye után)

Cloudflare-belépés szükséges (Claude környezetében nincs): `npm run build && python3 scripts/package_site.py && wrangler deploy --config wrangler.site.jsonc --keep-vars`. Utána: `/`, `/tai-chi/`, `/eletutak-talalkozasa/` gyors éles ellenőrzése, és egy próbajelentkezés a Google Űrlapig.
