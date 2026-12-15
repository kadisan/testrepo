import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { handleTaiChiRequest } from '../src/taichi-api.js';
import { handleCallbackRequest } from '../src/callback-api.js';
import { handleSiteRequest } from '../scripts/site-domain-worker.mjs';
import { taiChiPayload, taiChiDirectEnabled, taiChiThanks } from '../src/taichi-form.js';

const origin = 'https://sarkadisandor.hu';
const endpoint = origin + '/tai-chi/api/jelentkezes';
const requestId = '33d9a455-a930-42d0-912d-9127080f2f44';
const eletutak = {
  CALLBACK_SECRET: 'a-test-secret-at-least-thirty-two-characters-long',
  CALLBACK_WEBHOOK_URL: 'https://script.google.com/macros/s/DEPLOYMENT_ID/exec',
};
const env = {
  TAICHI_SECRET: 'a-separate-tai-chi-secret-of-thirty-two-plus-chars',
  TAICHI_WEBHOOK_URL: 'https://script.google.com/macros/s/TAICHI_DEPLOYMENT/exec',
};
const signup = {
  requestId, program: 'tai-chi', name: 'Próba Anna', phone: '+36 30 123 4567', email: 'anna@example.com',
  timeChoice: 'szerda', classDate: '2027-01-06', note: 'Kezdő vagyok.', consent: true, website: '',
};
const post = body => new Request(endpoint, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body),
});

test('the Tai Chi form builds a clean payload without the walking questions', () => {
  const values = { name: ' Próba Anna ', phone: '+36 30 123 4567', email: 'anna@example.com', time_choice: 'szerda', class_date: '2027-01-06', note: '', consent: 'on' };
  const payload = taiChiPayload(values, '2026-12-14');
  assert.deepEqual(Object.keys(payload).sort(), ['classDate', 'consent', 'email', 'health', 'healthConsent', 'name', 'note', 'phone', 'program', 'timeChoice', 'website']);
  assert.equal(payload.name, 'Próba Anna');
  assert.equal(payload.consent, true);
  const other = taiChiPayload({ ...values, time_choice: 'masik', other_time: 'kedd este' }, '2026-12-14');
  assert.equal(other.otherTime, 'kedd este');
  assert.equal(other.classDate, undefined);
  assert.throws(() => taiChiPayload({ ...values, class_date: '2027-01-07' }, '2026-12-14'));
  assert.match(taiChiThanks(payload), /Kesztyűgyárban: január 6\., szerda, 10:30-tól/);
});

test('direct mode stays off unless explicitly enabled with a same-site endpoint', () => {
  assert.equal(taiChiDirectEnabled({}), false);
  assert.equal(taiChiDirectEnabled({ taiChiDirect: true, taiChiEndpoint: '/tai-chi/api/jelentkezes' }), true);
  assert.equal(taiChiDirectEnabled({ taiChiDirect: true, callbackEndpoint: '/eletutak-talalkozasa/api/callback' }), false, 'az Életutak címe nem tartalék');
  assert.equal(taiChiDirectEnabled({ taiChiDirect: true, taiChiEndpoint: 'https://evil.invalid/x' }), false);
  assert.equal(taiChiDirectEnabled({ taiChiDirect: true, taiChiEndpoint: '//evil.invalid/x' }), false);
});

