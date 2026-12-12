// A kesztyűgyári szerdai Tai Chi-órák naptára — EZT A FÁJLT FRISSÍTSD.
//
// Sándor szóban jelzi, ha egy szerdán nincs óra (szünet, ünnep, terem foglalt),
// és az agent ide írja be. Az űrlap ezeket a napokat nem ajánlja fel,
// nem fogadja el, és helyettük a következő tényleges órát mutatja.
//
// Formátum: { tol: 'ÉÉÉÉ-HH-NN', ig: 'ÉÉÉÉ-HH-NN', ok: 'rövid ok, kisbetűvel' }
// Egyetlen elmaradó óránál a „tol” és az „ig” ugyanaz a nap.
// A lejárt sorokat nem kötelező törölni.
//
// A tusrajzos terv ugyanezt a listát használja:
// agy/weboldal/tervek/tai-chi-tusrajzos/fejlesztes-v5/join-core.mjs (szunetek) — a teszt figyeli, hogy egyezzen.

export const SZUNETEK = [
  {tol: '2026-12-16', ig: '2027-01-05', ok: 'téli szünet'},
];
