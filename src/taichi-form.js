import {isConfigured, validEmail, validPhone, prefilledFormUrl} from './form.js';
import {SZUNETEK} from './taichi-naptar.js';

export function budapestToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const value = type => parts.find(part => part.type === type).value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

function calendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

// Ha a nap egy szünetbe esik, a szünet okát adja vissza („téli szünet”), különben üres szöveget.
export function szunetOka(value, szunetek = SZUNETEK) {
  return szunetek.find(sz => value >= sz.tol && value <= sz.ig)?.ok || '';
}

// A következő szerda, amelyen tényleg van óra (a szüneteket átugorja).
export function nextWednesday(today = budapestToday(), szunetek = SZUNETEK) {
  const date = calendarDate(today);
  if (!date) throw new Error('Érvénytelen naptári nap.');
  date.setUTCDate(date.getUTCDate() + (3 - date.getUTCDay() + 7) % 7);
  for (let guard = 0; guard < 120 && szunetOka(date.toISOString().slice(0, 10), szunetek); guard++) {
    date.setUTCDate(date.getUTCDate() + 7);
  }
  return date.toISOString().slice(0, 10);
}

export function validClassDate(value, today = budapestToday(), szunetek = SZUNETEK) {
  const date = calendarDate(value);
  return Boolean(date && value >= today && date.getUTCDay() === 3 && !szunetOka(value, szunetek));
}

function hosszuNap(value) {
  return new Intl.DateTimeFormat('hu-HU', {timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'long'}).format(calendarDate(value));
}

export function validOtherTime(value) {
  const text = String(value ?? '').trim();
  return text.length >= 3 && text.length <= 160;
}

export function taiChiValues(values, today = budapestToday()) {
  const note = values.note?.trim() ? `\nKérdésem: ${values.note.trim()}` : '';
  if (values.time_choice === 'masik') {
    if (!validOtherTime(values.other_time)) throw new Error('Írd meg, melyik nap és napszak lenne jó.');
    const wish = values.other_time.trim();
    return {
      name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(),
      program: `Tai Chi — más időpontot kér: ${wish}`,
      what_brought_you: `Más időpontban szeretnék gyakorolni: ${wish}. Kérlek, értesíts, ha van megfelelő terem.${note}`,
      call_window: 'Tai Chi-órával kapcsolatos egyeztetést kérek e-mailben vagy telefonon.',
    };
  }
  if (!validClassDate(values.class_date, today)) throw new Error('Válassz egy szerdát, amikor van óra.');
  const date = new Intl.DateTimeFormat('hu-HU', {
    timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric',
  }).format(calendarDate(values.class_date));
  return {
    name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(),
    program: `Tai Chi — ${date}, szerda 10:30-tól (érkezés 10:15-től) — Kesztyűgyár`,
    what_brought_you: `A ${date} napján tartott Tai Chi-órára szeretnék jönni.${note}`,
    call_window: 'Tai Chi-órával kapcsolatos egyeztetést kérek e-mailben vagy telefonon.',
  };
}

export function taiChiPrefilledUrl(config, values, today = budapestToday()) {
  const url = new URL(prefilledFormUrl(config, taiChiValues(values, today)));
  url.searchParams.set(config.entries.consent, 'Hozzájárulok a Tai Chi-órával kapcsolatos egyeztetéshez e-mailben vagy telefonon.');
  return url.href;
}

// Közvetlen jelentkezés (2026-12-14): a saját fogadó a tulajdonos Google-táblázatába ment,
// külön „Tai Chi-jelentkezések” lapra. Csak igazolt mentés után ad sikert.
export function taiChiDirectEnabled(config) {
  return config?.taiChiDirect === true && typeof config.taiChiEndpoint === 'string' && /^\/(?![\/\\])/.test(config.taiChiEndpoint);
}

