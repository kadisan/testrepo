import {handleCallbackRequest} from '../src/callback-api.js';

const host = 'sarkadisandor.hu';
const prefix = '/eletutak-talalkozasa';
// The previous published offer and its legal/translated pages remain available
// independently of this release. Do not change the old Pages production build.
const legacyOrigin = 'https://b5ead318.eletutak-talalkozasa.pages.dev';
const callbackOrigin = 'https://sarkadi-kapcsolat.pages.dev';
const taiChiApi = '/tai-chi/api/jelentkezes';
// Tai Chi-írások (2026-12-15): ugyanaz a külön Worker szolgálja ki, mint a jelentkezést.
const taiChiIrasokApi = ['/tai-chi/api/iras', '/tai-chi/api/feliratkozas', '/tai-chi/api/leiratkozas'];
const irasPermalink = /^\/tai-chi\/irasok\/(\d{4}-\d{2}-\d{2})\/?$/;
const files = new Set([
  '/', '/index.html', '/tai-chi', '/tai-chi/', '/tai-chi/index.html',
  '/tai-chi/adatkezeles', '/tai-chi/adatkezeles/', '/tai-chi/adatkezeles/index.html',
  '/tai-chi/irasok', '/tai-chi/irasok/', '/tai-chi/irasok/index.html',
  '/tai-chi/leiratkozas', '/tai-chi/leiratkozas/', '/tai-chi/leiratkozas/index.html',
  '/config.js', '/robots.txt', '/sitemap.xml', '/release-version.json',
  '/favicon.ico', '/favicon-16.png', '/favicon-32.png',
  '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/forest-canopy.webp',
]);

function sitePath(path) {
  return files.has(path) || ['/assets/', '/images/', '/letoltes/', '/font-licenses/'].some(p => path.startsWith(p));
}

async function legacy(request, fetcher) {
  const original = new URL(request.url);
  const target = new URL(original.pathname + original.search, legacyOrigin);
  const headers = new Headers(request.headers);
  for (const name of ['cookie', 'authorization', 'host']) headers.delete(name);
  const response = await fetcher(new Request(target, {method:request.method, headers, redirect:'manual'}));
  const output = new Headers(response.headers);
  const location = output.get('Location');
  if (location) {
    const next = new URL(location, target);
    if ([legacyOrigin, 'https://eletutak-talalkozasa.pages.dev'].includes(next.origin)) {
      next.protocol = 'https:'; next.hostname = host;
      output.set('Location', next.href);
    }
  }
  return new Response(response.body, {status:response.status, statusText:response.statusText, headers:output});
}

