// Isolated Tai Chi candidate; not wired into the production Worker. A successful response requires a confirmed
// durable write by the configured owner-controlled receiver.
const MAX_BODY_BYTES = 12 * 1024;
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

function receiverConfiguration(env) {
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

export function validateTaiChi(input,today){
 if(!input||typeof input!=="object"||Array.isArray(input)||typeof input.requestId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.requestId))return null;
 if(input.consent!==true||!["kesztyugyar","elsewhere"].includes(input.place)||typeof input.name!=="string"||typeof input.contact!=="string")return null;
 if(input.website!==undefined&&(typeof input.website!=="string"||input.website.trim()))return null;
 const name=input.name.trim(),contact=input.contact.trim(),message=input.message===undefined?"":input.message;
 if(!name||name.length>120||/[\u0000-\u001f\u007f]/.test(name)||typeof message!=="string"||message.length>1000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(message))return null;
 const email=contact.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact),phone=contact.length<=40&&/^\+?[\d\s().-]+$/.test(contact)&&contact.replace(/\D/g,"").length>=7&&contact.replace(/\D/g,"").length<=15;
 if(!email&&!phone)return null;
 let date=null,otherPlace="";
 if(input.place==="kesztyugyar"){
   if(typeof input.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(input.date))return null;
   const parsed=new Date(input.date+"T12:00:00Z");
   if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==input.date||parsed.getUTCDay()!==3||input.date<today)return null;
   date=input.date;
 }else{
   if(typeof input.otherPlace!=="string")return null;
   otherPlace=input.otherPlace.trim();
   if(!otherPlace||otherPlace.length>160||/[\u0000-\u001f\u007f]/.test(otherPlace))return null;
 }
 return {requestId:input.requestId.toLowerCase(),program:"tai-chi",place:input.place,date,otherPlace,name,contact,contactType:email?"email":"phone",message:message.trim(),consent:true};
}
export function budapestToday(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Budapest',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}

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

export async function handleTaiChiRequest(request, env = {}, { fetcher = fetch, timeoutMs = 45000, retryTimeoutsMs = [8000, 16000] } = {}) {
  if (!sameOrigin(request)) return reply({ ok: false, error: 'A kérés erről az oldalról nem fogadható.' }, 403);
  const config = receiverConfiguration(env);
  if (request.method === 'GET') return reply({ enabled: Boolean(config) });
  if (request.method !== 'POST') return reply({ ok: false, error: 'Nem támogatott kérés.' }, 405, { Allow: 'GET, POST' });
  if (!config) return reply({ ok: false, error: 'Az online Tai Chi-jelentkezés még nincs bekapcsolva. Hívj közvetlenül.' }, 503);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
    return reply({ ok: false, error: 'Hibás kérés.' }, 415);
  }
  let payload;
  try {
    payload = validateTaiChi(await readBody(request), budapestToday());
  } catch (error) {
    return reply({ ok: false, error: 'Hibás vagy túl hosszú kérés.' }, error instanceof RangeError ? 413 : 400);
  }
  if (!payload) return reply({ ok: false, error: 'Ellenőrizd a helyszínt, időpontot, nevet, elérhetőséget és adatkezelési jelölést.' }, 400);

  const controller = new AbortController();
  let timeout;
  try {
    // Promise.race also bounds custom fetch adapters that do not observe abort.
    const received = await Promise.race([
      deliverWithRetry(config, payload, fetcher, controller.signal, retryTimeoutsMs),
      new Promise((_, reject) => {
        timeout = setTimeout(() => { controller.abort(); reject(new Error('timeout')); }, timeoutMs);
      }),
    ]);
    return reply({ ok: true, requestId: payload.requestId, notificationSent: received.notificationSent === true });
  } catch {
    // A timeout may happen after the durable write. The browser must retain and
    // reuse requestId on retry; the receiver will return that same stored lead.
    return reply({ ok: false, error: GENERIC_ERROR, retryable: true }, controller.signal.aborted ? 504 : 502);
  } finally {
    clearTimeout(timeout);
  }
}
