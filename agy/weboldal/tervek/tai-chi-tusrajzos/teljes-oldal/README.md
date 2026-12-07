# Tengely és tempó – teljes oldal

2026-12-07 · Claude · munkaváltozat, nem élesítés

**Megnézni:** [tengely-es-tempo-teljes-oldal.html](tengely-es-tempo-teljes-oldal.html), egyetlen fájl, beágyazott képekkel, internet és kiszolgáló nélkül is megnyílik. Képernyőkép: [1440 px](kepernyokep/teljes-oldal-1440.webp), [390 px](kepernyokep/teljes-oldal-390.webp). Újragenerálás a mappából: `python3 osszefuz.py`.

## Miért

A szerző kérése (2026-12-07): a v5 csak a három záróblokkot mutatta; az oldal eleje, a hat kapu és a három kincs hiányzott. Ez a fájl a jóváhagyott forrásokból fűzi össze a teljes sorrendet.

## Sorrend és forrás

1. **Nyitás** – fejléc és hero, a december 3-án választott C · Galéria kompozíció: [claude-design-atadas-2026-12-07/referencia/hero-01-eredeti.html](../claude-design-atadas-2026-12-07/referencia/hero-01-eredeti.html) (a ChatGPT 2026-12-07 18:46-kor pótolta vissza)
2. **Mi hozott ide?** – a hat kapu (ág, közös pecsét), C interakcióval: [hat-kapu/tengely-es-tempo-hat-kapu-v2.html](../hat-kapu/tengely-es-tempo-hat-kapu-v2.html)
3. **A három kincs** – Jing, Qi, Shen: [harom-kincs/tengely-es-tempo-harom-kincs-v3.html](../harom-kincs/tengely-es-tempo-harom-kincs-v3.html)
4. **Hová juthatsz el?**, **Akik formálták az utamat**, **Találkozzunk a gyakorlásban!** és a jelentkezés: [fejlesztes-v5/](../fejlesztes-v5/README.md)

A blokkok között ugyanaz a hullámív áll (egy hegy, egy völgy).

## Mi változott a forrásokhoz képest

- Szöveg, grafika és interakció változatlan. A forrásfájlokhoz az összefűzés nem nyúl.
- Kimaradt a két próba munkasávja, a hat kapu „Eredeti kép / Alaphelyzet” gombja és a három kincs saját átmenete a „A következő szakasz felé” felirattal; helyükre az egységes hullám került.
- A felső ugrómenü öt pontra bővült, a két új pont a meglévő blokkcímek („Mi hozott ide?”, „A három kincs”).
- **Hat kapu, rámutatás (szerzői kérés, 2026-12-07):** ha a látogató egy kapu fölé viszi az egeret, vagy billentyűzettel ráfókuszál, az a kapu erősödik (teljes kép, cinóber név és ecsetvonás), a többi öt elhalványul, ugyanúgy, mint kattintás után. Érintőképernyőn a koppintás ugyanezt adja. Ez az összefűző `page_css` részében van, a hat kapu forrásfájlja nem változott.
- **Jövök (szerzői kérés, 2026-12-07):** a felirat betűi az ecsetvonás ívét követik (SVG-szöveg az ív mentén, `fejlesztes-v5/design.css` 6. pont és a két HTML). A gomb akadálymentes neve továbbra is „Jövök”.
- A „További tanítók és hatások” lenyitható marad (natív lenyitó, billentyűzettel is).
- Technikai: a blokkok CSS-e saját hatókört kapott, és a „Telefon · 390 px” gomb a hat kapura és a három kincsre is érvényes.

## Nyitott, szerzői döntés

- **Nyitás, jóváhagyásra:** a hero fő gombja a szerzői döntés szerint „Jövök” (a próbában „Jelzem, hogy jövök” volt), és a gyakorlás blokkjához visz; a fejléc linkjei az oldal saját blokkjaira mutatnak; a sarkadisandor.hu mellől lekerült a ↗ jel. A próbában a tusrajzos figura kilógott a dobozából és rácsúszott az óraadatokra; ez javítva. A betűk itt is Georgia és rendszerbetű, mint az oldal többi részén. A próba eszközsávja és a „Mi hozott ide?” előzetese kimaradt, mert utána a hat kapu következik.
- A „TENGELY ÉS TEMPÓ” felső sor négy blokkban is megjelenik; egy oldalon belül elég lehet egyszer.
- Az oldalon három `h1` cím van (hat kapu, három kincs, Hová juthatsz el?); beépítéskor egy maradjon.

## Ellenőrzés

Chrome, 320/390/768/1440 px: nincs vízszintes kilógás és konzolhiba. Kapu kiválasztása megnyitja a részletet, kincs kiválasztása kiemel, a Jövök megnyitja az űrlapot; valódi adatküldés nincs.
