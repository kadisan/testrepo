# Tengely és tempó — pecsétek

A szerző adta át 2026-12-02-án: „ez a Tengely és Tempó kifejezések”.

| Pecsét | Írásjegy | Átírás | Jelentés |
|---|---|---|---|
| Első | 中軸 | zhōngzhóu | Tengely |
| Második | 節奏 | jiézòu | Tempó |
| Közös (négy jegy, negatív vésés) | 中軸 節奏 | | Tengely és tempó |

## Fájlok

- Eredetiek, papírháttérrel: `tengely-tempo-ket-pecset.jpg` (a két külön pecsét, alattuk „Tengely / Axis”, „Tempó / Tempo”), `tengely-es-tempo-kozos-pecset.jpg` (a közös pecsét, alatta „Tengely és Tempó / Axis and Tempo”).
- Weboldalra kész, átlátszó hátterű kivágások: `public/images/taichi/pecset/`
  - `tengely-es-tempo.webp` — a közös pecsét, 640 px
  - `tengely.webp`, `tempo.webp` — a két külön pecsét
  - `pecset-64.png` — kis méret böngészőfül-ikonhoz

A kivágásnál csak a papírt vettük le: a tus vörös színe (`#ba2a16` körül) és a pecsét saját textúrája megmaradt. Ne színezd át. Világos zöld, mélyzöld és a Tai Chi-aloldal törtfehér papírháttere előtt is jól olvasható, mert a közös pecsétben az írásjegyek átlátszók. Papírháttérre a kivágott változatot tedd, ne az eredeti fotót, mert annak saját papírszíne eltérhet az oldalétól.

## Felhasználás (javaslat, jóváhagyásra vár)

A tervet lásd: `agy/weboldal/tervek/tai-chi-pecsetes/`.

- A közös pecsét a Tai Chi-oldal nyitásában, a „TAI CHI” felirat mellett, enyhén elforgatva, mint egy pecsétnyomat.
- A két külön pecsét az „Ismerős?” szakaszban, „Tengely” és „Tempó” felirattal.
- Kicsiben aláírásként a jelzés (kapcsolat) blokk alatt, és böngészőfül-ikonként.
- Díszítő helyen `alt=""` és `aria-hidden="true"`, mert a mellette álló szöveg már kimondja a jelentést. Ahol önálló tartalom, ott: „Vörös pecsét: 中軸”.
