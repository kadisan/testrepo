// Same-origin callback endpoint. A successful response requires a confirmed
// durable write by the configured owner-controlled receiver.
const MAX_BODY_BYTES = 12 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PACKAGES = new Set(['', 'one', 'two', 'series', 'plus']);
const GENERIC_ERROR = 'A kérés beküldése most nem sikerült. Próbáld újra, vagy hívj közvetlenül.';

function reply(body, status = 200, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

// Two independent owner receivers: Életutak callbacks (CALLBACK_*) and Tai Chi
// sign-ups (TAICHI_*), each with its own Apps Script project, sheet and secret.
function receiverConfiguration(env, prefix = 'CALLBACK') {
  const secret = env?.[`${prefix}_SECRET`];
  if (typeof secret !== 'string' || secret.length < 32 || secret.length > 512) return null;
  try {
    const url = new URL(env[`${prefix}_WEBHOOK_URL`]);
    if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' || url.port ||
        url.username || url.password || url.search || url.hash ||
        !/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname)) return null;
    return { url: url.href, secret };
  } catch {
    return null;
  }
}

function sameOrigin(request) {
  if (request.headers.get('Sec-Fetch-Site')?.toLowerCase() === 'cross-site') return false;
  const origin = request.headers.get('Origin');
  return !origin || origin === new URL(request.url).origin;
}

async function readBody(request) {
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

// Tai Chi-jelentkezés (2026-12-14): a heti szerdai óra vagy más időpont kérése,
// a zarándokutas Google-kérdések nélkül. Ugyanaz a fogadó, külön táblázatlap.
function validateTaiChi(input) {
  if (typeof input.requestId !== 'string' || !UUID.test(input.requestId)) return null;
  if (typeof input.name !== 'string' || typeof input.phone !== 'string' || typeof input.email !== 'string') return null;
  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  if (!name || name.length > 120 || /[\u0000-\u001f\u007f]/.test(name)) return null;
  const digits = phone.replace(/\D/g, '');
  if (phone.length > 40 || !/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) return null;
  if (email.length > 254 || !EMAIL.test(email)) return null;
  if (input.consent !== true) return null;
  if (input.website !== undefined && (typeof input.website !== 'string' || input.website.trim())) return null;
  const note = input.note === undefined ? '' : input.note;
  if (typeof note !== 'string' || note.length > 1000 || TEXT_CONTROL.test(note)) return null;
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
    consent: true,
  };
}

function validate(input) {
  if (!input || Array.isArray(input) || typeof input !== 'object') return null;
  if (input.program === 'tai-chi') return validateTaiChi(input);
  if (typeof input.requestId !== 'string' || !UUID.test(input.requestId)) return null;
  if (typeof input.name !== 'string' || typeof input.phone !== 'string') return null;
  const name = input.name.trim();
  const phone = input.phone.trim();
  if (!name || name.length > 120 || /[\u0000-\u001f\u007f]/.test(name)) return null;
  const digits = phone.replace(/\D/g, '');
  if (phone.length > 40 || !/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) return null;
  if (input.consent !== true) return null;
  if (input.website !== undefined && (typeof input.website !== 'string' || input.website.trim())) return null;
  const reason = input.reason === undefined ? '' : input.reason;
  if (typeof reason !== 'string' || reason.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(reason)) return null;
  const packageId = input.package === undefined ? '' : input.package;
  if (!PACKAGES.has(packageId)) return null;
  const weekends = input.weekends === undefined ? [] : input.weekends;
  if (!Array.isArray(weekends) || weekends.length > 3 ||
      weekends.some(value => !Number.isInteger(value) || value < 0 || value > 2) ||
      new Set(weekends).size !== weekends.length) return null;
  return {
    requestId: input.requestId.toLowerCase(),
    name,
    phone,
    reason: reason.trim(),
    consent: true,
    package: packageId,
    weekends: [...weekends].sort(),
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
    if (redirects >= 2) throw new Error('receiver');
    const next = trustedOutputRedirect(response.headers.get('Location'), currentUrl);
    if (!next) throw new Error('receiver');
    // Release the discarded redirect body before opening Google's output URL.
    await response.body?.cancel();
    // Apps Script's ContentService redirects to Google-hosted output. Never
    // resend the secret or lead body to a redirect target, even for 307/308.
    currentUrl = next;
    response = await fetcher(currentUrl, {
      method: 'GET', headers: { Accept: 'application/json' }, redirect: 'manual', signal,
    });
  }
  if (!response.ok) throw new Error('receiver');
  const type = response.headers.get('Content-Type') || '';
  if (!/^application\/json(?:;|$)/i.test(type)) throw new Error('receiver');
  const result = await readBody(response);
  if (result?.ok !== true || result.requestId !== payload.requestId) throw new Error('unconfirmed');
  return result;
}

async function deliverWithRetry(config, payload, fetcher, signal, retryTimeoutsMs) {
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

export async function handleCallbackRequest(request, env = {}, { fetcher = fetch, timeoutMs = 45000, retryTimeoutsMs = [8000, 16000] } = {}) {
  if (!sameOrigin(request)) return reply({ ok: false, error: 'A kérés erről az oldalról nem fogadható.' }, 403);
  const config = receiverConfiguration(env);
  if (request.method === 'GET') {
    // ?tai-chi reports the separate Tai Chi receiver; the plain GET stays Életutak-only.
    if (new URL(request.url).searchParams.has('tai-chi')) return reply({ enabled: Boolean(receiverConfiguration(env, 'TAICHI')) });
    return reply({ enabled: Boolean(config) });
  }
  if (request.method !== 'POST') return reply({ ok: false, error: 'Nem támogatott kérés.' }, 405, { Allow: 'GET, POST' });
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
    return reply({ ok: false, error: 'Hibás kérés.' }, 415);
  }
  let input;
  try {
    input = await readBody(request);
  } catch (error) {
    return reply({ ok: false, error: 'Hibás vagy túl hosszú kérés.' }, error instanceof RangeError ? 413 : 400);
  }
  const taiChi = input?.program === 'tai-chi';
  const target = taiChi ? receiverConfiguration(env, 'TAICHI') : config;
  if (!target) {
    return reply({ ok: false, error: taiChi
      ? 'Az online jelentkezés még nincs bekapcsolva. Hívj közvetlenül.'
      : 'Az online visszahíváskérés még nincs bekapcsolva. Hívj közvetlenül.' }, 503);
  }
  let payload;
  try {
    payload = validate(input);
  } catch {
    return reply({ ok: false, error: 'Hibás vagy túl hosszú kérés.' }, 400);
  }
  if (!payload) return reply({ ok: false, error: 'Ellenőrizd a nevedet, telefonszámodat és a hozzájárulást.' }, 400);

  const controller = new AbortController();
  let timeout;
  try {
    // Promise.race also bounds custom fetch adapters that do not observe abort.
    await Promise.race([
      deliverWithRetry(target, payload, fetcher, controller.signal, retryTimeoutsMs),
      new Promise((_, reject) => {
        timeout = setTimeout(() => { controller.abort(); reject(new Error('timeout')); }, timeoutMs);
      }),
    ]);
    return reply({ ok: true, requestId: payload.requestId });
  } catch {
    // A timeout may happen after the durable write. The browser must retain and
    // reuse requestId on retry; the receiver will return that same stored lead.
    return reply({ ok: false, error: GENERIC_ERROR, retryable: true }, controller.signal.aborted ? 504 : 502);
  } finally {
    clearTimeout(timeout);
  }
}
