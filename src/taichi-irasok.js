// A heti Tai Chi-írás oldala: betölti az aktuális (vagy a címben megadott napi) írást,
// és kezeli a feliratkozást. Az írás egy hétig olvasható, utána a „lejárt” nézet jelenik meg.
import {renderIras, escapeHtml, napNeve, napIg, olvasasiIdo, JOVOK_HTML} from './taichi-irasok-render.js';

const box = document.getElementById('iras');
const datum = (/^\/tai-chi\/irasok\/(\d{4}-\d{2}-\d{2})\/?$/.exec(location.pathname) || [])[1] || '';

function irasHtml(iras) {
  const link = `https://sarkadisandor.hu/tai-chi/irasok/${iras.datum}/`;
  return `<article>
  <p class="kicker">Heti Tai Chi · ${escapeHtml(napNeve(iras.megjelenes))}</p>
  <h1>${escapeHtml(iras.cim)}</h1>
  <p class="meta">${olvasasiIdo(iras.torzs)} perc olvasás · <span class="ido">Elérhető ${escapeHtml(napIg(iras.lejarat))}</span></p>
  <div class="szoveg">${renderIras(iras.torzs)}</div>
  <p class="tovabb">Ui.: Ha úgy érzed, hogy valakinek szüksége lehet erre, vagy hasznos lehet számára, küldd tovább neki <a href="${link}">ezt az írást</a> vagy <a href="https://sarkadisandor.hu/tai-chi/">a weboldalamat</a>.</p>
</article>`;
}

function mostKartya(most) {
  if (!most) return '';
  return `<div class="kartya"><p class="kicker" style="margin-bottom:8px">Most olvasható</p>
  <a class="cim" href="/tai-chi/irasok/${escapeHtml(most.datum)}/">${escapeHtml(most.cim)}</a>
  <p style="color:var(--muted);font-size:15px;margin-top:10px">Elérhető ${escapeHtml(napIg(most.lejarat))}</p></div>`;
}

function lejartHtml(data) {
  const sajat = data.most && data.iras && data.most.datum === data.iras.datum;
  return `<div class="lejart">
  <p class="kicker">Írások</p>
  <h1>${data.allapot === 'lejart' ? 'Ez az írás már nem olvasható.' : 'Hamarosan új írás jön.'}</h1>
  <p>Az írásaim hét napig érhetők el. Utána visszakerülnek a jegyzeteim közé, és tovább dolgozom velük.</p>
  ${sajat ? '' : mostKartya(data.most)}
  <p>Ha inkább gyakorolnál: szerdánként 10:30-tól várlak a Kesztyűgyárban.</p>
  ${JOVOK_HTML}
</div>`;
}

async function betolt() {
  try {
    const response = await fetch('/tai-chi/api/iras' + (datum ? `?d=${datum}` : ''), {headers: {Accept: 'application/json'}});
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error('unavailable');
    if (data.allapot === 'olvashato' && data.iras?.torzs) {
      box.innerHTML = irasHtml(data.iras);
      document.title = `${data.iras.cim} – Tengely és tempó`;
    } else {
      box.innerHTML = lejartHtml(data);
    }
  } catch {
    box.innerHTML = '<div class="lejart"><p class="kicker">Írások</p><h1>Az írást most nem sikerült betölteni.</h1><p>Próbáld újra egy perc múlva.</p></div>';
  }
}

const form = document.getElementById('feliratkozas');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const error = form.querySelector('.hiba');
  const button = form.querySelector('button');
  const email = form.email.value.trim();
  error.hidden = true;
  if (!form.email.checkValidity() || !email) {
    error.textContent = 'Ellenőrizd az e-mail-címet.';
    error.hidden = false;
    form.email.focus();
    return;
  }
  button.disabled = true;
  try {
    const response = await fetch('/tai-chi/api/feliratkozas', {
      method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      body: JSON.stringify({email, consent: true, website: form.website.value}),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'Most nem sikerült. Próbáld újra.');
    form.hidden = true;
    const thanks = form.parentNode.querySelector('.koszi');
    if (!data.welcomeSent) thanks.textContent = 'Köszönöm! Feliratkoztál; a következő írást e-mailben küldöm.';
    thanks.hidden = false;
    thanks.focus();
  } catch (e) {
    error.textContent = e.message;
    error.hidden = false;
  } finally {
    button.disabled = false;
  }
});

betolt();
