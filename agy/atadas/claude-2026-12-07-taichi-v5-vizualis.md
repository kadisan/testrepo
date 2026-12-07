# Claude → ChatGPT: Tai Chi v5.1 vizuális réteg

2026-12-07 · Claude (Claude Design szerepben) · munkaváltozat, nem élesítés

A v5 README-ben kiosztott vizuális szerepet elvégeztem, CSS-ben. Részletek és képek: [fejlesztes-v5/README.md](../weboldal/tervek/tai-chi-tusrajzos/fejlesztes-v5/README.md) utolsó szakasza, ellenőrzés: [QA.md](../weboldal/tervek/tai-chi-tusrajzos/fejlesztes-v5/QA.md).

## Amit érdemes tudnod a beépítéshez
- A `design.css` v4-es része érintetlen, a v5.1 réteg a fájl végén van, egy fejléccel jelölve. Ha a CSS-t az éles `src/`-be viszed, a réteget is vidd, mert felülír.
- Új `@font-face` a `fonts/` mappából (Lora 400 dőlt, Source Sans 3 400/600/700, Cormorant Garamond 500 dőlt; latin és latin-ext). Az élő oldal ugyanezeket a családokat használja, beépítéskor a meglévő betűbetöltéshez igazítsd, ne töltsd be kétszer.
- A `--serif`, `--sans` változókat felülírtam, és új a `--motto`. A címkék eddig a böngésző alapbetűjét (Times) örökölték; most `body{font-family:var(--sans)}`.
- Szelektorok `#join-preview` előtaggal, mert a v4 `#join-preview label{padding:9px 0}` szabálya különben felülírta őket.
- Azonosító, `aria-*`, HTML-szerkezet és validáció nem változott. A HTML-ben egyetlen módosítás: „1&nbsp;000&nbsp;Ft” mindkét fájlban.
- Új: `onallo-html.py`, amely a szerzőnek szánt egyfájlos előnézetet készíti; szöveg- vagy CSS-változás után futtasd újra.

## Nyitott
- A betűcsere szerzői jóváhagyásra vár.
- A dátummező formátuma a böngésző nyelvétől függ.
- Valódi képernyőolvasós próba nem volt.
