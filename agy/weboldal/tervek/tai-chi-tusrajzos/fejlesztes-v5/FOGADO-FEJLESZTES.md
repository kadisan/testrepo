# Fogadójelölt – fejlesztési napló
2026-12-07 · ChatGPT · nincs bekötve vagy telepítve

- tai-chi-api.mjs: a meglévő, elkülönített Életutak API biztonsági mechanizmusaira épülő külön jelölt, TAICHI_SECRET és TAICHI_WEBHOOK_URL konfigurációval. A válasz visszaadja az értesítés állapotát is.
- TaiChi.gs: külön Apps Script projekthez való jelölt, 15 oszlopos külön Tai Chi-munkalappal, zárral, deduplikációval, táblázatképlet-védelemmel. Tulajdonosi konfiguráció: TAICHI_SECRET, TAICHI_SPREADSHEET_ID, TAICHI_NOTIFICATION_EMAIL, TAICHI_SHEET_NAME (Tai Chi-jelentkezések vagy Tai Chi-jelentkezések – TESZT). A setupTaiChiSheet() futtatása csak a tulajdonos tesztprojektjében; a meglévő Életutak projektet nem szabad felülírni.
- tai-chi-api.test.mjs: újrafuttatható egység- és mock HTTP-tesztek.

A két jelöltbe szó szerint ugyanaz a tiszta validációs függvény került. Ennek közvetlenül futtatott ellenőrzése: 14/14 sikeres (nem Node tesztfuttatás):
- PASS: email
- PASS: phone elsewhere
- PASS: not Wednesday
- PASS: invalid calendar
- PASS: past
- PASS: invalid UUID
- PASS: missing consent
- PASS: invalid contact
- PASS: missing other place
- PASS: honeypot
- PASS: wrong name type
- PASS: long message
- PASS: hidden other place discarded
- PASS: hidden date discarded

Nyitott: Node teljes tesztfuttatás, Apps Script sandbox/stub teszt, útvonal bekötése, rate limit, adatkezelési verzió és órarend, teszt Google-munkalap, tényleges Gmail-próba, visszaigazolás, élesítés. Az e-mail küldés utáni, de állapotírás előtti hiba esetén duplikált e-mail elméletileg lehetséges; nem garantálunk exactly-once kézbesítést. Az örökölt API az upstream hibát általános 502-ként kezeli; külön 409/429 válasz és limit még fejlesztendő. A dátum érvényessége a jelenlegi naphoz kötött, régi próbák újrapróbálásának szabálya review-t igényel. Az Apps Script nincs telepítve; sem valós fogadó, sem adatküldés nincs. A v5 HTML továbbra is szimulált.
