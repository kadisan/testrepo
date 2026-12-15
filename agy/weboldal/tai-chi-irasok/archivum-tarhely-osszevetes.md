# Tai Chi-írások: hol legyen az archívum? — tárhelyek összevetése

Claude, 2026-12-15. Szerzői kérés: az írások 7 napig olvashatók, utána privát archívumba kerülnek, ahonnan a szerző később posztot vagy videót készít belőlük. Lehetőleg ne fizessen érte, és ne a Drive legyen.

## Mekkora adatról van szó?

Egy hatperces írás nagyjából 6–10 KB tiszta szöveg. Száz írás is csak körülbelül 1 MB. Fényképekkel együtt is legfeljebb néhány tíz MB. **A méret egyik szolgáltatásnál sem lesz korlát**, a döntés a kényelmen, a titkosságon és azon múlik, kell-e bankkártya.

## Összevetés (az adatok 2026. decemberiek, a hivatalos oldalakról)

| Tárhely | Ingyenes keret | Korlátok | Kell-e kártya | Mire jó nálunk |
|---|---|---|---|---|
| **Privát GitHub-tároló** (külön a nyilvános repótól) | Privát tárolók korlátlan számban, ingyen | Fájlonként 100 MiB; ajánlott tárolóméret 1 GB alatt (nem kemény határ) | Nem | **Archívum és mestermásolat.** Böngészőben szerkeszthető, minden változat visszakereshető, Claude és a Codex is dolgozhat belőle. |
| **Cloudflare Workers KV** | 1 GB tárhely, napi 100 000 olvasás, napi 1 000 írás | Egy érték legfeljebb 25 MiB; ugyanaz a kulcs másodpercenként egyszer írható | Nem (a meglévő ingyenes Workers-csomag része) | **A 7 napos megjelenítés.** Egy írás lejárati idővel tehető fel, és utána magától eltűnik az oldalról. |
| **Cloudflare D1** (adatbázis) | Fiókonként 5 GB, adatbázisonként 500 MB; napi 5 millió sor olvasás, 100 000 sor írás | A napi keret felett a lekérdezés hibát ad | Nem | Működne, de egy kis szöveggyűjteményhez fölösleges adatbázist kezelni. |
| **Cloudflare R2** (fájltároló) | Havi 10 GB, 1 millió írási és 10 millió olvasási művelet; kimenő forgalom díjtalan | A kereten felül GB-onként havi 0,015 USD | A bekapcsolásához a Cloudflare általában fizetési módot kér (bekapcsoláskor ellenőrizendő) | Nagy fájlokhoz, később videókhoz lesz jó. Szöveghez most túlzás. |
| Weboldal-csomag (a Worker statikus fájljai) | — | Ami ide kerül, az nyilvános | — | **Nem alkalmas:** a lejárt írás címe később is olvasható maradna. |
| A jelenlegi nyilvános repó | — | Nyilvános, a történet örökre megmarad | — | **Nem alkalmas** (döntésnapló, 2026-12-15). |
| Google Drive (összevetésül) | 15 GB, a Gmaillel közös | — | Nem | Működne, de a szerző nem ezt szeretné. |

## Javaslat: két ingyenes rész, kártya nélkül

1. **Privát GitHub-tároló, például `kadisan/tai-chi-irasok`.** Ez az archívum és a mestermásolat. Minden írás egy szövegfájl, az elején a címmel, a megjelenés napjával és a levél tárgyával. A tároló nem nyilvános, és a lejárt írás itt is megmarad a szerző későbbi munkájához.
2. **Cloudflare Workers KV a 7 napra.** Megjelenéskor egy automatikus lépés feltölti az írást a KV-ba 7 napos lejárattal. A `/tai-chi/irasok/` oldal onnan olvassa. A lejárat után a KV magától törli, és az oldal a „már nem olvasható” állapotot mutatja. Ehhez senkinek nem kell semmit kézzel levennie.

Költség: 0 Ft. Ötvenszeres forgalomnál is bőven a keretben marad: egy írás egy olvasása egy KV-olvasás a napi 100 000-ből.

Az R2-t akkor érdemes elővenni, amikor a saját videók tárolása is szóba kerül. Addig nem kell.

## Nyitott kérdés a szerzőnek

- Létrehozható-e a privát `tai-chi-irasok` tároló a kadisan GitHub-fiókban? Ezt a szerző hozza létre, vagy jóváhagyja, hogy Claude hozza létre.
- A KV-hoz a meglévő Cloudflare-kiadási kulcsnak KV-jogosultság is kell. Ezt a bekötéskor ellenőrizzük, a kulcs értéke nem kerül a chatbe.

## Források

- Cloudflare R2 árak: https://developers.cloudflare.com/r2/pricing/
- Cloudflare Workers KV korlátok: https://developers.cloudflare.com/kv/platform/limits/
- Cloudflare Workers KV árak: https://developers.cloudflare.com/kv/platform/pricing/
- Cloudflare D1 árak és korlátok: https://developers.cloudflare.com/d1/platform/pricing/, https://developers.cloudflare.com/d1/platform/limits/
- GitHub, nagy fájlok és tárolóméret: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
