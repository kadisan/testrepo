import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { handleIrasokRequest } from '../src/taichi-irasok-api.js';
import { handleSiteRequest } from '../scripts/site-domain-worker.mjs';
import { renderIras, napNeve, napIg } from '../src/taichi-irasok-render.js';

const origin = 'https://sarkadisandor.hu';
const env = {
  TAICHI_SECRET: 'a-separate-tai-chi-secret-of-thirty-two-plus-chars',
  TAICHI_WEBHOOK_URL: 'https://script.google.com/macros/s/TAICHI_DEPLOYMENT/exec',
};
const article = (datum, megjelenes, lejarat, extra = '') => `---
cim: A leghosszabb éjszaka
targy: A leghosszabb éjszaka – heti Tai Chi
jelleg: szakaszhatárhoz érő  # megjegyzés
megjelenes: ${megjelenes}
lejarat: ${lejarat}
horog: |
  télben vagyunk, a vese hónapjában.

  A végén az erdei alkalmak is ott vannak.
${extra}---

Drága gyakorló,

köszönöm a szerdát.
`;

// Apps Script-szimuláció: táblázat, Drive, levelek és időzítők. Budapest decemberben UTC+1.
function script({ now = '2026-12-15T12:00:00Z', drive = {} } = {}) {
  const sheets = new Map();
  const makeSheet = rows => ({
    rows,
    getParent: () => spreadsheet,
    getLastRow: () => rows.length,
    appendRow: values => rows.push([...values]),
    setFrozenRows() {},
    getRange(row, column, count = 1, columns = 1) {
      return {
        getValues: () => rows.slice(row - 1, row - 1 + count).map(v => Array.from({ length: columns }, (_, j) => v[column - 1 + j] ?? '')),
        setValues: values => { values.forEach((v, i) => { const r = rows[row - 1 + i] ||= []; v.forEach((cell, j) => { r[column - 1 + j] = cell; }); }); },
        getValue: () => rows[row - 1][column - 1] ?? '',
        setValue(value) { rows[row - 1][column - 1] = value; },
      };
    },
  });
  sheets.set('Jelentkezések', makeSheet([]));
  const spreadsheet = {
    getSheetByName: name => sheets.get(name) || null,
    insertSheet: name => { const s = makeSheet([]); sheets.set(name, s); return s; },
    getSheets: () => [{ setName() {} }], setSpreadsheetTimeZone() {},
    getId: () => 'taichi-sheet', getUrl: () => 'https://docs.google.com/spreadsheets/d/taichi-sheet' };
  const clock = { now: Date.parse(now) };
  class FakeDate extends Date { constructor(...args) { if (args.length) super(...args); else super(clock.now); } }
  const files = new Map(Object.entries(drive));
  const trashed = [];
  const iterator = list => ({ hasNext: () => list.length > 0, next: () => list.shift() });
  const fileObject = name => ({ getName: () => name, getBlob: () => ({ getDataAsString: () => files.get(name) }), setTrashed: () => { trashed.push(name); files.delete(name); } });
  const messages = [];
  const triggers = [];
  const properties = new Map([['TAICHI_SPREADSHEET_ID', 'taichi-sheet'], ['TAICHI_SECRET', 'x'.repeat(40)]]);
  let uuid = 0;
  const context = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => properties.get(k) ?? null, setProperty: (k, v) => properties.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, hasLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { openById: () => spreadsheet, create: () => spreadsheet, flush() {} },
    MailApp: { sendEmail(message) { messages.push(message); }, getRemainingDailyQuota: () => 100 },
    DriveApp: { searchFiles(query) {
      const exact = /title = '([^']+)'/.exec(query);
      return iterator([...files.keys()].filter(n => exact ? n === exact[1] : n.includes('tai-chi-iras-')).map(fileObject));
    } },
    Date: FakeDate,
    ScriptApp: {
      getProjectTriggers: () => [...triggers],
      deleteTrigger: t => triggers.splice(triggers.indexOf(t), 1),
      newTrigger: handler => ({ timeBased: () => ({ everyMinutes: minutes => ({ create: () => triggers.push({ handler, minutes, getHandlerFunction: () => handler }) }),
        everyHours: hours => ({ create: () => triggers.push({ handler, hours, getHandlerFunction: () => handler }) }) }) }),
    },
    Utilities: {
      getUuid: () => `00000000-0000-4000-8000-${String(++uuid).padStart(12, '0')}`,
      formatDate(date, zone, format) {
        const local = new Date(date.getTime() + 3600000).toISOString();
        if (format === 'u') return String(((new Date(date.getTime() + 3600000).getUTCDay() + 6) % 7) + 1);
        if (format === 'XXX') return '+01:00';
        if (format === 'yyyy-MM-dd') return local.slice(0, 10);
        if (format === 'yyyy-MM-dd HH:mm') return local.slice(0, 16).replace('T', ' ');
        return local.slice(0, 19).replace('T', ' ');
      },
      DigestAlgorithm: {}, Charset: {}, computeDigest: () => [],
    },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: text => ({ text, setMimeType() { return this; } }) },
    console: { log() {} },
  };
  runInNewContext(readFileSync(new URL('../integrations/tai-chi/Code.gs', import.meta.url), 'utf8'), context);
  const call = body => JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ requestId: '33d9a455-a930-42d0-912d-9127080f2f44', secret: 'x'.repeat(40), ...body }) } }).text);
  return { context, sheets, messages, triggers, files, trashed, clock, properties, call };
}

