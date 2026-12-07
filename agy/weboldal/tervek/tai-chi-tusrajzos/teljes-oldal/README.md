# Tengely és tempó – teljes oldal

2026-12-07 · Claude · munkaváltozat, nem élesítés

**Megnézni:** [tengely-es-tempo-teljes-oldal.html](tengely-es-tempo-teljes-oldal.html), egyetlen fájl, beágyazott képekkel, internet és kiszolgáló nélkül is megnyílik. Képernyőkép: [1440 px](kepernyokep/teljes-oldal-1440.webp), [390 px](kepernyokep/teljes-oldal-390.webp). Újragenerálás a mappából: `python3 osszefuz.py`.

## Miért

A szerző kérése (2026-12-07): a v5 csak a három záróblokkot mutatta; az oldal eleje, a hat kapu és a három kincs hiányzott. Ez a fájl a jóváhagyott forrásokból fűzi össze a teljes sorrendet.

## Sorrend és forrás

1. **Mi hozott ide?** – a fejléc (TENGELY ÉS TEMPÓ, ág, közös pecsét) és a hat kapu, C interakcióval: [hat-kapu/tengely-es-tempo-hat-kapu-v2.html](../hat-kapu/tengely-es-tempo-hat-kapu-v2.html)
2. **A három kincs** – Jing, Qi, Shen: [harom-kincs/tengely-es-tempo-harom-kincs-v3.html](../harom-kincs/tengely-es-tempo-harom-kincs-v3.html)
3. **Hová juthatsz el?**, **Akik formálták az utamat**, **Találkozzunk a gyakorlásban!** és a jelentkezés: [fejlesztes-v5/](../fejlesztes-v5/README.md)

A blokkok között ugyanaz a hullámív áll (egy hegy, egy völgy).

## Mi változott a forrásokhoz képest

- Szöveg, grafika és interakció változatlan. A forrásfájlokhoz az összefűzés nem nyúl.
- Kimaradt a két próba munkasávja, a hat kapu „Eredeti kép / Alaphelyzet” gombja és a három kincs saját átmenete a „A következő szakasz felé” felirattal; helyükre az egységes hullám került.
- A felső ugrómenü öt pontra bővült, a két új pont a meglévő blokkcímek („Mi hozott ide?”, „A három kincs”).
- Technikai: a blokkok CSS-e saját hatókört kapott, és a „Telefon · 390 px” gomb a hat kapura és a három kincsre is érvényes.

## Nyitott, szerzői döntés

- **Külön nyitókép (hero):** a repóban nincs olyan tusrajzos nyitás, amely a hat kapu fölött állna. A december 3-i C változat aszimmetrikus nyitása generált látványterv volt, a képe nem került a repóba. A december 2-i pecsétes terv nyitása (`../../tai-chi-pecsetes/`) zöld, azóta elavult színvilágú. Most a hat kapu fejléce (ág, pecsét, „Mi hozott ide?”) nyitja az oldalt.
- A „TENGELY ÉS TEMPÓ” felső sor négy blokkban is megjelenik; egy oldalon belül elég lehet egyszer.
- Az oldalon három `h1` cím van (hat kapu, három kincs, Hová juthatsz el?); beépítéskor egy maradjon.

## Ellenőrzés

Chrome, 320/390/768/1440 px: nincs vízszintes kilógás és konzolhiba. Kapu kiválasztása megnyitja a részletet, kincs kiválasztása kiemel, a Jövök megnyitja az űrlapot; valódi adatküldés nincs.
