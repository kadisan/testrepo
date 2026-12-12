# Helen — Tengely és tempó, grafikai átadás és QA
2026. december 12. | A mellékelt HTML helyi Chromium-megjelenítésén és a fotós referenciákon alapul.

## A. Mozdulatok
- 1. Oldalra lépés: önálló generált tusrajz, a jobb támaszláb és a könnyű bal lábujjérintés ábrázolásával. Eredeti generált méret 1122×1402; az átadási fájl 1280×1600, felskálázva. Szakmai jóváhagyásra vár. A papír finoman texturált, nem pontosan egyszínű #F7F3EA.
- 2. Nyitás és 3. Faállás: csak kompozíciós tervezetek. Egy összetett generált illusztrációból kivágott részletek, eredetileg 300×390, illetve 310×405 px, felskálázva 1280×1600-ra. A részletesség nem felel meg egy natív 1600 px-es önálló rajznak. A harmadiknál a fejtartás és a térdhajlítás ellenőrzendő. Nem élesítendők. A pecsétet a harmadik tervből eltávolítottam.
- Mindháromnak PNG és WebP változata van. A jóváhagyott hero, CTA, Georgia és a weboldal forrása változatlan.

## B. Grafikai QA
| Téma | Megállapítás / javaslat |
|---|---|
| Hat kapu | 403, 411, 387, 421, 442, 447 px széles beágyazott képek. Asztalon 389 CSS px szélességgel jelennek meg, 2× kijelzőn legalább 778 px kellene. Mobilon 167 CSS px, 2×-n elegendőek. Az eredeti nagyobb fájlok nincsenek a csomagban; a puszta felskálázás nem ad valódi részletet. |
| Három kincs | 900×900 px források, 390 CSS px asztalon, 320 mobilon. A tusív jó összekötő elem, de a képek halványabbak, különösen Qi és Shen. A Shen holdjának túl szabályos papírszínű éle helyett a környezet ködét lágyítanám; a hold maradhat. |
| Vörös | A CSS-ben a #AA1804 többször szerepel, sötétebb #8C1303 is. A CTA és a pecsétek harmonizálnak; természetes pigmentárnyalatok ne legyenek erőszakkal egyszínűsítve. |
| Hullámok | A szürke elválasztók túlságosan sima, vektorszerű gesztusok. Egyetlen valódi szárazecset-nyom, ritkább alkalmazás, 2–3 eltérő lenyomat. |
| OG kép | Javasolt 1200×630, #F7F3EA, jobb oldalon a jóváhagyott teljes alak, bal oldalon Georgia: „Tengely és tempó” / „Találj vissza a saját ritmusodhoz.” Kis pecsét, CTA nélkül. A helyi előnézetben nincs og:image meta; a végleges HTML-ben ellenőrizendő. |
| Mobil | 390 CSS px-n nincs vízszintes túlcsordulás. A hat kapu 2 oszlopos, a három kincs egymás alatt, a blokk kb. 1916 CSS px magas. A kincseket 220–250 px képszélesség és kisebb függőleges távolság mellett próbálnám. A hero és a CTA olvasható; a Hová juthatsz el szövege jó ritmusú, ne terheljük meg három teljes szélességű illusztrációval. |

## Beillesztési javaslat
A három mozdulatot önálló vizuális hármasként, a Hová juthatsz el blokk bevezetése után, a négy állomás előtt helyezném el. Asztalon három egymás mellett, mobilon kompakt hármas vagy képek egymás után rövid képaláírással. A véglegesítéshez a 2. és 3. rajz önálló nagy felbontású újragenerálása és mindhárom póz szakmai jóváhagyása szükséges. A csomag nem tartalmaz módosított HTML-t.
