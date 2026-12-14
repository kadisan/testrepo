// A tusrajzos „Tengely és tempó” oldal (/tai-chi/) valódi jelentkezése.
// Az űrlap logikája közös: óranaptár, más időpont, Google-átadás (taichi-form.js).
import {isConfigured} from './form.js';
import {initTaiChiForm, taiChiDirectEnabled} from './taichi-form.js';

const config = window.SARKADI_CONFIG || {};
const panel = document.getElementById('join-preview');
const form = document.getElementById('callback-form');
const trigger = document.getElementById('join-trigger');
const individual = document.getElementById('individual-trigger');

if (form) {
  initTaiChiForm(form, config);
  if (isConfigured(config) || taiChiDirectEnabled(config)) panel.querySelector('.draft-note').hidden = true;
}

function openPanel(choice) {
  panel.hidden = false;
  trigger?.setAttribute('aria-expanded', 'true');
  if (choice) {
    const radio = form.querySelector(`[name=time_choice][value=${choice}]`);
    if (radio && !radio.checked) { radio.checked = true; radio.dispatchEvent(new Event('change', {bubbles: true})); }
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  panel.scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'});
  form.querySelector('[name=time_choice]:checked')?.focus({preventScroll: true});
}

trigger?.addEventListener('click', () => {
  if (panel.hidden) openPanel();
  else { panel.hidden = true; trigger.setAttribute('aria-expanded', 'false'); }
});
individual?.addEventListener('click', () => openPanel('masik'));
// A nyitókép „Jövök” ecsetvonása a gyakorlás blokkra visz: ott rögtön nyíljon is ki a jelentkezés.
document.querySelectorAll('a[href="#gyakorlas"]').forEach(link => link.addEventListener('click', () => {
  panel.hidden = false; trigger?.setAttribute('aria-expanded', 'true');
}));

// Régi és rövid horgonyok: a főoldal és a korábbi oldal hivatkozásai is a helyükre vigyenek.
const aliases = {'#tanar': 'about', '#rolam': 'about', '#kapcsolat': 'gyakorlas', '#tudnivalok': 'gyakorlas', '#jelentkezes': 'gyakorlas'};
function followHash() {
  const id = aliases[location.hash] || location.hash.slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  if (target.tagName === 'DETAILS') target.open = true;
  if (id === 'gyakorlas') { panel.hidden = false; trigger?.setAttribute('aria-expanded', 'true'); }
  if (aliases[location.hash]) target.scrollIntoView({block: 'start'});
}
followHash();
addEventListener('hashchange', followHash);