test('the API forwards a valid Tai Chi sign-up and rejects bad dates or a filled trap field', async () => {
  let sent, sentTo;
  const fetcher = async (url, init) => { sentTo = url; sent = JSON.parse(init.body); return Response.json({ ok: true, requestId }); };
  const response = await handleTaiChiRequest(post(signup), env, { fetcher });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, requestId, confirmationSent: false });
  assert.equal(sent.program, 'tai-chi');
  assert.equal(sent.classDate, '2027-01-06');
  assert.equal(sent.secret, env.TAICHI_SECRET, 'a Tai Chi saját kulcsa');
  assert.equal(sentTo, env.TAICHI_WEBHOOK_URL, 'a Tai Chi saját fogadója, nem az Életutaké');
  const off = await handleTaiChiRequest(post(signup), eletutak, { fetcher: () => assert.fail('no fallback to the Életutak receiver') });
  assert.equal(off.status, 503, 'az Életutak kulcsaival nem működik');
  assert.deepEqual(await (await handleTaiChiRequest(new Request(endpoint), env)).json(), { enabled: true });
  assert.deepEqual(await (await handleTaiChiRequest(new Request(endpoint), eletutak)).json(), { enabled: false });
  const rejected = await handleTaiChiRequest(post(signup), env, { fetcher: async () => Response.json({ ok: false, error: 'unauthorized' }), retryTimeoutsMs: [] });
  assert.equal(rejected.status, 502);
  assert.equal((await rejected.json()).reason, 'unauthorized', 'a fogadó hibakódja látszik');
  const login = await handleTaiChiRequest(post(signup), env, { fetcher: async () => new Response(null, { status: 302, headers: { Location: 'https://accounts.google.com/ServiceLogin' } }), retryTimeoutsMs: [] });
  assert.equal((await login.json()).reason, 'google_login_required');
  const notTaiChi = await handleTaiChiRequest(post({ ...signup, program: 'eletutak' }), env, { fetcher: () => assert.fail('no write') });
  assert.equal(notTaiChi.status, 400);
  for (const bad of [{ classDate: '2027-01-07' }, { classDate: '2027-02-31' }, { email: 'nem-email' }, { website: 'spam' },
    { timeChoice: 'masik', otherTime: 'x' }, { consent: false }, { timeChoice: 'barmikor' }]) {
    const res = await handleTaiChiRequest(post({ ...signup, ...bad }), env, { fetcher: () => assert.fail('no write') });
    assert.equal(res.status, 400, JSON.stringify(bad));
  }
});

test('the site sends only /tai-chi/api/jelentkezes to the separate Tai Chi Worker; Életutak keeps its own API', async () => {
  let seen;
  const TAICHI = { fetch: async req => { seen = new URL(req.url).pathname; return Response.json({ ok: true }); } };
  const res = await handleSiteRequest(post(signup), { TAICHI }, { fetcher: () => assert.fail('no origin fetch') });
  assert.equal(res.status, 200);
  assert.equal(seen, '/tai-chi/api/jelentkezes');
  const missing = await handleSiteRequest(post(signup), {}, { fetcher: () => assert.fail('no origin fetch') });
  assert.equal(missing.status, 503);
  const callback = await handleSiteRequest(new Request(origin + '/eletutak-talalkozasa/api/callback'), { TAICHI: { fetch: () => assert.fail('Életutak must not reach Tai Chi') } },
    { fetcher: () => assert.fail('no origin fetch') });
  assert.equal(callback.status, 200);
  assert.equal(typeof handleCallbackRequest, 'function');
});

