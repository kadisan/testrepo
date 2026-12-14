import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { handleCallbackRequest } from '../src/callback-api.js';
import { taiChiPayload, taiChiDirectEnabled, taiChiThanks } from '../src/taichi-form.js';

const origin = 'https://sarkadisandor.hu';
const endpoint = origin + '/eletutak-talalkozasa/api/callback';
const requestId = '33d9a455-a930-42d0-912d-9127080f2f44';
const env = {
  CALLBACK_SECRET: 'a-test-secret-at-least-thirty-two-characters-long',
  CALLBACK_WEBHOOK_URL: 'https://script.google.com/macros/s/DEPLOYMENT_ID/exec',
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
  assert.deepEqual(Object.keys(payload).sort(), ['classDate', 'consent', 'email', 'name', 'note', 'phone', 'program', 'timeChoice', 'website']);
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
  assert.equal(taiChiDirectEnabled({ taiChiDirect: true, callbackEndpoint: '/eletutak-talalkozasa/api/callback' }), true);
  assert.equal(taiChiDirectEnabled({ taiChiDirect: true, callbackEndpoint: 'https://evil.invalid/x' }), false);
  assert.equal(taiChiDirectEnabled({ taiChiDirect: true, callbackEndpoint: '//evil.invalid/x' }), false);
});

test('the API forwards a valid Tai Chi sign-up and rejects bad dates or a filled trap field', async () => {
  let sent;
  const fetcher = async (url, init) => { sent = JSON.parse(init.body); return Response.json({ ok: true, requestId }); };
  const response = await handleCallbackRequest(post(signup), env, { fetcher });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, requestId });
  assert.equal(sent.program, 'tai-chi');
  assert.equal(sent.classDate, '2027-01-06');
  assert.equal(sent.secret, env.CALLBACK_SECRET);
  for (const bad of [{ classDate: '2027-01-07' }, { classDate: '2027-02-31' }, { email: 'nem-email' }, { website: 'spam' },
    { timeChoice: 'masik', otherTime: 'x' }, { consent: false }, { timeChoice: 'barmikor' }]) {
    const res = await handleCallbackRequest(post({ ...signup, ...bad }), env, { fetcher: () => assert.fail('no write') });
    assert.equal(res.status, 400, JSON.stringify(bad));
  }
});

function harness() {
  const sheets = new Map();
  const makeSheet = rows => ({
    rows,
    getLastRow: () => rows.length,
    appendRow: values => rows.push([...values]),
    setFrozenRows() {},
    getRange(row, column, count = 1, columns = 1) {
      return {
        getValues: () => rows.slice(row - 1, row - 1 + count).map(v => v.slice(column - 1, column - 1 + columns)),
        setValues: values => { values.forEach((v, i) => { rows[row - 1 + i] = [...v]; }); },
        getValue: () => rows[row - 1][column - 1],
        setValue(value) { rows[row - 1][column - 1] = value; },
        createTextFinder(value) {
          return { matchEntireCell() { return this; }, useRegularExpression() { return this; },
            findNext() { const i = rows.findIndex((v, idx) => idx >= row - 1 && v[column - 1] === value); return i >= 0 ? { getRow: () => i + 1 } : null; } };
        },
      };
    },
  });
  sheets.set('Életutak-visszahívások', makeSheet([[
    'Beérkezett (budapesti idő)', 'Kérésazonosító', 'Név', 'Telefonszám', 'Mi hozott most ide?', 'Csomag', 'Hétvégék',
    'Hozzájárulás', 'Értesítés állapota', 'Utolsó frissítés', 'Adatlenyomat']]));
  const messages = [];
  let held = false;
  const properties = new Map([['CALLBACK_SECRET', env.CALLBACK_SECRET], ['CALLBACK_SPREADSHEET_ID', 'owner-sheet'], ['CALLBACK_SHEET_NAME', 'Életutak-visszahívások']]);
  const context = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => properties.get(key) }) },
    LockService: { getScriptLock: () => ({ tryLock() { held = true; return true; }, hasLock: () => held, releaseLock() { held = false; } }) },
    SpreadsheetApp: { openById: () => ({
      getSheetByName: name => sheets.get(name) || null,
      insertSheet: name => { const s = makeSheet([]); sheets.set(name, s); return s; },
      getUrl: () => 'https://docs.google.com/spreadsheets/d/owner-sheet' }), flush() {} },
    MailApp: { sendEmail(message) { messages.push(message); } },
    Utilities: { formatDate: () => '2026-12-14 18:00:00', DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (a, v, c) => Array.from(createHash(a).update(v, c).digest()) },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: text => ({ text, setMimeType() { return this; } }) },
    console: { log() { assert.fail('no runtime logs'); } },
  };
  runInNewContext(readFileSync(new URL('../integrations/callback/Code.gs', import.meta.url), 'utf8'), context);
  return { sheets, messages, submit: body => JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ ...body, secret: env.CALLBACK_SECRET }) } }).text) };
}

test('Apps Script saves Tai Chi sign-ups once, on their own sheet, with a Tai Chi notification', () => {
  const script = harness();
  const first = script.submit(signup);
  const again = script.submit(signup);
  assert.equal(first.ok, true);
  assert.equal(again.duplicate, true);
  const sheet = script.sheets.get('Tai Chi-jelentkezések');
  assert.ok(sheet, 'a Tai Chi-lap magától létrejön');
  assert.equal(sheet.rows.length, 2);
  assert.equal(sheet.rows[0][5], 'Melyik órára?');
  assert.equal(sheet.rows[1][5], '2027. január 6., szerda 10:30 — Kesztyűgyár');
  assert.equal(sheet.rows[1][4], 'anna@example.com');
  assert.equal(script.sheets.get('Életutak-visszahívások').rows.length, 1, 'az Életutak-lap érintetlen');
  assert.equal(script.messages.length, 1);
  assert.equal(script.messages[0].subject, 'Tai Chi — új jelentkezés');
  assert.match(script.messages[0].body, /Próba Anna/);
  assert.equal(script.submit({ ...signup, name: 'Más név' }).error, 'request_id_conflict');
  const other = script.submit({ ...signup, requestId: '44d9a455-a930-42d0-912d-9127080f2f45', timeChoice: 'masik', classDate: undefined, otherTime: 'kedd este' });
  assert.equal(other.ok, true);
  assert.equal(sheet.rows[2][5], 'Más időpont: kedd este');
  assert.equal(script.submit({ ...signup, requestId: '55d9a455-a930-42d0-912d-9127080f2f46', classDate: '2027-01-07' }).error, 'invalid_request');
});
