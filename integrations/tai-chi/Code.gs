/**
 * Tai Chi-jelentkezések fogadója — külön Google Apps Script-projekt („Tai Chi”).
 * Független az Életutak és a zarándoklat rendszerétől: saját táblázat, saját titkos kulcs.
 *
 * Beállítás (egyszer): futtasd a beallitas() függvényt. Létrehozza a
 * „Tai Chi-jelentkezések” táblázatot és a TAICHI_SECRET titkos kulcsot,
 * majd telepítsd webalkalmazásként (Execute as: Me, Who has access: Anyone).
 * A naplóba nem kerül sem titok, sem jelentkezői adat.
 *
 * Visszaigazolás és emlékeztető (2026-12-15): ha a jelentkező e-mail-címet ad meg,
 * azonnal visszaigazoló levelet kap, a szerdai óra előtt 24 órával pedig egy
 * emlékeztetőt. Az emlékeztetőhöz egyszer futtasd az emlekeztetoBekapcsolasa()
 * függvényt: óránként átnézi a táblázatot.
 */
var TAICHI_HEADERS_ = [
  'Beérkezett (budapesti idő)', 'Kérésazonosító', 'Név', 'Telefonszám',
  'E-mail', 'Melyik órára?', 'Kérdés', 'Hozzájárulás',
  'Értesítés állapota', 'Utolsó frissítés', 'Adatlenyomat'
];
// A 2026-12-15-i bővítés két új oszlopa; a meglévő táblázat végére kerülnek.
var TAICHI_EXTRA_HEADERS_ = ['Óra napja', 'Visszaigazolás és emlékeztető', 'Egészségi megjegyzés (bizalmas)'];
// A bizalmas egészségi megjegyzés a beérkezéstől számított egy év után automatikusan törlődik.
var TAICHI_HEALTH_DAYS_ = 365;
var TAICHI_PLACE_ = 'Kesztyűgyár Közösségi Ház, Budapest VIII., Mátyás tér 15.';
var TAICHI_PHONE_ = '+36 70 316 1897';
var TAICHI_SHEET_NAME_ = 'Jelentkezések';

function beallitas() {
  var properties = PropertiesService.getScriptProperties();
  var secret = properties.getProperty('TAICHI_SECRET') || '';
  if (secret.length < 32) {
    secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    properties.setProperty('TAICHI_SECRET', secret);
  }
  var id = properties.getProperty('TAICHI_SPREADSHEET_ID');
  var spreadsheet;
  if (id) {
    spreadsheet = SpreadsheetApp.openById(id);
  } else {
    spreadsheet = SpreadsheetApp.create('Tai Chi-jelentkezések');
    spreadsheet.setSpreadsheetTimeZone('Europe/Budapest');
    spreadsheet.getSheets()[0].setName(TAICHI_SHEET_NAME_);
    properties.setProperty('TAICHI_SPREADSHEET_ID', spreadsheet.getId());
  }
  var sheet = spreadsheet.getSheetByName(TAICHI_SHEET_NAME_) || spreadsheet.insertSheet(TAICHI_SHEET_NAME_);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, TAICHI_HEADERS_.length + TAICHI_EXTRA_HEADERS_.length)
      .setValues([TAICHI_HEADERS_.concat(TAICHI_EXTRA_HEADERS_)]);
    sheet.setFrozenRows(1);
  } else {
    assertTaiChiHeaders_(sheet);
  }
  // Az értesítés engedélyét a tulajdonos most adja meg, nem egy látogató beküldésekor.
  MailApp.getRemainingDailyQuota();
  SpreadsheetApp.flush();
  console.log('Kész. A Tai Chi-jelentkezések táblázata: ' + spreadsheet.getUrl());
  return spreadsheet.getUrl();
}

function doGet() {
  return callbackJson_({ ok: false, error: 'post_required' });
}