function harness({ now = '2026-12-15T12:00:00Z', legacyRows = null } = {}) {
  const sheets = new Map();
  const makeSheet = rows => ({
    rows,
    getLastRow: () => rows.length,
    appendRow: values => rows.push([...values]),
    setFrozenRows() {},
    getRange(row, column, count = 1, columns = 1) {
      return {
        getValues: () => rows.slice(row - 1, row - 1 + count).map(v => v.slice(column - 1, column - 1 + columns)),
        setValues: values => { values.forEach((v, i) => { const r = rows[row - 1 + i] ||= []; v.forEach((cell, j) => { r[column - 1 + j] = cell; }); }); },
        getValue: () => rows[row - 1][column - 1],
        setValue(value) { rows[row - 1][column - 1] = value; },
        createTextFinder(value) {
          return { matchEntireCell() { return this; }, useRegularExpression() { return this; },
            findNext() { const i = rows.findIndex((v, idx) => idx >= row - 1 && v[column - 1] === value); return i >= 0 ? { getRow: () => i + 1 } : null; } };
        },
      };
    },
  });
  sheets.set('Jelentkezések', makeSheet(legacyRows || []));
  const clock = { now: new Date(now).getTime() };
  const triggers = [];
  class FakeDate extends Date { constructor(...args) { if (args.length) super(...args); else super(clock.now); } }
  const messages = [];
  let held = false;
  const properties = new Map();
  const logs = [];
  const spreadsheet = {
    getSheetByName: name => sheets.get(name) || null,
    insertSheet: name => { const s = makeSheet([]); sheets.set(name, s); return s; },
    getSheets: () => [{ setName() {} }],
    setSpreadsheetTimeZone() {},
    getId: () => 'taichi-sheet',
    getUrl: () => 'https://docs.google.com/spreadsheets/d/taichi-sheet' };
  const context = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => properties.get(key) ?? null, setProperty: (k, v) => properties.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock() { held = true; return true; }, hasLock: () => held, releaseLock() { held = false; } }) },
    SpreadsheetApp: { openById: () => spreadsheet, create: () => spreadsheet, flush() {} },
    MailApp: { sendEmail(message) { messages.push(message); }, getRemainingDailyQuota: () => 100 },
    Date: FakeDate,
    ScriptApp: {
      getProjectTriggers: () => [...triggers],
      deleteTrigger: trigger => triggers.splice(triggers.indexOf(trigger), 1),
      newTrigger: handler => ({ timeBased: () => ({ everyHours: hours => ({ create: () => triggers.push({ handler, hours, getHandlerFunction: () => handler }) }) }) }),
    },
    Utilities: { getUuid: () => '0f0e0d0c-0b0a-4908-8706-050403020100',
      formatDate: (date, zone, format) => format === 'XXX' ? '+01:00' : format === 'yyyy-MM-dd' ? date.toISOString().slice(0, 10) : date.toISOString().replace('T', ' ').slice(0, 19), DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (a, v, c) => Array.from(createHash(a).update(v, c).digest()) },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: text => ({ text, setMimeType() { return this; } }) },
    console: { log(line) { logs.push(line); } },
  };
  runInNewContext(readFileSync(new URL('../integrations/tai-chi/Code.gs', import.meta.url), 'utf8'), context);
  context.beallitas();
  const secret = properties.get('TAICHI_SECRET');
  assert.ok(secret.length >= 32, 'a beállítás saját kulcsot hoz létre');
  assert.ok(logs.every(line => !line.includes(secret)), 'a kulcs nem kerül a naplóba');
  return { sheets, messages, secret, context, clock, triggers,
    submit: (body, key = secret) => JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ ...body, secret: key }) } }).text) };
}

test('the separate Tai Chi Apps Script saves sign-ups once, in its own spreadsheet, with a Tai Chi notification', () => {
  const script = harness();
  assert.equal(script.submit(signup, eletutak.CALLBACK_SECRET).error, 'unauthorized', 'az Életutak kulcsa itt nem érvényes');
  const first = script.submit(signup);
  const again = script.submit(signup);
  assert.equal(first.ok, true);
  assert.equal(again.duplicate, true);
  const sheet = script.sheets.get('Jelentkezések');
  assert.equal(sheet.rows.length, 2);
  assert.equal(sheet.rows[0][5], 'Melyik órára?');
  assert.equal(sheet.rows[1][5], '2027. január 6., szerda 10:30 — Kesztyűgyár');
  assert.equal(sheet.rows[1][4], 'anna@example.com');
  assert.equal(script.messages.length, 2, 'értesítés a tulajdonosnak + egy visszaigazolás, ismétléskor sem több');
  assert.equal(script.messages[0].subject, 'Tai Chi — új jelentkezés');
  assert.equal(script.messages[1].to, 'anna@example.com');
  assert.equal(script.messages[1].subject, 'Várlak szerdán: január 6., 10:30 — Tai Chi');
  assert.equal(script.messages[1].replyTo, 'melletted@sarkadisandor.hu');
  assert.match(script.messages[1].body, /^Kedves Próba Anna!/);
  assert.match(script.messages[1].body, /2027\. január 6\., szerda, 10:30-tól \(érkezés 10:15-től\)/);
  assert.match(script.messages[1].body, /A részvételnek fix díja nincs, önkéntes adománnyal támogathatod a munkámat\./);
  assert.doesNotMatch(script.messages[1].body, /ingyenes/);
  assert.equal(sheet.rows[0][12], 'Visszaigazolás és emlékeztető');
  assert.equal(sheet.rows[1][11], "'2027-01-06");
  assert.equal(sheet.rows[1][12], 'Visszaigazolás elküldve');
  assert.match(script.messages[0].body, /Próba Anna/);
  assert.equal(script.submit({ ...signup, name: 'Más név' }).error, 'request_id_conflict');
  const other = script.submit({ ...signup, requestId: '44d9a455-a930-42d0-912d-9127080f2f45', timeChoice: 'masik', classDate: undefined, otherTime: 'kedd este' });
  assert.equal(other.ok, true);
  assert.equal(sheet.rows[2][5], 'Más időpont: kedd este');
  assert.equal(script.submit({ ...signup, requestId: '55d9a455-a930-42d0-912d-9127080f2f46', classDate: '2027-01-07' }).error, 'invalid_request');
});

