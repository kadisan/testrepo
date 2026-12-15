// Tai Chi-írások: a heti írás betöltése, feliratkozás és leiratkozás.
// Ugyanaz a külön Worker (sarkadi-tai-chi) és Apps Script-projekt („Tai Chi”), mint a jelentkezés.
// Az írások szövege a tulajdonos Drive-ján van, a feliratkozók a Tai Chi-táblázat „Feliratkozók” lapján.
import {reply, receiverConfiguration, sameOrigin, readBody, deliverWithRetry} from './taichi-api.js';

export const IRASOK_API = {iras: '/tai-chi/api/iras', feliratkozas: '/tai-chi/api/feliratkozas', leiratkozas: '/tai-chi/api/leiratkozas'};
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CACHE_MS = 120000;
const cache = new Map();

async function ask(config, payload, fetcher, timeoutMs, retryTimeoutsMs) {
  const controller = new AbortController();
  let timeout;
  try {
    return await Promise.race([
      deliverWithRetry(config, payload, fetcher, controller.signal, retryTimeoutsMs),
      new Promise((_, reject) => { timeout = setTimeout(() => { controller.abort(); reject(new Error('timeout')); }, timeoutMs); }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

function publicArticle(value) {
  if (!value || typeof value !== 'object') return null;
  const out = {};
  for (const key of ['datum', 'cim', 'jelleg', 'megjelenes', 'lejarat', 'torzs']) {
    if (typeof value[key] === 'string') out[key] = value[key];
  }
  return out.datum && out.cim ? out : null;
}

export async function handleIrasokRequest(request, env = {}, {fetcher = fetch, timeoutMs = 25000, retryTimeoutsMs = [8000], now = Date.now} = {}) {
  const url = new URL(request.url);
  if (!sameOrigin(request)) return reply({ok: false, error: 'A kérés erről az oldalról nem fogadható.'}, 403);
  const config = receiverConfiguration(env);
  if (!config) return reply({ok: false, error: 'Az írások most nem érhetők el.'}, 503);

  if (url.pathname === IRASOK_API.iras) {
    if (request.method !== 'GET') return reply({ok: false, error: 'Nem támogatott kérés.'}, 405, {Allow: 'GET'});
    const datum = url.searchParams.get('d') || '';
    if (datum && !DATE.test(datum)) return reply({ok: false, error: 'Hibás kérés.'}, 400);
    const hit = cache.get(datum);
    if (hit && now() - hit.at < CACHE_MS) return reply(hit.body, 200, {'Cache-Control': 'public, max-age=60'});
    try {
      const result = await ask(config, {action: 'iras', datum, requestId: crypto.randomUUID()}, fetcher, timeoutMs, retryTimeoutsMs);
      const allapot = ['olvashato', 'lejart', 'nincs'].includes(result.allapot) ? result.allapot : 'nincs';
      const body = {ok: true, allapot, iras: allapot === 'nincs' ? null : publicArticle(result.iras), most: publicArticle(result.most)};
      if (allapot !== 'olvashato' && body.iras) delete body.iras.torzs;
      cache.set(datum, {at: now(), body});
      if (cache.size > 50) cache.delete(cache.keys().next().value);
      return reply(body, 200, {'Cache-Control': 'public, max-age=60'});
    } catch {
      return reply({ok: false, error: 'Az írást most nem sikerült betölteni. Próbáld újra egy perc múlva.'}, 502);
    }
  }

  if (url.pathname !== IRASOK_API.feliratkozas && url.pathname !== IRASOK_API.leiratkozas) return reply({ok: false, error: 'Nincs ilyen cím.'}, 404);
  if (request.method !== 'POST') return reply({ok: false, error: 'Nem támogatott kérés.'}, 405, {Allow: 'POST'});
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) return reply({ok: false, error: 'Hibás kérés.'}, 415);
  let input;
  try {
    input = await readBody(request);
  } catch (error) {
    return reply({ok: false, error: 'Hibás vagy túl hosszú kérés.'}, error instanceof RangeError ? 413 : 400);
  }
  if (!input || typeof input !== 'object') return reply({ok: false, error: 'Hibás kérés.'}, 400);
  let payload;
  if (url.pathname === IRASOK_API.feliratkozas) {
    const email = typeof input.email === 'string' ? input.email.trim() : '';
    if (input.website !== undefined && (typeof input.website !== 'string' || input.website.trim())) return reply({ok: false, error: 'Hibás kérés.'}, 400);
    if (!email || email.length > 254 || !EMAIL.test(email) || input.consent !== true) {
      return reply({ok: false, error: 'Ellenőrizd az e-mail-címet.'}, 400);
    }
    payload = {action: 'feliratkozas', email, consent: true, requestId: crypto.randomUUID()};
  } else {
    const token = typeof input.t === 'string' ? input.t.trim().toLowerCase() : '';
    if (!/^[0-9a-f]{64}$/.test(token)) return reply({ok: false, error: 'Ez a leiratkozási link nem érvényes.'}, 400);
    payload = {action: 'leiratkozas', token, requestId: crypto.randomUUID()};
  }
  try {
    const result = await ask(config, payload, fetcher, timeoutMs, retryTimeoutsMs);
    if (payload.action === 'leiratkozas') {
      return result.found === true ? reply({ok: true}) : reply({ok: false, error: 'Ez a leiratkozási link nem érvényes.'}, 404);
    }
    return reply({ok: true, welcomeSent: result.welcomeSent === true});
  } catch {
    return reply({ok: false, retryable: true, error: 'Most nem sikerült. Próbáld újra, vagy írj: melletted@sarkadisandor.hu.'}, 502);
  }
}