async function callback(request, fetcher) {
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (request.headers.get('Sec-Fetch-Site')?.toLowerCase() === 'cross-site' || (origin && origin !== url.origin)) {
    return Response.json({ok:false,error:'A kérés erről az oldalról nem fogadható.'},{status:403});
  }
  if (!['GET','POST'].includes(request.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, POST'}});
  const headers = new Headers({Accept:'application/json',Origin:callbackOrigin});
  if (request.headers.has('Content-Type')) headers.set('Content-Type',request.headers.get('Content-Type'));
  // Only the owner-controlled production API receives the form body. Cookies,
  // authorization and the original browser headers are never forwarded.
  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(),50000);
  try {
    // Cloudflare supports manual/follow redirects; "error" is not implemented.
    // Keep the body on this exact backend URL and reject unexpected output.
    const response = await fetcher(callbackOrigin+prefix+'/api/callback', {
      method:request.method,headers,...(request.method==='POST'?{body:request.body}:{}),
      redirect:'manual',signal:controller.signal,
    });
    if (!/^application\/json(?:;|$)/i.test(response.headers.get('Content-Type')||'')) throw new Error('Unconfirmed API response');
    return new Response(response.body,{status:response.status,headers:{
      'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff',
    }});
  } catch {
    return Response.json({ok:false,retryable:true,error:'A kérés rögzítését most nem tudtuk visszaigazolni.'}, {
      status:controller.signal.aborted?504:502,headers:{'Cache-Control':'no-store, max-age=0'},
    });
  } finally {clearTimeout(timeout);}
}

export async function handleSiteRequest(request, env = {}, {fetcher = fetch} = {}) {
  const url = new URL(request.url);
  const preview = url.hostname.endsWith('.workers.dev');
  if (![host, 'www.'+host].includes(url.hostname) && !preview) return new Response('Not found', {status:404});
  if (url.pathname === taiChiApi || taiChiIrasokApi.includes(url.pathname)) {
    // A Tai Chi-jelentkezés külön Workerben fut (sarkadi-tai-chi), saját titkokkal.
    return env.TAICHI?.fetch ? env.TAICHI.fetch(request) : Response.json(
      {ok:false,error:'Az online jelentkezés még nincs bekapcsolva. Hívj közvetlenül.'},
      {status:503,headers:{'Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff'}});
  }
  const landing = url.pathname === prefix || url.pathname.startsWith(prefix+'/');
  const permalink = irasPermalink.exec(url.pathname);
  const known = sitePath(url.pathname) || landing || Boolean(permalink);
  if (!known) return preview ? new Response('Not found', {status:404}) : fetcher(request);

  if (url.protocol !== 'https:' || url.hostname === 'www.'+host ||
      ['/index.html','/tai-chi','/tai-chi/index.html','/tai-chi/adatkezeles','/tai-chi/adatkezeles/index.html',prefix,prefix+'/index.html'].includes(url.pathname) ||
      ['/tai-chi/irasok','/tai-chi/irasok/index.html','/tai-chi/leiratkozas','/tai-chi/leiratkozas/index.html'].includes(url.pathname) ||
      (permalink && !url.pathname.endsWith('/'))) {
    url.protocol = 'https:';
    if (!preview) url.hostname = host;
    if (url.pathname === '/index.html') url.pathname = '/';
    if (['/tai-chi','/tai-chi/index.html'].includes(url.pathname)) url.pathname = '/tai-chi/';
    if (['/tai-chi/adatkezeles','/tai-chi/adatkezeles/index.html'].includes(url.pathname)) url.pathname = '/tai-chi/adatkezeles/';
    if ([prefix,prefix+'/index.html'].includes(url.pathname)) url.pathname = prefix+'/';
    for (const page of ['/tai-chi/irasok', '/tai-chi/leiratkozas']) {
      if ([page, page+'/index.html'].includes(url.pathname)) url.pathname = page+'/';
    }
    if (permalink && !url.pathname.endsWith('/')) url.pathname += '/';
    return Response.redirect(url.href, 308);
  }
  if (url.pathname === prefix+'/api/callback') {
    // Opening the home page first must not accidentally activate the new offer.
    return env.LANDING_ENABLED === 'true' ? callback(request,fetcher) : handleCallbackRequest(request, {}, {fetcher});
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', {status:405, headers:{Allow:'GET, HEAD'}});
  }
  if (landing && (env.LANDING_ENABLED !== 'true' || ![prefix+'/',prefix+'/adatkezeles/'].includes(url.pathname))) {
    return legacy(request, fetcher);
  }
  if (!env.ASSETS?.fetch) return new Response('Temporarily unavailable', {status:503});
  // Egy írás állandó címe (/tai-chi/irasok/ÉÉÉÉ-HH-NN/) ugyanazt az oldalt kapja; a dátumot az oldal olvassa ki.
  const response = await env.ASSETS.fetch(permalink ? new Request(new URL('/tai-chi/irasok/', url), request) : request);
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  if (preview) headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
  if (url.pathname === '/config.js' || url.pathname === '/release-version.json') {
    headers.set('Cache-Control','no-store, max-age=0');
  } else if (/^text\/html/i.test(headers.get('Content-Type') || '')) {
    headers.set('Cache-Control','no-cache');
  }
  return new Response(response.body, {status:response.status, statusText:response.statusText, headers});
}

export default {fetch:(request, env)=>handleSiteRequest(request, env)};