test('name plus at least one of e-mail or phone: both the site API and Apps Script accept either, reject neither', async () => {
  const script = harness();
  const ids = ['66d9a455-a930-42d0-912d-9127080f2f47', '77d9a455-a930-42d0-912d-9127080f2f48', '88d9a455-a930-42d0-912d-9127080f2f49'];
  const phoneOnly = script.submit({ ...signup, requestId: ids[0], email: '' });
  assert.equal(phoneOnly.ok, true);
  assert.equal(phoneOnly.confirmationSent, false);
  const sheet = script.sheets.get('Jelentkezések');
  assert.equal(sheet.rows[1][12], 'Nincs e-mail-cím');
  assert.match(script.messages[0].body, /Csak telefonszámot adott meg/);
  assert.equal(script.messages.length, 1, 'telefonos jelentkezőnek nincs automatikus levél');
  assert.equal(script.submit({ ...signup, requestId: ids[1], phone: '' }).confirmationSent, true);
  assert.equal(script.submit({ ...signup, requestId: ids[2], phone: '', email: '' }).error, 'invalid_request');
  assert.equal(script.submit({ ...signup, requestId: ids[2], phone: '12', email: '' }).error, 'invalid_request');

  const calls = [];
  const fetcher = async (url, init) => { calls.push(JSON.parse(init.body)); return Response.json({ ok: true, requestId }); };
  assert.equal((await handleTaiChiRequest(post({ ...signup, email: '' }), env, { fetcher })).status, 200);
  assert.equal((await handleTaiChiRequest(post({ ...signup, phone: '' }), env, { fetcher })).status, 200);
  assert.equal((await handleTaiChiRequest(post({ ...signup, phone: '', email: '' }), env, { fetcher })).status, 400);
  assert.equal(calls.length, 2);
});

test('the reminder goes out once, within 24 hours before the Wednesday class, never for late or phone-only sign-ups', () => {
  const legacy = [['Beérkezett (budapesti idő)', 'Kérésazonosító', 'Név', 'Telefonszám', 'E-mail', 'Melyik órára?', 'Kérdés', 'Hozzájárulás', 'Értesítés állapota', 'Utolsó frissítés', 'Adatlenyomat']];
  const script = harness({ legacyRows: legacy });
  const sheet = script.sheets.get('Jelentkezések');
  assert.equal(sheet.rows[0][11], 'Óra napja', 'a régi táblázat megkapja az új oszlopokat');
  script.submit(signup);
  script.submit({ ...signup, requestId: '66d9a455-a930-42d0-912d-9127080f2f47', email: '' });
  script.context.emlekeztetoBekapcsolasa();
  script.context.emlekeztetoBekapcsolasa();
  assert.equal(script.triggers.length, 1, 'újrafuttatva sem lesz két időzítő');
  const before = script.messages.length;
  script.clock.now = Date.parse('2027-01-05T09:00:00Z'); // kedd 10:00, még 24 órán kívül
  assert.equal(script.context.emlekeztetoKuldes(), 0);
  script.clock.now = Date.parse('2027-01-05T10:00:00Z'); // kedd 11:00
  assert.equal(script.context.emlekeztetoKuldes(), 1);
  assert.equal(script.context.emlekeztetoKuldes(), 0, 'egyszer megy ki');
  const reminder = script.messages.at(-1);
  assert.equal(script.messages.length, before + 1);
  assert.equal(reminder.to, 'anna@example.com');
  assert.equal(reminder.subject, 'Holnap 10:30 — Tai Chi a Kesztyűgyárban');
  assert.match(reminder.body, /holnap, január 6\. szerdán 10:30-kor/);
  assert.equal(sheet.rows[1][12], 'Visszaigazolás elküldve; emlékeztető elküldve');

  const late = harness({ now: '2027-01-05T18:00:00Z' });
  late.submit(signup);
  assert.match(late.sheets.get('Jelentkezések').rows[1][12], /emlékeztető nem kell/);
  late.clock.now = Date.parse('2027-01-05T20:00:00Z');
  assert.equal(late.context.emlekeztetoKuldes(), 0);
});

