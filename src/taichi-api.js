// Tai Chi-jelentkezések fogadója (sarkadisandor.hu/tai-chi/api/jelentkezes).
// Külön Cloudflare Worker (sarkadi-tai-chi), külön Google Apps Script-projekt és táblázat.
// Független az Életutak visszahívásától és a zarándoklattól. Sikert csak akkor jelez,
// ha a tulajdonos fogadója visszaigazolta a mentést.
const MAX_BODY_BYTES = 12 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const GENERIC_ERROR = 'A jelentkezést most nem sikerült elküldeni. Próbáld újra, vagy hívj közvetlenül.';

export function reply(body, status = 200, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

export function receiverConfiguration(env) {
  const secret = env?.TAICHI_SECRET;
  if (typeof secret !== 'string' || secret.length < 32 || secret.length > 512) return null;
  try {
    const url = new URL(env.TAICHI_WEBHOOK_URL);
    if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' || url.port ||
        url.username || url.password || url.search || url.hash ||
        !/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname)) return null;
    return { url: url.href, secret };
  } catch {
    return null;
  }
}

export function sameOrigin(request) {
  if (request.headers.get('Sec-Fetch-Site')?.toLowerCase() === 'cross-site') return false;
  const origin = request.headers.get('Origin');
  return !origin || origin === new URL(request.url).origin;
}

export async function readBody(request) {
  const length = request.headers.get('Content-Length');
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_BODY_BYTES)) {
    throw new RangeError('body');
  }
  if (!request.body) throw new SyntaxError('body');
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let lengthRead = 0;
  let content = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      lengthRead += value.byteLength;
      if (lengthRead > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError('body');
      }
      content += decoder.decode(value, { stream: true });
    }
    content += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(content);
}

const TEXT_CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

// A heti szerdai óra vagy más időpont kérése, a zarándokutas Google-kérdések nélkül.
function validateTaiChi(input) {
  if (typeof input.requestId !== 'string' || !UUID.test(input.requestId)) return null;
  if (typeof input.name !== 'string' || typeof input.phone !== 'string' || typeof input.email !== 'string') return null;
  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  if (!name || name.length > 120 || /[\u0000-\u001f\u007f]/.test(name)) return null;
  // Név kötelező; az e-mail-cím és a telefonszám közül legalább az egyik (szerzői döntés, 2026-12-15).
  if (!phone && !email) return null;
  const digits = phone.replace(/\D/g, '');
  if (phone && (phone.length > 40 || !/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15)) return null;
  if (email && (email.length > 254 || !EMAIL.test(email))) return null;
  if (input.consent !== true) return null;
  if (input.website !== undefined && (typeof input.website !== 'string' || input.website.trim())) return null;
  const note = input.note === undefined ? '' : input.note;
  if (typeof note !== 'string' || note.length > 1000 || TEXT_CONTROL.test(note)) return null;
  // Önkéntes, bizalmas egészségi megjegyzés (különleges adat): csak külön, kifejezett hozzájárulással.
  const health = input.health === undefined ? '' : input.health;
  if (typeof health !== 'string' || health.length > 1000 || TEXT_CONTROL.test(health)) return null;
  if (health.trim() && input.healthConsent !== true) return null;
  let classDate = '';
  let otherTime = '';
  if (input.timeChoice === 'szerda') {
    const date = validDate(input.classDate);
    if (!date || date.getUTCDay() !== 3) return null;
    classDate = input.classDate;
  } else if (input.timeChoice === 'masik') {
    if (typeof input.otherTime !== 'string') return null;
    otherTime = input.otherTime.trim();
    if (otherTime.length < 3 || otherTime.length > 160 || TEXT_CONTROL.test(otherTime)) return null;
  } else {
    return null;
  }
  return {
    requestId: input.requestId.toLowerCase(),
    program: 'tai-chi',
    name, phone, email,
    timeChoice: input.timeChoice,
    classDate, otherTime,
    note: note.trim(),
    health: health.trim(),
    healthConsent: Boolean(health.trim()),
    consent: true,
  };
}

function trustedOutputRedirect(location, currentUrl) {
  try {
    const url = new URL(location, currentUrl);
    return url.protocol === 'https:' && url.hostname === 'script.googleusercontent.com' &&
      !url.port && !url.username && !url.password && !url.hash && url.pathname === '/macros/echo'
      ? url.href : null;
  } catch {
    return null;
  }
}