function doPost(event) {
  var lock;
  try {
    if (!event || !event.postData || typeof event.postData.contents !== 'string' || event.postData.contents.length > 12288) {
      return callbackJson_({ ok: false, error: 'invalid_request' });
    }
    var data = JSON.parse(event.postData.contents);
    var properties = PropertiesService.getScriptProperties();
    if (!data || !sameCallbackSecret_(data.secret, properties.getProperty('TAICHI_SECRET'))) {
      return callbackJson_({ ok: false, error: 'unauthorized' });
    }
    var lead = data.program === 'tai-chi' ? validateTaiChi_(data) : null;
    if (!lead) return callbackJson_({ ok: false, error: 'invalid_request' });
    lock = LockService.getScriptLock();
    if (!lock.tryLock(8000)) return callbackJson_({ ok: false, error: 'busy' });
    var spreadsheetId = properties.getProperty('TAICHI_SPREADSHEET_ID');
    if (!spreadsheetId) throw new Error('not_configured');
    var spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    var sheet = spreadsheet.getSheetByName(TAICHI_SHEET_NAME_);
    if (!sheet) throw new Error('not_configured');
    assertTaiChiHeaders_(sheet);
    var fingerprint = taiChiFingerprint_(lead);
    var row = findCallbackRow_(sheet, lead.requestId);
    var existing = row > 0;
    var now = Utilities.formatDate(new Date(), 'Europe/Budapest', 'yyyy-MM-dd HH:mm:ss');
    if (existing) {
      if (String(sheet.getRange(row, 11).getValue()) !== fingerprint) {
        return callbackJson_({ ok: false, error: 'request_id_conflict' });
      }
    } else {
      sheet.appendRow([
        now, lead.requestId, safeCallbackCell_(lead.name), safeCallbackCell_(lead.phone),
        safeCallbackCell_(lead.email), safeCallbackCell_(taiChiTime_(lead)), safeCallbackCell_(lead.note),
        lead.health ? 'Hozzájárult az órával kapcsolatos egyeztetéshez, és kifejezetten az egészségi megjegyzés kezeléséhez is.'
          : 'Hozzájárult az órával kapcsolatos egyeztetéshez.', 'Mentve, értesítésre vár', now, fingerprint,
        lead.classDate ? "'" + lead.classDate : '', lead.email ? '' : 'Nincs e-mail-cím', safeCallbackCell_(lead.health)
      ]);
      row = sheet.getLastRow();
      SpreadsheetApp.flush();
    }
    // Előbb a mentés, utána az e-mail: egy levélküldési hiba nem tehet hamis hibává
    // egy már elmentett jelentkezést, és nem okozhat dupla sort.
    var notificationSent = String(sheet.getRange(row, 9).getValue()) === 'Értesítés elküldve';
    if (!notificationSent) {
      try {
        MailApp.sendEmail({
          to: properties.getProperty('TAICHI_NOTIFICATION_EMAIL') || 'kadisan@gmail.com',
          subject: 'Tai Chi — új jelentkezés',
          body: taiChiEmail_(lead, now, spreadsheet.getUrl())
        });
        notificationSent = true;
        sheet.getRange(row, 9).setValue('Értesítés elküldve');
      } catch (_) {
        sheet.getRange(row, 9).setValue('Mentve; az e-mail-értesítés nem sikerült');
      }
      sheet.getRange(row, 10).setValue(now);
      SpreadsheetApp.flush();
    }
    // Visszaigazolás a jelentkezőnek, ha adott meg e-mail-címet. Egy ismételt
    // (azonos azonosítójú) beküldés nem küld újabb levelet.
    var confirmationSent = false;
    var status = String(sheet.getRange(row, 13).getValue());
    if (lead.email && status.indexOf('Visszaigazolás') !== 0) {
      var note = '';
      try {
        MailApp.sendEmail(taiChiMail_(lead.email, taiChiConfirmation_(lead), properties));
        confirmationSent = true;
        note = 'Visszaigazolás elküldve';
      } catch (_) {
        note = 'Visszaigazolás nem sikerült';
      }
      if (lead.classDate && new Date().getTime() >= taiChiClassStart_(lead.classDate).getTime() - 24 * 3600 * 1000) {
        note += '; emlékeztető nem kell (24 órán belül jelentkezett)';
      }
      sheet.getRange(row, 13).setValue(note);
      SpreadsheetApp.flush();
    }
    return callbackJson_({ ok: true, requestId: lead.requestId, notificationSent: notificationSent,
      confirmationSent: confirmationSent, duplicate: existing });
  } catch (_) {
    return callbackJson_({ ok: false, error: 'unavailable' });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function assertTaiChiHeaders_(sheet) {
  var all = TAICHI_HEADERS_.concat(TAICHI_EXTRA_HEADERS_);
  var headers = sheet.getRange(1, 1, 1, all.length).getValues()[0];
  if (headers.slice(0, TAICHI_HEADERS_.length).join('\t') !== TAICHI_HEADERS_.join('\t')) throw new Error('unexpected_sheet');
  // Régebbi táblázat: a hiányzó új oszlopok fejlécét a végére egyszer hozzáadjuk.
  for (var i = 0; i < TAICHI_EXTRA_HEADERS_.length; i++) {
    var cell = headers[TAICHI_HEADERS_.length + i];
    if (cell === TAICHI_EXTRA_HEADERS_[i]) continue;
    var rest = headers.slice(TAICHI_HEADERS_.length + i).join('');
    if (rest !== '') throw new Error('unexpected_sheet');
    sheet.getRange(1, TAICHI_HEADERS_.length + i + 1).setValue(TAICHI_EXTRA_HEADERS_[i]);
  }
}

/** Egyszer futtasd: óránkénti emlékeztető-ellenőrzés bekapcsolása (újrafuttatva sem lesz kettő). */
function emlekeztetoBekapcsolasa() {
  ScriptApp.getProjectTriggers().forEach(function(trigger) {
    if (trigger.getHandlerFunction() === 'emlekeztetoKuldes') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('emlekeztetoKuldes').timeBased().everyHours(1).create();
  MailApp.getRemainingDailyQuota();
  console.log('Kész. Az emlékeztetők óránként ellenőrződnek.');
}

/** Óránként fut: aki e-mail-címet adott meg, az óra előtt 24 órán belül egy emlékeztetőt kap. */
function emlekeztetoKuldes() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return 0;
  var sent = 0;
  try {
    var properties = PropertiesService.getScriptProperties();
    var sheet = SpreadsheetApp.openById(properties.getProperty('TAICHI_SPREADSHEET_ID')).getSheetByName(TAICHI_SHEET_NAME_);
    assertTaiChiHeaders_(sheet);
    var last = sheet.getLastRow();
    if (last < 2) return 0;
    var rows = sheet.getRange(2, 1, last - 1, TAICHI_HEADERS_.length + TAICHI_EXTRA_HEADERS_.length).getValues();
    var now = new Date().getTime();
    var cutoff = Utilities.formatDate(new Date(now - TAICHI_HEALTH_DAYS_ * 24 * 3600 * 1000), 'Europe/Budapest', 'yyyy-MM-dd HH:mm:ss');
    for (var h = 0; h < rows.length; h++) {
      var received = rows[h][0] instanceof Date
        ? Utilities.formatDate(rows[h][0], 'Europe/Budapest', 'yyyy-MM-dd HH:mm:ss') : String(rows[h][0]);
      if (rows[h][13] && rows[h][13] !== 'Törölve (egy év után)' && received < cutoff) {
        sheet.getRange(h + 2, 14).setValue('Törölve (egy év után)');
      }
    }
    for (var i = 0; i < rows.length; i++) {
      var email = String(rows[i][4]).replace(/^'/, '').trim();
      var classDate = taiChiDateCell_(rows[i][11]);
      var status = String(rows[i][12]);
      if (!email || !classDate || status.indexOf('mlékeztető') !== -1) continue;
      var start = taiChiClassStart_(classDate).getTime();
      if (now < start - 24 * 3600 * 1000 || now >= start) continue;
      var lead = { name: String(rows[i][2]).replace(/^'/, ''), email: email, timeChoice: 'szerda', classDate: classDate };
      try {
        MailApp.sendEmail(taiChiMail_(email, taiChiReminder_(lead), properties));
        sheet.getRange(i + 2, 13).setValue((status ? status + '; ' : '') + 'emlékeztető elküldve');
        sent++;
      } catch (_) {
        // A következő órában újra próbálja, amíg az óra el nem kezdődik.
      }
    }
    SpreadsheetApp.flush();
    return sent;
  } finally {
    lock.releaseLock();
  }
}

function taiChiDateCell_(value) {
  if (value instanceof Date) return Utilities.formatDate(value, 'Europe/Budapest', 'yyyy-MM-dd');
  var text = String(value || '').replace(/^'/, '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : '';
}

// Az óra kezdete (10:30, budapesti idő), a téli és nyári időszámítást is követve.
function taiChiClassStart_(classDate) {
  var offset = Utilities.formatDate(new Date(classDate + 'T10:30:00Z'), 'Europe/Budapest', 'XXX');
  return new Date(classDate + 'T10:30:00' + offset);
}

function taiChiLongDate_(classDate) {
  var months = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  var parts = classDate.split('-');
  return { year: parts[0], monthDay: months[Number(parts[1]) - 1] + ' ' + Number(parts[2]) + '.' };
}

function taiChiMail_(to, letter, properties) {
  return { to: to, subject: letter.subject, body: letter.body, name: 'Sarkadi Sándor',
    replyTo: properties.getProperty('TAICHI_REPLY_TO') || 'melletted@sarkadisandor.hu' };
}

var TAICHI_SIGNATURE_ = ['', 'Szeretettel:', 'Sándor', '', 'Sarkadi Sándor · Tai Chi', 'https://sarkadisandor.hu/tai-chi/'];

function taiChiConfirmation_(lead) {
  if (lead.timeChoice === 'masik') {
    return {
      subject: 'Megkaptam a jelentkezésedet — Tai Chi',
      body: ['Kedves ' + lead.name + '!', '',
        'Megkaptam a jelentkezésedet, köszönöm. Ezt az időpontot írtad: „' + lead.otherTime + '”.',
        'Megkeresem a megfelelő termet, és értesítelek, hol és hogyan gyakorolhatunk.', '',
        'Addig is szerdánként 10:30-tól a Kesztyűgyárban (Budapest VIII., Mátyás tér 15.) bármikor szeretettel várlak.', '',
        'Ha kérdésed van, válaszolj erre a levélre, vagy hívj: ' + TAICHI_PHONE_ + '.'].concat(TAICHI_SIGNATURE_).join('\n')
    };
  }
  var day = taiChiLongDate_(lead.classDate);
  return {
    subject: 'Várlak szerdán: ' + day.monthDay + ', 10:30 — Tai Chi',
    body: ['Kedves ' + lead.name + '!', '',
      'Megkaptam a jelentkezésedet, köszönöm. Szeretettel várlak:', '',
      day.year + '. ' + day.monthDay + ', szerda, 10:30-tól (érkezés 10:15-től)',
      TAICHI_PLACE_, '',
      'Hozd magaddal: kényelmes, réteges ruhát, lapos talpú cipőt és egy kis vizet.',
      'A részvételnek fix díja nincs, önkéntes adománnyal támogathatod a munkámat.', '',
      'Az óra előtti napon küldök egy rövid emlékeztetőt. Ha közbejön valami, csak válaszolj erre a levélre, vagy hívj: ' + TAICHI_PHONE_ + '.'
    ].concat(TAICHI_SIGNATURE_).join('\n')
  };
}

function taiChiReminder_(lead) {
  var day = taiChiLongDate_(lead.classDate);
  return {
    subject: 'Holnap 10:30 — Tai Chi a Kesztyűgyárban',
    body: ['Kedves ' + lead.name + '!', '',
      'Csak egy rövid emlékeztető: holnap, ' + day.monthDay + ' szerdán 10:30-kor kezdünk a Kesztyűgyárban (Budapest VIII., Mátyás tér 15.). Érkezés 10:15-től.', '',
      'Jelentkeztél, és én számítok rád. Ha mégsem jön össze, semmi gond, csak írj egy sort, vagy hívj: ' + TAICHI_PHONE_ + '.', '',
      'Kényelmes, réteges ruha, lapos talpú cipő és egy kis víz elég.'
    ].concat(TAICHI_SIGNATURE_).join('\n')
  };
}

function validateTaiChi_(data) {
  if (typeof data.requestId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.requestId)) return null;
  if (typeof data.name !== 'string' || typeof data.phone !== 'string' || typeof data.email !== 'string' || data.consent !== true) return null;
  var name = data.name.trim();
  var phone = data.phone.trim();
  var email = data.email.trim();
  var digits = phone.replace(/\D/g, '');
  if (!name || name.length > 120 || /[\u0000-\u001f\u007f]/.test(name)) return null;
  // Név kötelező; az e-mail-cím és a telefonszám közül legalább az egyik.
  if (!phone && !email) return null;
  if (phone && (phone.length > 40 || !/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15)) return null;
  if (email && (email.length > 254 || !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(email))) return null;
  var note = data.note === undefined ? '' : data.note;
  if (typeof note !== 'string' || note.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(note)) return null;
  var health = data.health === undefined ? '' : data.health;
  if (typeof health !== 'string' || health.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(health)) return null;
  if (health.trim() && data.healthConsent !== true) return null;
  var classDate = '';
  var otherTime = '';
  if (data.timeChoice === 'szerda') {
    if (typeof data.classDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.classDate)) return null;
    var date = new Date(data.classDate + 'T12:00:00Z');
    if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== data.classDate || date.getUTCDay() !== 3) return null;
    classDate = data.classDate;
  } else if (data.timeChoice === 'masik') {
    if (typeof data.otherTime !== 'string') return null;
    otherTime = data.otherTime.trim();
    if (otherTime.length < 3 || otherTime.length > 160 || /[\u0000-\u001f\u007f]/.test(otherTime)) return null;
  } else {
    return null;
  }
  return { requestId: data.requestId.toLowerCase(), program: 'tai-chi', name: name, phone: phone, email: email,
    timeChoice: data.timeChoice, classDate: classDate, otherTime: otherTime, note: note.trim(), health: health.trim(), consent: true };
}

function taiChiTime_(lead) {
  if (lead.timeChoice === 'masik') return 'Más időpont: ' + lead.otherTime;
  var months = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  var parts = lead.classDate.split('-');
  return parts[0] + '. ' + months[Number(parts[1]) - 1] + ' ' + Number(parts[2]) + '., szerda 10:30 — Kesztyűgyár';
}

function taiChiFingerprint_(lead) {
  var value = JSON.stringify(['tai-chi', lead.name, lead.phone, lead.email, lead.timeChoice, lead.classDate, lead.otherTime, lead.note, lead.health]);
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8)
    .map(function(byte) { return ('0' + ((byte + 256) % 256).toString(16)).slice(-2); }).join('');
}

function taiChiEmail_(lead, received, spreadsheetUrl) {
  return [
    'Új Tai Chi-jelentkezés érkezett a Tengely és tempó oldalról.', '',
    'Beérkezett: ' + received + ' (budapesti idő)',
    'Név: ' + lead.name, 'Telefon: ' + (lead.phone || 'nincs megadva'), 'E-mail: ' + (lead.email || 'nincs megadva'),
    'Melyik órára: ' + taiChiTime_(lead), '',
    'Kérdés:', lead.note || '—', '',
    // A bizalmas egészségi megjegyzés nem kerül levélbe: csak a táblázatban van, onnan törölhető.
    lead.health ? 'Egészségi megjegyzést is írt (bizalmas). Csak a táblázatban látod, az „Egészségi megjegyzés” oszlopban.' : 'Egészségi megjegyzést nem írt.', '',
    'Kérésazonosító: ' + lead.requestId,
    'A jelentkezés már el van mentve a táblázatban:', spreadsheetUrl, '',
    'A jelentkezés jelzés, nem helyfoglalás. Hírlevélre nem iratkozott fel.',
    lead.email ? 'Visszaigazoló levelet kap az e-mail-címére.'
      : 'Csak telefonszámot adott meg: automatikus visszaigazolást nem kap, érdemes visszaigazolni telefonon vagy SMS-ben.'
  ].join('\n');
}

function findCallbackRow_(sheet, requestId) {
  if (sheet.getLastRow() < 2) return 0;
  var match = sheet.getRange(2, 2, sheet.getLastRow() - 1, 1)
    .createTextFinder(requestId).matchEntireCell(true).useRegularExpression(false).findNext();
  return match ? match.getRow() : 0;
}

function safeCallbackCell_(value) {
  // Treat visitor-supplied values as text, including international phone numbers.
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}

function sameCallbackSecret_(actual, expected) {
  if (typeof actual !== 'string' || typeof expected !== 'string' || expected.length < 32 || expected.length > 512) return false;
  var difference = actual.length ^ expected.length;
  for (var i = 0; i < expected.length; i++) difference |= (actual.charCodeAt(i) || 0) ^ expected.charCodeAt(i);
  return difference === 0;
}

function callbackJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