test('setup imports the earlier list from the owner\'s Drive once, trashes the file, and installs one 5-minute timer', () => {
  const s = script({ drive: { 'tai-chi-feliratkozok-import.csv': 'anna@example.com\nBela@Example.com;\nrossz cím\nanna@example.com\n' } });
  assert.equal(s.context.irasokBeallitasa(), 2);
  assert.equal(s.context.irasokBeallitasa(), 0, 'újrafuttatva nincs új sor');
  const rows = s.sheets.get('Feliratkozók').rows;
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.slice(1).map(r => [r[1], r[2], r[3]]), [['anna@example.com', 'aktív', 'korábbi levelezőlista'], ['bela@example.com', 'aktív', 'korábbi levelezőlista']]);
  assert.match(rows[1][5], /^[0-9a-f]{64}$/);
  assert.deepEqual(s.trashed, ['tai-chi-feliratkozok-import.csv']);
  assert.equal(s.triggers.filter(t => t.handler === 'hirlevelIdozito').length, 1);
  assert.equal(s.triggers[0].minutes, 5);
});

test('the article is served while it is readable, then only as expired; drafts in the future stay hidden', () => {
  const s = script({ drive: {
    'tai-chi-iras-2026-12-15.md': article('2026-12-15', '2026-12-15 13:00', '2026-12-22 13:00'),
    'tai-chi-iras-2026-12-21.md': article('2026-12-21', '2026-12-21 08:00', '2026-12-28 08:00'),
    'mas-fajl.md': 'semmi',
  } });
  let r = s.call({ action: 'iras' });
  assert.equal(r.allapot, 'olvashato');
  assert.equal(r.iras.datum, '2026-12-15');
  assert.match(r.iras.torzs, /^Drága gyakorló,/);
  assert.equal(s.call({ action: 'iras', datum: '2026-12-21' }).allapot, 'nincs', 'a jövő heti írás még nem látszik');
  s.clock.now = Date.parse('2026-12-21T07:30:00Z');
  r = s.call({ action: 'iras', datum: '2026-12-15' });
  assert.equal(r.allapot, 'olvashato', 'az előző írás még a saját hetén belül van');
  assert.equal(r.most.datum, '2026-12-21');
  s.clock.now = Date.parse('2026-12-22T12:30:00Z');
  r = s.call({ action: 'iras', datum: '2026-12-15' });
  assert.equal(r.allapot, 'lejart');
  assert.equal(r.iras.torzs, undefined, 'lejárt írás szövege nem megy ki');
  assert.equal(s.call({ action: 'iras', secret: 'rossz' }).error, 'unauthorized');
});