test('the Tai Chi privacy page has its own address, and the form and footer point to it', async () => {
  const served = [];
  const assets = { fetch: async request => { served.push(new URL(request.url).pathname); return new Response('<p>ok</p>', { headers: { 'Content-Type': 'text/html' } }); } };
  const page = await handleSiteRequest(new Request(origin + '/tai-chi/adatkezeles/'), { ASSETS: assets }, { fetcher: () => assert.fail('nem megy az Életutak régi oldalára') });
  assert.equal(page.status, 200);
  assert.deepEqual(served, ['/tai-chi/adatkezeles/']);
  for (const path of ['/tai-chi/adatkezeles', '/tai-chi/adatkezeles/index.html']) {
    const moved = await handleSiteRequest(new Request(origin + path), { ASSETS: assets });
    assert.equal(moved.status, 308);
    assert.equal(moved.headers.get('Location'), origin + '/tai-chi/adatkezeles/');
  }
  const html = readFileSync(new URL('../tai-chi/index.html', import.meta.url), 'utf8');
  assert.ok(!html.includes('/eletutak-talalkozasa/adatkezeles/'), 'a Tai Chi-oldal nem az Életutak tájékoztatójára mutat');
  assert.equal(html.match(/href="\/tai-chi\/adatkezeles\/"/g).length, 2);
  assert.doesNotMatch(html, /id="class-(?:email|phone)"[^>]*required/);
  const policy = readFileSync(new URL('../integrations/legal/tai-chi-adatkezeles.html', import.meta.url), 'utf8');
  assert.match(policy, /Tai Chi-jelentkezés/);
  assert.doesNotMatch(policy, /visszahíváskérő/);
});

test('the optional health note needs its own explicit consent, stays out of every e-mail and is cleared after a year', async () => {
  const health = 'Epilepsziára való hajlam, gyógyszert szedek.';
  const formValues = { name: 'Próba Anna', phone: '', email: 'anna@example.com', time_choice: 'szerda', class_date: '2027-01-06', consent: 'on' };
  const calls = [];
  const fetcher = async (url, init) => { calls.push(JSON.parse(init.body)); return Response.json({ ok: true, requestId }); };
  assert.equal((await handleTaiChiRequest(post({ ...signup, health }), env, { fetcher })).status, 400, 'külön hozzájárulás nélkül nem megy át');
  assert.equal((await handleTaiChiRequest(post({ ...signup, health, healthConsent: true }), env, { fetcher })).status, 200);
  assert.equal(calls[0].health, health);
  assert.equal(taiChiPayload({ ...formValues, health, health_consent: 'on' }, '2026-12-14').healthConsent, true);
  assert.equal(taiChiPayload({ ...formValues, health: '  ', health_consent: 'on' }, '2026-12-14').healthConsent, false);

  const script = harness();
  assert.equal(script.submit({ ...signup, health }).error, 'invalid_request');
  assert.equal(script.submit({ ...signup, health, healthConsent: true }).ok, true);
  const sheet = script.sheets.get('Jelentkezések');
  assert.equal(sheet.rows[0][13], 'Egészségi megjegyzés (bizalmas)');
  assert.equal(sheet.rows[1][13], health);
  assert.match(sheet.rows[1][7], /kifejezetten az egészségi megjegyzés/);
  assert.equal(script.messages.length, 2);
  for (const message of script.messages) assert.ok(!message.body.includes('Epilepszi'), 'egészségi adat nem kerül levélbe');
  assert.match(script.messages[0].body, /Egészségi megjegyzést is írt \(bizalmas\)/);

  script.clock.now = Date.parse('2027-12-16T12:00:00Z');
  script.context.emlekeztetoKuldes();
  assert.equal(sheet.rows[1][13], 'Törölve (egy év után)');
});

test('the site passes on whether the confirmation e-mail really went out', async () => {
  for (const sent of [true, false]) {
    const fetcher = async () => Response.json({ ok: true, requestId, confirmationSent: sent });
    const body = await (await handleTaiChiRequest(post(signup), env, { fetcher })).json();
    assert.equal(body.confirmationSent, sent);
  }
});
