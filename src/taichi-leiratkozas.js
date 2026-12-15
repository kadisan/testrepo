// Egy kattintásos leiratkozás a heti Tai Chi-levélről. A link: /tai-chi/leiratkozas/?t=<azonosító>.
// A levelező programok linkellenőrzői nem futtatnak JavaScriptet, így ők nem iratkoztatnak le senkit.
const box = document.getElementById('leiratkozas');
const token = new URLSearchParams(location.search).get('t') || '';

function show(title, text) {
  box.innerHTML = '';
  const kicker = Object.assign(document.createElement('p'), {className: 'kicker', textContent: 'Írások'});
  const h1 = Object.assign(document.createElement('h1'), {textContent: title});
  box.append(kicker, h1);
  for (const line of text) {
    const p = document.createElement('p');
    p.innerHTML = line;
    box.append(p);
  }
}

(async () => {
  if (!/^[0-9a-f]{64}$/i.test(token)) {
    show('Ez a leiratkozási link nem teljes.', ['Másold be a levélben lévő teljes linket, vagy írj egy sort: <a href="mailto:melletted@sarkadisandor.hu">melletted@sarkadisandor.hu</a>, és leiratkoztatlak.']);
    return;
  }
  try {
    const response = await fetch('/tai-chi/api/leiratkozas', {
      method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify({t: token}),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.ok) {
      history.replaceState(null, '', location.pathname);
      show('Leiratkoztál.', ['Több heti levelet nem küldök. Köszönöm, hogy eddig olvastál.', 'Ha egyszer újra kérnéd, az <a href="/tai-chi/irasok/">Írások</a> oldalon bármikor feliratkozhatsz. Szerdánként pedig továbbra is szeretettel várlak.']);
    } else if (response.status === 404 || response.status === 400) {
      show('Ez a leiratkozási link nem érvényes.', ['Írj egy sort: <a href="mailto:melletted@sarkadisandor.hu">melletted@sarkadisandor.hu</a>, és leiratkoztatlak.']);
    } else throw new Error();
  } catch {
    show('Most nem sikerült leiratkoznod.', ['Próbáld újra egy perc múlva, vagy írj egy sort: <a href="mailto:melletted@sarkadisandor.hu">melletted@sarkadisandor.hu</a>.']);
  }
})();
