# Élesítési átadás · Tengely és tempó · 2026. december 14.

## Mi áll készen?

- Az [ITC mozdulat-képtár](MOZDULAT-KEPTAR.md) hat egyedi tusrajza és a 00-s áttekintő a tesztágon van. Helen három új, szerzőileg jóváhagyott rajza: 02, 03 és 05. A 00 külön generált áttekintő, nem a hat egyedi rajz montázsa. A teljes anyag tartalék illusztráció, nem oktatóábra és nem az élesítés feltétele.
- Az elfogadott webes hármas külön készlet: [Hová juthatsz el? – Oldalra lépés, Nyitás, Faállás](../../hova-juthatsz-el/mozdulatkepek/README.md). Ne cseréld a tartalék 01–06 sorozatra. Az új képtár archív forrás; az oldal HTML-je, buildje és az éles oldal ebből az átadásból nem változott.

## Ha az élesítő beilleszti a jóváhagyott webes hármast

1. A webes hármas WebP-jeit tedd külön almappába a `public/images/tai-chi/` alatt. A „Hová juthatsz el?” bevezetője és a négy állomás közé kerüljön, sorrendben: Oldalra lépés, Nyitás, Faállás. A forrásból dolgozz; a generált `tai-chi/index.html` fájlt ne kézzel foltozd. Az oldalt a [teljes-oldal/osszefuz.py](../../teljes-oldal/osszefuz.py) állítja össze.
2. Asztalon három kép egymás mellett; mobilon természetes sorrend, vízszintes görgetés és képkivágás nélkül. Tartsd meg a képarányt, adj képméretet, és ne olvastasd fel kétszer ugyanazt a képaláírást és alt szöveget.
3. Generálás után építsd újra a csomagot (`npm test`, `npm run build`, `python3 scripts/package_site.py`). A csomagolt /tai-chi/ oldalon ellenőrizd a képfájlok betöltését, a mobilnézetet és a „Jövök” + „Más időpont lenne jó” ágat valós beküldés nélkül. Ha a hármas beépítésére nincs jóváhagyott idő vagy a teszt nem zöld, maradjon tartalékban; a hatos képtár miatt ne álljon meg a kiadás.

## Élesítés előtti külön ellenőrzés

Az élesítésért felelős kezelő ellenőrizze a tényleges Cloudflare-konfigurációt és az Életutak működő útvonalát, rögzítse a visszaállításhoz az előző Worker-verzió azonosítóját. Teljes csomagnál a főoldali adatvédelmi oldal linkje JavaScript nélkül is legyen elérhető. Ez az átadás nem igazolja az éles kiadást.
