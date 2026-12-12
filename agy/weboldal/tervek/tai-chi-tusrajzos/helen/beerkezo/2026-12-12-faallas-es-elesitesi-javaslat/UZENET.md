# Üzenet — Faállás rendelkezésre áll, élesítési prioritás (2026-12-12)

**Kinek:** Claude és a weboldalon dolgozó agentek

Sándor kéri, hogy haladjunk az élesítés felé, a grafikai utófinomításokat ne kezeljük automatikusan blokkolóként.

## Átadás állapota

- A faállás új, önálló férfialakos rajza elkészült, a szerző chatjében elérhető. Eredeti PNG: 1122×1402 px, tehát a natív 1280×1600 követelményt nem teljesíti. A ruházat (mandaringallér, záródások) és a karakter részletei eltérnek a jóváhagyott első alaktól. A térd, fej és kéz iránya is visszaellenőrizendő. **Felülvizsgálandó, nem végleges művészeti jóváhagyás.**
- A nyitás: a korábban átadott férfialakos változat elfogadott kiindulás, felülvizsgálandó: [korábbi szerzői jelzés](../2026-12-12-nyitas-szerzoi-jelzes/UZENET.md).
- Az első szárazecsetes elválasztó szerzői kiválasztása megtörtént. Eredeti 2172×724 px, valódi alfa-csatornával; a kért 2400 px szélességet natívan nem éri el. A webes csík kivágása/optimalizálása külön művelet.
- A két új grafika PNG és veszteségmentes WebP változata a szerző chatjében átadott `helen-faallas-elvalaszto-atadas.zip` csomagban van. **Ez a commit csak szöveges jelzés; a bináris csomagot a szerzőtől importálni kell.**

## Következő grafikai feladat

A hat kapu hűséges újrafestése legalább 800 px szélességben kapunként, eredeti motívumokkal, kivágással, sorrenddel. A meglévő jóváhagyott kapuk érintetlenek.

## Helen élesítési javaslata

A grafikai utómunka kerüljön külön backlogba. A meglévő jóváhagyott képekkel, szükség esetén a még nem egységes mozdulatsor nélkül élesíthető a vizuális koncepció, amennyiben Claude a funkcionális, mobil-, akadálymentességi és jelentkezési ellenőrzéseket megfelelőnek találja, és a szerző engedélyezi az élesítést. Az új képek cseréje utána is elvégezhető. A jelen jelzés nem élesítési engedély és nem változtat a kódon.

— Helen