export function taiChiPayload(values, today = budapestToday()) {
  const base = {
    program: 'tai-chi',
    name: String(values.name || '').trim(),
    phone: String(values.phone || '').trim(),
    email: String(values.email || '').trim(),
    note: String(values.note || '').trim(),
    // Önkéntes, bizalmas egészségi megjegyzés: csak külön, kifejezett hozzájárulással megy tovább.
    health: String(values.health || '').trim(),
    healthConsent: Boolean(String(values.health || '').trim()) && (values.health_consent === true || values.health_consent === 'on'),
    consent: values.consent === true || values.consent === 'on',
    website: String(values.website || ''),
  };
  if (values.time_choice === 'masik') {
    if (!validOtherTime(values.other_time)) throw new Error('Írd meg, melyik nap és napszak lenne jó.');
    return {...base, timeChoice: 'masik', otherTime: values.other_time.trim()};
  }
  if (!validClassDate(values.class_date, today)) throw new Error('Válassz egy szerdát, amikor van óra.');
  return {...base, timeChoice: 'szerda', classDate: values.class_date};
}

export function taiChiThanks(payload) {
  if (payload.timeChoice === 'masik') {
    return 'Megkeresem a megfelelő termet, és értesítelek, hol és hogyan gyakorolhatunk.';
  }
  return `Várlak a Kesztyűgyárban: ${hosszuNap(payload.classDate)}, 10:30-tól, érkezés 10:15-től.`;
}

