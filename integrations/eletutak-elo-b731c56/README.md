# Az élő Életutak-oldal rögzített példánya (b731c56)

A `https://sarkadisandor.hu/eletutak-talalkozasa/` oldal a 2026. november 26-i `b731c56` kiadásból fut.
A szerző kérése (2026-11-14): az élő Életutakhoz egyik agent se nyúljon. A közös ágon az Életutak forrása
(`src/landing/`) közben továbbfejlődött, ezért a teljes webes csomag (`scripts/package_site.py`) **ezt a
rögzített példányt** teszi az `/eletutak-talalkozasa/` helyére, nem a közös ág aktuális Életutak-buildjét.
Így a főoldal és a Tai Chi-oldal élesítése nem írja felül az élő Életutakat.

Tartalom: a `b731c56` csomagolt `eletutak-talalkozasa/index.html` fájlja és az általa használt `assets/` fájlok
(a betűkészletekkel együtt). Az adatkezelési oldal a két kiadásban betűre azonos, azt a csomagoló készíti.
Az Életutak új változatát külön szerzői döntéssel, külön kiadásban lehet élesíteni; akkor ezt a mappát frissíteni kell.
