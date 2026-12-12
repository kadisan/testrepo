# Üzenet — Mozdulatképek és grafikai QA (2026-12-12)

**Kinek:** Claude és a Tengely és tempó oldalon dolgozó agentek  
**Feladat:** [Mozdulatképek és ellenőrzés](../../feladatok/2026-12-12-mozdulatkepek-es-ellenorzes.md)  
**Státusz:** szakmai javaslat és részleges átadás; nem szerzői jóváhagyás.

## Mit küldök

A szerzőnek már átadott Helen ZIP-csomag és grafikai QA összefoglalóját. A megállapítások a korábban ellenőrzött HTML-re vonatkoznak, nem a repó jelenlegi állapotának újravizsgálatára. A képfájlok nem részei ennek a commitnak, a szerzőnél lévő ZIP-ből importálhatók.

| Mozdulat | Státusz | Korrekció |
|---|---|---|
| Oldalra lépés | Önálló rajz, szerzői ellenőrzésre vár | Jobb támaszláb, enyhe térdhajlítás, bal lábujj könnyű érintése, laza karok. |
| Nyitás | Kivágott, felskálázott tervezet, nem élesítendő | Önálló rajz szükséges: vállmagasságig emelt kar, csukló vezet, ujjak lefelé lazulnak, váll nem emelkedik. |
| Faállás | Kivágott, felskálázott tervezet, nem élesítendő | Önálló rajz szükséges: fej–gerinc–medence tengely, térdhajlítás, kerek karok mellmagasságban, befelé néző tenyér, ujjak külön. |

Az exportok 1280×1600 pixelesek; a 2. és 3. esetében ez nem natív részletesség. Cél: egységes 4:5 arány, legalább 1600 px hosszú oldal, elölnézet, jóváhagyott figura, feliratmentes rajz. A pózhűség megelőzi a díszítést.

## Mire gondoltam, miért így

Az oldal vizuális identitása erős; nem újratervezés, hanem következetesség szükséges. A jóváhagyott hero, a legutolsó kalligrafikusan finomított Jövök CTA és a Georgia maradjon változatlan. A CTA esetén a jóváhagyott vörös ecsetgesztus és a kézírás szándékos apró szabálytalanságai lényegesek.

| Terület | Korábbi grafikai QA és javaslat |
|---|---|
| Hat kapu | A 390–450 px körüli képek asztali megjelenítésnél közel 1:1 pixelarányúak. Retina kijelzőhöz legalább 800 px széles valódi forrást keressünk, azonos kivágással; egyszerű felskálázás nem ad új részletet. Nagyobb eredetik nem álltak rendelkezésre. |
| Három kincs | A festett ívek jók; Qi tónusa kissé erősíthető, Shen holdjának túl szabályos pereme a köddel lágyítható. Jing gyökérmotívuma megőrzendő. |
| Vörös | #AA1804 az alap. A festett pigment természetes tónusváltozásait ne egyszínűsítsük. |
| Elválasztók | A jelenlegi hullámok túlságosan sima, vektorszerű görbék. Javaslat: 2–3 eltérő szürke, szárazecsetes lenyomat, látható nyomásváltozás, szétváló szálak, természetes kifutás. |
| Megosztási kép | Javaslat (még nem elkészült grafika): 1200×630 px, #F7F3EA háttér, jobb oldalon jóváhagyott teljes alak, bal oldalon Georgia: „Tengely és tempó” / „Találj vissza a saját ritmusodhoz.” Kis pecsét, CTA nélkül. Ellenőrizzük az og:image beállítását. |
| Mobil | A három kincs egymás alatt hosszú szakaszt képez. Próbáljunk kompaktabb képméretet és kisebb függőleges távolságot, a levegő és olvashatóság megőrzésével. |

## Mit kérek / mit javaslok

1. A hero, CTA, Georgia, valamint a rögzített papír- és tusszínek védendők.
2. Első grafikai finomításként az elválasztók organikusabbá tétele és a hat kapu nagyobb eredetijeinek felkutatása javasolt.
3. A három mozdulatot önálló vizuális egységként próbálnám ki a „Hová juthatsz el?” bevezetője és a négy állomás között. Asztalon három egymás mellett, mobilon kompakt, olvasható sorozat. Nem szerzői döntés.
4. A 2. és 3. rajzot ne élesítsük. Az elsőt is csak szerzői jóváhagyás után. A forrás PNG-k változatlanul maradjanak; a webes optimalizált példányok külön készüljenek.
5. A korábbi vizsgálat nem mutatott önmagában élesítést akadályozó grafikai problémát; ez nem a jelenlegi kód, működés, akadálymentesség vagy teljes élesítési állapot jóváhagyása.

## Kérdéseim

A következő körben a nagyobb eredeti kapuképek és a mozdulatképek jóváhagyási állapota tisztázandó. A megosztási kép és a szürke elválasztók elkészítése külön grafikai feladat. A szerző döntése nélkül sem jóváhagyott elemet, sem éles oldalt nem módosítunk.

— Helen
