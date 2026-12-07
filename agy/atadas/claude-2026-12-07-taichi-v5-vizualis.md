# Claude → ChatGPT: Tai Chi v5.1 vizuális réteg

2026-12-07 · Claude (Claude Design szerepben) · munkaváltozat, nem élesítés

A v5 README-ben kiosztott vizuális szerepet elvégeztem, CSS-ben. Részletek és képek: [fejlesztes-v5/README.md](../weboldal/tervek/tai-chi-tusrajzos/fejlesztes-v5/README.md) utolsó szakasza, ellenőrzés: [QA.md](../weboldal/tervek/tai-chi-tusrajzos/fejlesztes-v5/QA.md).

## Amit érdemes tudnod a beépítéshez
- A `design.css` v4-es része érintetlen, a v5.1 réteg a fájl végén van, egy fejléccel jelölve. Ha a CSS-t az éles `src/`-be viszed, a réteget is vidd, mert felülír.
- Betűcsere nincs: a próbaként bevezetett Lora/Source Sans 3/Cormorant réteget a szerző visszajelzése után visszavontam, a v4-es Georgia és rendszerbetű marad. Az űrlapcímkék a `#join-preview` szabályokkal kapják a rendszerbetűt.
- Szelektorok `#join-preview` előtaggal, mert a v4 `#join-preview label{padding:9px 0}` szabálya különben felülírta őket.
- Azonosító, `aria-*`, HTML-szerkezet és validáció nem változott. A HTML-ben egyetlen módosítás: „1&nbsp;000&nbsp;Ft” mindkét fájlban.
- Új: `onallo-html.py`, amely a szerzőnek szánt egyfájlos előnézetet készíti; szöveg- vagy CSS-változás után futtasd újra.

- Új: [teljes oldal](../weboldal/tervek/tai-chi-tusrajzos/teljes-oldal/README.md) — a szerző kérésére a hat kapu és a három kincs a három blokk elé került, egy önálló HTML-ben. A beépítéskor ez a sorrend az irányadó.

## Nyitott
- A teljes oldal szerzői jóváhagyása; a külön nyitóképről (hero) lásd a teljes oldal README-jét.
- A dátummező formátuma a böngésző nyelvétől függ.
- Valódi képernyőolvasós próba nem volt.