async function deliver(config, payload, fetcher, signal) {
  let currentUrl = config.url;
  let response = await fetcher(currentUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...payload, secret: config.secret }),
    redirect: 'manual',
    signal,
  });
  for (let redirects = 0; [301, 302, 303, 307, 308].includes(response.status); redirects++) {
    if (redirects >= 2) throw new Error('too_many_redirects');
    const next = trustedOutputRedirect(response.headers.get('Location'), currentUrl);
    if (!next) throw new Error(/accounts\.google\.com/.test(response.headers.get('Location') || '') ? 'google_login_required' : 'unexpected_redirect');
    // Release the discarded redirect body before opening Google's output URL.
    await response.body?.cancel();
    // Apps Script's ContentService redirects to Google-hosted output. Never
    // resend the secret or lead body to a redirect target, even for 307/308.
    currentUrl = next;
    response = await fetcher(currentUrl, {
      method: 'GET', headers: { Accept: 'application/json' }, redirect: 'manual', signal,
    });
  }
  if (!response.ok) throw new Error(`http_${response.status}`);
  const type = response.headers.get('Content-Type') || '';
  if (!/^application\/json(?:;|$)/i.test(type)) throw new Error('not_json');
  const result = await readBody(response);
  if (result?.ok !== true) throw new Error(typeof result?.error === 'string' ? result.error : 'unconfirmed');
  if (result.requestId !== payload.requestId) throw new Error('unconfirmed');
  return result;
}

export async function deliverWithRetry(config, payload, fetcher, signal, retryTimeoutsMs) {
  // Every retry carries the same validated requestId and data. The receiver's
  // durable deduplication and lock prevent another row or owner notification.
  for (let attempt = 0; ; attempt++) {
    if (signal.aborted) throw new Error('timeout');
    const controller = new AbortController();
    let rejectAbort;
    const aborted = new Promise((_, reject) => {rejectAbort = reject;});
    const abort = () => {controller.abort(); rejectAbort(new Error('timeout'));};
    signal.addEventListener('abort', abort, {once:true});
    let timer;
    try {
      const candidates = [deliver(config, payload, fetcher, controller.signal), aborted];
      if (attempt < retryTimeoutsMs.length) {
        candidates.push(new Promise((_, reject) => {
          timer = setTimeout(() => {controller.abort(); reject(new Error('attempt_timeout'));}, retryTimeoutsMs[attempt]);
        }));
      }
      return await Promise.race(candidates);
    } catch (error) {
      if (!controller.signal.aborted || signal.aborted || attempt >= retryTimeoutsMs.length) throw error;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    }
  }
}

export async function handleTaiChiRequest(request, env = {}, { fetcher = fetch, timeoutMs = 45000, retryTimeoutsMs = [8000, 16000] } = {}) {
  if (!sameOrigin(request)) return reply({ ok: false, error: 'A kérés erről az oldalról nem fogadható.' }, 403);
  const config = receiverConfiguration(env);
  if (request.method === 'GET') return reply({ enabled: Boolean(config) });
  if (request.method !== 'POST') return reply({ ok: false, error: 'Nem támogatott kérés.' }, 405, { Allow: 'GET, POST' });
  if (!config) return reply({ ok: false, error: 'Az online jelentkezés még nincs bekapcsolva. Hívj közvetlenül.' }, 503);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
    return reply({ ok: false, error: 'Hibás kérés.' }, 415);
  }
  let payload;
  try {
    const input = await readBody(request);
    payload = input && typeof input === 'object' && input.program === 'tai-chi' ? validateTaiChi(input) : null;
  } catch (error) {
    return reply({ ok: false, error: 'Hibás vagy túl hosszú kérés.' }, error instanceof RangeError ? 413 : 400);
  }
  if (!payload) return reply({ ok: false, error: 'Ellenőrizd a megadott adatokat és a hozzájárulást.' }, 400);

  const controller = new AbortController();
  let timeout;
  try {
    const result = await Promise.race([
      deliverWithRetry(config, payload, fetcher, controller.signal, retryTimeoutsMs),
      new Promise((_, reject) => {
        timeout = setTimeout(() => { controller.abort(); reject(new Error('timeout')); }, timeoutMs);
      }),
    ]);
    // A köszönő szöveg csak akkor említi a visszaigazoló levelet, ha az tényleg elment.
    return reply({ ok: true, requestId: payload.requestId, confirmationSent: result?.confirmationSent === true });
  } catch (error) {
    // A fogadó rövid hibakódja (pl. unauthorized, google_login_required) a hibakereséshez;
    // adatot vagy kulcsot nem tartalmaz.
    const reason = /^[a-z0-9_]{1,40}$/.test(error?.message || '') ? error.message : 'unknown';
    // Időtúllépés a mentés után is történhet: a böngésző ugyanazzal a requestId-vel
    // próbálkozik újra, a fogadó pedig a már mentett sort adja vissza.
    return reply({ ok: false, error: GENERIC_ERROR, retryable: true, reason }, controller.signal.aborted ? 504 : 502);
  } finally {
    clearTimeout(timeout);
  }
}
