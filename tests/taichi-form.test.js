import {test} from 'node:test';
import assert from 'node:assert/strict';
import {budapestToday, nextWednesday, validClassDate, validOtherTime, szunetOka, taiChiPrefilledUrl} from '../src/taichi-form.js';
import {SZUNETEK} from '../src/taichi-naptar.js';
import {szunetek as tervSzunetek} from '../agy/weboldal/tervek/tai-chi-tusrajzos/fejlesztes-v5/join-core.mjs';

test('class dates use the Budapest calendar and keep Wednesdays across month/year boundaries', () => {
  assert.equal(budapestToday(new Date('2026-11-11T23:30:00Z')), '2026-11-12');
  assert.equal(nextWednesday('2026-11-12'), '2026-11-18');
  assert.equal(nextWednesday('2026-11-18'), '2026-11-18');
  assert.equal(nextWednesday('2026-12-31'), '2027-01-06');
  assert.equal(validClassDate('2026-11-18', '2026-11-12'), true);
  for (const value of ['2026-11-11', '2026-11-19', '2026-02-31', 'not-a-date']) {
    assert.equal(validClassDate(value, '2026-11-12'), false);
  }
});

test('the Google handoff carries the selected class and consent without requiring walking answers', () => {
  const config = {
    formEnabled: true, privacyUrl: '/eletutak-talalkozasa/adatkezeles/',
    formAction: 'https://docs.google.com/forms/d/e/test/formResponse',
    entries: {name:'entry.1', email:'emailAddress', phone:'entry.2', call_window:'entry.3', last_20km:'entry.4', been_with_us:'entry.5', what_brought_you:'entry.6', silence_view:'entry.7', consent:'entry.8', program:'entry.9'},
  };
  const values = {name:'Próba', email:'proba@example.com', phone:'+36300000000', class_date:'2026-11-18', note:'Kezdő vagyok.'};
  const url = new URL(taiChiPrefilledUrl(config, values, '2026-11-12'));
  assert.equal(url.pathname, '/forms/d/e/test/viewform');
  assert.match(url.searchParams.get('entry.9'), /Tai Chi.*november 18.*10:30-tól/);
  assert.match(url.searchParams.get('entry.6'), /Kezdő vagyok/);
  assert.match(url.searchParams.get('entry.3'), /Tai Chi-órával kapcsolatos egyeztetést/);
  assert.match(url.searchParams.get('entry.8'), /Tai Chi-órával kapcsolatos egyeztetéshez/);
  assert.equal(url.searchParams.has('entry.4'), false);
  assert.equal(url.searchParams.has('entry.7'), false);
  assert.throws(() => taiChiPrefilledUrl(config, {...values, class_date:'2026-11-19'}, '2026-11-12'));
  assert.throws(() => taiChiPrefilledUrl({...config, formEnabled:false}, values, '2026-11-12'));
});

test('another preferred time goes to the Google handoff without a Wednesday date', () => {
  const config = {
    formEnabled: true, privacyUrl: '/eletutak-talalkozasa/adatkezeles/',
    formAction: 'https://docs.google.com/forms/d/e/test/formResponse',
    entries: {name:'entry.1', email:'emailAddress', phone:'entry.2', call_window:'entry.3', last_20km:'entry.4', been_with_us:'entry.5', what_brought_you:'entry.6', silence_view:'entry.7', consent:'entry.8', program:'entry.9'},
  };
  const values = {name:'Próba', email:'proba@example.com', phone:'+36300000000', time_choice:'masik', other_time:'kedd este', class_date:'', note:''};
  const url = new URL(taiChiPrefilledUrl(config, values, '2026-11-12'));
  assert.match(url.searchParams.get('entry.9'), /más időpontot kér: kedd este/);
  assert.match(url.searchParams.get('entry.6'), /értesíts, ha van megfelelő terem/);
  assert.equal(validOtherTime('ab'), false);
  assert.equal(validOtherTime('szombat délelőtt'), true);
  assert.throws(() => taiChiPrefilledUrl(config, {...values, other_time:''}, '2026-11-12'));
});

test('the break calendar is skipped: no class offered or accepted between Dec 16 and Jan 5', () => {
  assert.equal(nextWednesday('2026-12-12'), '2027-01-06');
  assert.equal(validClassDate('2026-12-16', '2026-12-12'), false);
  assert.equal(validClassDate('2026-12-30', '2026-12-12'), false);
  assert.equal(validClassDate('2027-01-06', '2026-12-12'), true);
  assert.equal(szunetOka('2026-12-23'), 'téli szünet');
  assert.equal(szunetOka('2027-01-06'), '');
  const sajat = [{tol:'2027-02-10', ig:'2027-02-10', ok:'a terem foglalt'}];
  assert.equal(nextWednesday('2027-02-08', sajat), '2027-02-17');
});

test('the live form and the brush-ink plan use the same break list', () => {
  assert.deepEqual(tervSzunetek(), SZUNETEK);
});