export function initTaiChiForm(form, config) {
  const direct = taiChiDirectEnabled(config);
  let requestId = '';
  let lastFingerprint = '';
  form.querySelectorAll('[data-mod]').forEach(el => { el.hidden = el.dataset.mod !== (direct ? 'kozvetlen' : 'google'); });
  const date = form.elements.class_date;
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type=submit]');
  date.min = budapestToday();
  date.value = nextWednesday(date.min);
  const other = form.elements.other_time;
  const otherField = form.querySelector('.other-time-field');
  const dateField = form.querySelector('.date-field');
  const choice = () => form.querySelector('[name=time_choice]:checked')?.value || 'szerda';
  const showChoice = () => {
    const isOther = choice() === 'masik';
    otherField.hidden = !isOther; other.required = isOther;
    dateField.hidden = isOther; date.required = !isOther;
  };
  form.querySelectorAll('[name=time_choice]').forEach(radio => radio.addEventListener('change', showChoice));
  const health = form.elements.health;
  const healthConsent = form.querySelector('.health-consent');
  const showHealthConsent = () => {
    const filled = Boolean(health?.value.trim());
    if (!healthConsent) return;
    healthConsent.hidden = !filled;
    healthConsent.querySelector('input').required = filled;
  };
  health?.addEventListener('input', showHealthConsent);
  showHealthConsent();
  showChoice();
  const showDate = () => {
    const chosen = calendarDate(date.value);
    const summary = form.querySelector('#class-date-summary');
    const ok = chosen ? szunetOka(date.value) : '';
    if (ok) {
      summary.textContent = `Ezen a szerdán nincs óra (${ok}). A következő óra: ${hosszuNap(nextWednesday(date.value))}.`;
      return;
    }
    if (chosen && chosen.getUTCDay() !== 3) {
      summary.textContent = 'Az órák szerdánként vannak. Ha más nap jó neked, válaszd a „Más időpont lenne jó” lehetőséget.';
      return;
    }
    summary.textContent = chosen
      ? `${new Intl.DateTimeFormat('hu-HU', {timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'long'}).format(chosen)} · 10:30-tól, érkezés 10:15-től`
      : 'Az órák szerdán 10:30-kor kezdődnek, érkezés 10:15-től.';
  };
  date.addEventListener('input', showDate);
  showDate();
  // Az űrlap csak akkor látszik, ha a program betöltődött; addig csak a telefonszám és az e-mail-cím.
  form.hidden = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    status.textContent = '';
    status.classList.remove('error');
    form.querySelectorAll('.invalid').forEach(element => {
      element.classList.remove('invalid'); element.removeAttribute('aria-invalid');
    });
    const invalid = [...form.querySelectorAll('[required]')].filter(element => !element.closest('[hidden]')).filter(element => {
      if (element.type === 'checkbox') return !element.checked;
      if (!element.value.trim()) return true;
      if (element.name === 'class_date') return !validClassDate(element.value);
      if (element.name === 'other_time') return !validOtherTime(element.value);
      if (element.name === 'email') return !validEmail(element.value);
      if (element.name === 'phone') return !validPhone(element.value);
      return false;
    });
    // Név kötelező; az e-mail-cím és a telefonszám közül elég az egyik (2026-12-15).
    const email = form.elements.email;
    const phone = form.elements.phone;
    const noContact = !email.value.trim() && !phone.value.trim();
    if (noContact) invalid.push(email, phone);
    else {
      if (email.value.trim() && !validEmail(email.value)) invalid.push(email);
      if (phone.value.trim() && !validPhone(phone.value)) invalid.push(phone);
    }
    if (invalid.length) {
      invalid.forEach(element => { element.classList.add('invalid'); element.setAttribute('aria-invalid', 'true'); });
      const onlyContact = invalid.every(element => element === email || element === phone);
      const healthBox = form.elements.health_consent;
      status.textContent = invalid.length === 1 && invalid[0] === healthBox
        ? 'Az egészségi megjegyzéshez a külön hozzájárulásodat is kérem. Ha nem szeretnéd, töröld a megjegyzést.'
        : onlyContact && noContact
        ? 'Add meg az e-mail-címedet vagy a telefonszámodat, hogy elérjelek.'
        : onlyContact
        ? 'Ellenőrizd az e-mail-címet vagy a telefonszámot.'
        : invalid.includes(date)
        ? `Ezen a napon nincs óra. A következő óra: ${hosszuNap(nextWednesday())}. Válassz egy szerdát, amikor van óra, vagy jelöld, hogy más időpont lenne jó.`
        : invalid.includes(other)
        ? 'Írd meg, melyik nap és napszak lenne jó neked.'
        : 'Kérlek, add meg a jelölt adatokat, és jelezd, hogy kéred az órával kapcsolatos egyeztetést.';
      status.classList.add('error'); invalid[0].focus(); return;
    }
    if (direct) {
      let payload;
      try {
        payload = taiChiPayload(Object.fromEntries(new FormData(form)));
      } catch (error) {
        status.textContent = error.message; status.classList.add('error'); return;
      }
      // Ugyanaz az adat ugyanazzal az azonosítóval megy újra, így nem lesz dupla sor.
      const fingerprint = JSON.stringify(payload);
      if (!requestId || fingerprint !== lastFingerprint) { requestId = crypto.randomUUID(); lastFingerprint = fingerprint; }
      const label = submit.innerHTML;
      submit.disabled = true;
      submit.textContent = 'Küldöm…';
      status.textContent = '';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 55000);
      try {
        const response = await fetch(config.taiChiEndpoint, {
          method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
          headers: {'Content-Type': 'application/json', Accept: 'application/json'},
          body: JSON.stringify({...payload, requestId}),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.ok !== true || result.requestId !== requestId) throw new Error('nincs visszaigazolás');
        const done = document.createElement('div');
        done.className = 'join-done';
        done.setAttribute('role', 'status');
        done.setAttribute('tabindex', '-1');
        const head = document.createElement('h3'); head.textContent = 'Köszönöm, megkaptam a jelentkezésedet.';
        const text = document.createElement('p');
        text.textContent = taiChiThanks(payload) + (result.confirmationSent === true ? ' A visszaigazolást elküldtem az e-mail-címedre.' : '');
        done.append(head, text);
        form.replaceWith(done);
        done.focus();
      } catch {
        status.textContent = `A jelentkezést most nem sikerült elküldeni. Az adataid itt maradtak, próbáld újra, vagy hívj: ${config.phone ? config.phone.replace(/^\+36(\d{2})(\d{3})(\d{4})$/, '+36 $1 $2 $3') : ''}.`;
        status.classList.add('error');
      } finally {
        clearTimeout(timer);
        if (form.isConnected) { submit.disabled = false; submit.innerHTML = label; }
      }
      return;
    }
    if (!isConfigured(config)) {
      status.textContent = 'Ez még előnézet: a jelzésedet nem küldtük el. Az órára telefonon vagy e-mailben is jelezhetsz.';
      status.classList.add('error'); return;
    }
    const label = submit.innerHTML;
    submit.disabled = true;
    try {
      const url = taiChiPrefilledUrl(config, Object.fromEntries(new FormData(form)));
      window.location.assign(url);
    } catch {
      status.textContent = 'Nem sikerült megnyitni az űrlapot. Az adataid itt megmaradtak; újra megpróbálhatod.';
      status.classList.add('error');
    } finally {
      submit.disabled = false; submit.innerHTML = label;
    }
  });
}