test('subscribe, welcome with the current article, one-click unsubscribe, and re-subscribe', () => {
  const s = script({ drive: { 'tai-chi-iras-2026-12-15.md': article('2026-12-15', '2026-12-15 13:00', '2026-12-22 13:00') } });
  assert.equal(s.call({ action: 'feliratkozas', email: 'uj@example.com' }).error, 'invalid_request', 'hozzájárulás nélkül nem');
  const r = s.call({ action: 'feliratkozas', email: ' Uj@Example.com ', consent: true });
  assert.equal(r.ok, true);
  assert.equal(r.welcomeSent, true);
  assert.equal(s.call({ action: 'feliratkozas', email: 'uj@example.com', consent: true }).welcomeSent, false, 'naponta egy üdvözlő levél');
  const rows = s.sheets.get('Feliratkozók').rows;
  assert.equal(rows.length, 2);
  assert.equal(rows[1][1], 'uj@example.com');
  assert.equal(rows[1][7], '2026-12-15', 'a mostani írást már megkapta, a hétfői körben nem kapja újra');
  const welcome = s.messages[0];
  assert.equal(welcome.to, 'uj@example.com');
  assert.equal(welcome.subject, 'Üdvözöllek – a heti Tai Chi-írás');
  assert.match(welcome.body, /^Drága gyakorló,\n\nköszönöm, hogy feliratkoztál/);
  assert.match(welcome.body, /https:\/\/sarkadisandor\.hu\/tai-chi\/irasok\/2026-12-15\//);
  assert.match(welcome.body, /december 22-ig olvasható/);
  assert.match(welcome.htmlBody, /\/tai-chi\/leiratkozas\/\?t=[0-9a-f]{64}/);
  const token = rows[1][5];
  assert.equal(s.call({ action: 'leiratkozas', token }).found, true);
  assert.equal(rows[1][2], 'leiratkozott');
  assert.equal(s.call({ action: 'leiratkozas', token: 'f'.repeat(64) }).found, false);
  s.clock.now = Date.parse('2026-12-16T12:00:00Z');
  s.call({ action: 'feliratkozas', email: 'uj@example.com', consent: true });
  assert.equal(rows[1][2], 'aktív');
  assert.equal(rows.length, 2, 'nincs új sor, a régi éled újra');
});

test('the timer sends the short letter once per article to every active subscriber, and warns on an empty Monday', () => {
  const s = script({ now: '2026-12-21T06:30:00Z', drive: { 'tai-chi-feliratkozok-import.csv': 'a@example.com\nb@example.com\nc@example.com' } });
  s.context.irasokBeallitasa();
  s.call({ action: 'leiratkozas', token: s.sheets.get('Feliratkozók').rows[3][5] });
  assert.equal(s.context.hirlevelIdozito(), 0);
  assert.equal(s.messages.length, 1, 'hétfő 7:30, nincs írás: figyelmeztetés a tulajdonosnak');
  assert.equal(s.messages[0].to, 'kadisan@gmail.com');
  s.context.hirlevelIdozito();
  assert.equal(s.messages.length, 1, 'egyszer szól');
  s.files.set('tai-chi-iras-2026-12-21.md', article('2026-12-21', '2026-12-21 08:00', '2026-12-28 08:00'));
  assert.equal(s.context.hirlevelIdozito(), 0, '8:00 előtt nem megy ki');
  s.clock.now = Date.parse('2026-12-21T07:00:00Z');
  assert.equal(s.context.hirlevelIdozito(), 2);
  assert.equal(s.context.hirlevelIdozito(), 0, 'csak egyszer');
  const letters = s.messages.filter(m => m.subject === 'A leghosszabb éjszaka – heti Tai Chi');
  assert.deepEqual(letters.map(m => m.to), ['a@example.com', 'b@example.com']);
  assert.match(letters[0].body, /^Drága gyakorló,\n\ntélben vagyunk, a vese hónapjában\.\n\nA végén/);
  assert.match(letters[0].body, /Olvasd tovább: https:\/\/sarkadisandor\.hu\/tai-chi\/irasok\/2026-12-21\//);
  assert.match(letters[0].body, /Az írás egy hétig, december 28-ig olvasható\./);
  assert.match(letters[0].body, /Szeretettel:\nSzasa/);
  assert.notEqual(letters[0].body.match(/t=([0-9a-f]{64})/)[1], letters[1].body.match(/t=([0-9a-f]{64})/)[1], 'mindenkinek saját leiratkozási link');
  assert.doesNotMatch(letters[0].body, /Drága Gyakorló!/);
  assert.ok(s.messages.some(m => m.subject === 'Kiment a heti levél: A leghosszabb éjszaka'));
});

const req = (path, init = {}) => new Request(origin + path, { headers: { 'Content-Type': 'application/json', Origin: origin }, ...init });

test('the Worker validates subscriptions and passes only public article fields', async () => {
  const sent = [];
  const fetcher = async (url, init) => {
    const body = JSON.parse(init.body);
    sent.push(body);
    if (body.action === 'iras') return Response.json({ ok: true, requestId: body.requestId, allapot: 'olvashato', iras: { datum: '2026-12-15', cim: 'Cím', torzs: 'Szöveg', titok: 'x' }, most: null });
    if (body.action === 'leiratkozas') return Response.json({ ok: true, requestId: body.requestId, found: body.token === 'a'.repeat(64) });
    return Response.json({ ok: true, requestId: body.requestId, welcomeSent: true });
  };
  const iras = await (await handleIrasokRequest(req('/tai-chi/api/iras?d=2026-12-15'), env, { fetcher })).json();
  assert.deepEqual(iras.iras, { datum: '2026-12-15', cim: 'Cím', torzs: 'Szöveg' });
  const sub = post => handleIrasokRequest(req('/tai-chi/api/feliratkozas', { method: 'POST', body: JSON.stringify(post) }), env, { fetcher });
  assert.equal((await sub({ email: 'rossz', consent: true })).status, 400);
  assert.equal((await sub({ email: 'a@example.com' })).status, 400);
  assert.equal((await sub({ email: 'a@example.com', consent: true, website: 'spam' })).status, 400);
  assert.equal((await (await sub({ email: 'a@example.com', consent: true, website: '' })).json()).welcomeSent, true);
  const unsub = t => handleIrasokRequest(req('/tai-chi/api/leiratkozas', { method: 'POST', body: JSON.stringify({ t }) }), env, { fetcher });
  assert.equal((await unsub('a'.repeat(64))).status, 200);
  assert.equal((await unsub('b'.repeat(64))).status, 404);
  assert.equal((await unsub('rövid')).status, 400);
  assert.ok(sent.every(b => b.secret === env.TAICHI_SECRET));
  const cross = await handleIrasokRequest(new Request(origin + '/tai-chi/api/feliratkozas', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://masik.example' }, body: '{}' }), env, { fetcher });
  assert.equal(cross.status, 403);
});

test('the site serves the article page, its permalinks and the unsubscribe page, and sends the APIs to the Tai Chi Worker', async () => {
  const served = [];
  const ASSETS = { fetch: async r => { served.push(new URL(r.url).pathname); return new Response('<p>ok</p>', { headers: { 'Content-Type': 'text/html' } }); } };
  const seen = [];
  const TAICHI = { fetch: async r => { seen.push(new URL(r.url).pathname); return Response.json({ ok: true }); } };
  const none = { fetcher: () => assert.fail('nem megy máshová') };
  for (const path of ['/tai-chi/irasok/', '/tai-chi/irasok/2026-12-15/', '/tai-chi/leiratkozas/']) {
    assert.equal((await handleSiteRequest(new Request(origin + path), { ASSETS, TAICHI }, none)).status, 200, path);
  }
  assert.deepEqual(served, ['/tai-chi/irasok/', '/tai-chi/irasok/', '/tai-chi/leiratkozas/']);
  for (const [from, to] of [['/tai-chi/irasok', '/tai-chi/irasok/'], ['/tai-chi/irasok/2026-12-15', '/tai-chi/irasok/2026-12-15/'], ['/tai-chi/leiratkozas', '/tai-chi/leiratkozas/']]) {
    const moved = await handleSiteRequest(new Request(origin + from), { ASSETS, TAICHI }, none);
    assert.equal(moved.status, 308);
    assert.equal(moved.headers.get('Location'), origin + to);
  }
  for (const path of ['/tai-chi/api/iras', '/tai-chi/api/feliratkozas', '/tai-chi/api/leiratkozas']) {
    await handleSiteRequest(new Request(origin + path), { ASSETS, TAICHI }, none);
  }
  assert.deepEqual(seen, ['/tai-chi/api/iras', '/tai-chi/api/feliratkozas', '/tai-chi/api/leiratkozas']);
});

test('the article text renders as a quiet letter, escapes everything, and allows only safe links', () => {
  const html = renderIras('Drága gyakorló,\n\nköszönöm a **szerdát**.\n\n## MIT CSINÁLTUNK\n\nszerda, január 6.\nKesztyűgyár\n\n[[jovok]]\n\n<img src=x onerror=alert(1)> [x](javascript:alert(1)) [Fák](https://www.fakbolcsessege.com)');
  assert.match(html, /<p class="megszolit">Drága gyakorló,<\/p>/);
  assert.match(html, /<h2>MIT CSINÁLTUNK<\/h2>/);
  assert.match(html, /szerda, január 6\.<br>Kesztyűgyár/);
  assert.match(html, /href="\/tai-chi\/#jelentkezes"/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.doesNotMatch(html, /href="javascript/);
  assert.match(html, /<a href="https:\/\/www\.fakbolcsessege\.com" target="_blank" rel="noopener">Fák<\/a>/);
  assert.equal(napNeve('2026-12-22 13:00'), 'december 22.');
  assert.equal(napIg('2026-12-22 13:00'), 'december 22-ig');
});

test('the privacy page explains the weekly letter: e-mail only, consent, one-click unsubscribe, no tracking', () => {
  const policy = readFileSync(new URL('../integrations/legal/tai-chi-adatkezeles.html', import.meta.url), 'utf8');
  assert.match(policy, /id="irasok"/);
  assert.match(policy, /Csak az e-mail-címedet/);
  assert.match(policy, /egy kattintás, és a rendszer automatikusan leiratkoztat/i);
  assert.match(policy, /nincs követőpixel/);
  const page = readFileSync(new URL('../tai-chi/irasok/index.html', import.meta.url), 'utf8');
  assert.match(page, /href="\/tai-chi\/adatkezeles\/#irasok"/);
});
