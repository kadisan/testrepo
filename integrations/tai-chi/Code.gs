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
 *
 * Tai Chi-írások (2026-12-15): a heti írás a weboldalon olvasható, a feliratkozók egy rövid
 * levelet kapnak a linkkel. Egyszer futtasd az irasokBeallitasa() függvényt: létrehozza a
 * „Feliratkozók” lapot, beolvassa a korábbi címlistát, és bekapcsolja az ötpercenkénti
 * időzítőt. Az írások a Drive-on vannak (tai-chi-iras-ÉÉÉÉ-HH-NN.md); a levél akkor megy ki,
 * amikor az írás megjelenési ideje elérkezik (hétfőnként reggel 8:00).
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
    if (data.action === 'iras') return callbackJson_(irasValasz_(data));
    if (data.action === 'feliratkozas') return callbackJson_(irasFeliratkozas_(data, properties));
    if (data.action === 'leiratkozas') return callbackJson_(irasLeiratkozas_(data, properties));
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

/* ===================== Tai Chi-írások és feliratkozók ===================== */

var IRAS_SHEET_NAME_ = 'Feliratkozók';
var IRAS_HEADERS_ = ['Feliratkozás ideje', 'E-mail', 'Állapot', 'Forrás', 'Hozzájárulás',
  'Leiratkozási azonosító', 'Leiratkozás ideje', 'Utolsó írás', 'Utolsó üdvözlő levél'];
var IRAS_SITE_ = 'https://sarkadisandor.hu';
var IRAS_IMPORT_NAME_ = 'tai-chi-feliratkozok-import.csv';
var IRAS_FILE_ = /^tai-chi-iras-(\d{4}-\d{2}-\d{2})\.md$/;
var IRAS_REQUEST_ID_ = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
var IRAS_MONTHS_ = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];

/** Egyszer futtasd: Feliratkozók lap, a korábbi címlista beolvasása, ötpercenkénti időzítő. */
function irasokBeallitasa() {
  var properties = PropertiesService.getScriptProperties();
  if (!properties.getProperty('TAICHI_SPREADSHEET_ID')) beallitas();
  var sheet = irasSheet_();
  var imported = 0;
  // A korábbi feliratkozók listája a tulajdonos saját Drive-ján érkezik (soha nem a nyilvános repóban).
  var files = DriveApp.searchFiles("title = '" + IRAS_IMPORT_NAME_ + "' and trashed = false and 'me' in owners");
  while (files.hasNext()) {
    var file = files.next();
    var lines = file.getBlob().getDataAsString('UTF-8').split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var email = lines[i].split(/[;,]/)[0].trim().toLowerCase();
      if (!irasValidEmail_(email) || irasFindRow_(sheet, 2, email) > 0) continue;
      sheet.appendRow([irasNow_(), email, 'aktív', 'korábbi levelezőlista',
        'A 2026. december 15. előtt is megkapta a heti Tai Chi-leveleket, és hozzájárult.', irasToken_(), '', '', '']);
      imported++;
    }
    file.setTrashed(true);
  }
  ScriptApp.getProjectTriggers().forEach(function(trigger) {
    if (trigger.getHandlerFunction() === 'hirlevelIdozito') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('hirlevelIdozito').timeBased().everyMinutes(5).create();
  MailApp.getRemainingDailyQuota();
  SpreadsheetApp.flush();
  console.log('Kész. Beolvasott korábbi feliratkozó: ' + imported + '. Aktív feliratkozó: ' + irasActiveCount_(sheet) + '.');
  return imported;
}

function irasSheet_() {
  var spreadsheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('TAICHI_SPREADSHEET_ID'));
  var sheet = spreadsheet.getSheetByName(IRAS_SHEET_NAME_);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(IRAS_SHEET_NAME_);
    sheet.getRange(1, 1, 1, IRAS_HEADERS_.length).setValues([IRAS_HEADERS_]);
    sheet.setFrozenRows(1);
  } else if (sheet.getRange(1, 1, 1, IRAS_HEADERS_.length).getValues()[0].join('\t') !== IRAS_HEADERS_.join('\t')) {
    throw new Error('unexpected_sheet');
  }
  return sheet;
}

function irasNow_() {
  return Utilities.formatDate(new Date(), 'Europe/Budapest', 'yyyy-MM-dd HH:mm');
}

function irasToken_() {
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').toLowerCase();
}

function irasValidEmail_(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function irasFindRow_(sheet, column, value) {
  if (sheet.getLastRow() < 2) return 0;
  var values = sheet.getRange(2, column, sheet.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).replace(/^'/, '').trim().toLowerCase() === value) return i + 2;
  }
  return 0;
}

function irasActiveCount_(sheet) {
  if (sheet.getLastRow() < 2) return 0;
  return sheet.getRange(2, 3, sheet.getLastRow() - 1, 1).getValues().filter(function(r) { return r[0] === 'aktív'; }).length;
}

// Az írás fájlja: front matter (cim, targy, jelleg, megjelenes, lejarat, horog) és a szöveg.
function irasParse_(text, datum) {
  var match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return null;
  var meta = {};
  var lines = match[1].split(/\r?\n/);
  for (var i = 0; i < lines.length; i++) {
    var kv = /^([a-z_]+):\s*(.*)$/.exec(lines[i]);
    if (!kv) continue;
    var value = kv[2].replace(/\s+#.*$/, '').trim();
    if (value === '|') {
      var block = [];
      while (i + 1 < lines.length && /^(  |\s*$)/.test(lines[i + 1])) block.push(lines[++i].replace(/^  /, ''));
      value = block.join('\n').trim();
    }
    meta[kv[1]] = value;
  }
  var stamp = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;
  if (!meta.cim || !stamp.test(meta.megjelenes || '') || !stamp.test(meta.lejarat || '') ||
      meta.megjelenes.slice(0, 10) !== datum || meta.lejarat <= meta.megjelenes) return null;
  return { datum: datum, cim: meta.cim, targy: meta.targy || meta.cim + ' – heti Tai Chi', jelleg: meta.jelleg || '',
    megjelenes: meta.megjelenes, lejarat: meta.lejarat, horog: meta.horog || '', torzs: match[2].trim() };
}

// A tulajdonos saját Drive-ján lévő írások, a legújabbal kezdve. A régieket (30 napon túl) nem olvassa be.
function irasLista_(onlyDate) {
  var files = DriveApp.searchFiles("title contains 'tai-chi-iras-' and trashed = false and 'me' in owners");
  var limit = Utilities.formatDate(new Date(new Date().getTime() - 30 * 24 * 3600 * 1000), 'Europe/Budapest', 'yyyy-MM-dd');
  var found = [];
  while (files.hasNext()) {
    var file = files.next();
    var name = IRAS_FILE_.exec(file.getName());
    if (!name || (onlyDate ? name[1] !== onlyDate : name[1] < limit)) continue;
    var iras = irasParse_(file.getBlob().getDataAsString('UTF-8'), name[1]);
    if (iras) found.push(iras);
  }
  found.sort(function(a, b) { return a.megjelenes < b.megjelenes ? 1 : -1; });
  return found;
}

// A most olvasható írás: már megjelent, és még nem járt le.
function irasMost_(list, now) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].megjelenes <= now && now < list[i].lejarat) return list[i];
  }
  return null;
}

function irasNyilvanos_(iras, withText) {
  var out = { datum: iras.datum, cim: iras.cim, jelleg: iras.jelleg, megjelenes: iras.megjelenes, lejarat: iras.lejarat };
  if (withText) out.torzs = iras.torzs;
  return out;
}

function irasValasz_(data) {
  if (typeof data.requestId !== 'string' || !IRAS_REQUEST_ID_.test(data.requestId)) return { ok: false, error: 'invalid_request' };
  var datum = typeof data.datum === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.datum) ? data.datum : '';
  try {
    var now = irasNow_();
    var list = irasLista_('');
    var most = irasMost_(list, now);
    var answer = { ok: true, requestId: data.requestId, allapot: 'nincs', most: most ? irasNyilvanos_(most, false) : null };
    var iras = datum ? (irasLista_(datum)[0] || null) : most;
    if (iras && iras.megjelenes <= now) {
      if (now < iras.lejarat) { answer.allapot = 'olvashato'; answer.iras = irasNyilvanos_(iras, true); }
      else { answer.allapot = 'lejart'; answer.iras = { datum: iras.datum, cim: iras.cim, lejarat: iras.lejarat }; }
    }
    return answer;
  } catch (_) {
    return { ok: false, error: 'unavailable' };
  }
}

function irasFeliratkozas_(data, properties) {
  if (typeof data.requestId !== 'string' || !IRAS_REQUEST_ID_.test(data.requestId) || data.consent !== true) return { ok: false, error: 'invalid_request' };
  var email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (!irasValidEmail_(email)) return { ok: false, error: 'invalid_request' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, error: 'busy' };
  try {
    var sheet = irasSheet_();
    var now = irasNow_();
    var row = irasFindRow_(sheet, 2, email);
    var consent = 'Feliratkozott a weboldalon (' + now + '): heti levél a Tai Chi-írásról, bármikor leiratkozhat.';
    if (row === 0) {
      sheet.appendRow([now, safeCallbackCell_(email), 'aktív', 'weboldal', consent, irasToken_(), '', '', '']);
      row = sheet.getLastRow();
    } else if (sheet.getRange(row, 3).getValue() !== 'aktív') {
      sheet.getRange(row, 1).setValue(now);
      sheet.getRange(row, 3).setValue('aktív');
      sheet.getRange(row, 4).setValue('weboldal (újra)');
      sheet.getRange(row, 5).setValue(consent);
      sheet.getRange(row, 7).setValue('');
    }
    SpreadsheetApp.flush();
    // Az üdvözlő levél naponta legfeljebb egyszer megy ki ugyanarra a címre.
    var lastWelcome = String(sheet.getRange(row, 9).getValue());
    var welcomeSent = false;
    if (lastWelcome.slice(0, 10) !== now.slice(0, 10)) {
      var most = null;
      try { most = irasMost_(irasLista_(''), now); } catch (_) {}
      try {
        MailApp.sendEmail(irasMail_(email, irasUdvozlo_(most, sheet.getRange(row, 6).getValue()), properties));
        welcomeSent = true;
        sheet.getRange(row, 9).setValue(now);
        if (most) sheet.getRange(row, 8).setValue(most.datum);
      } catch (_) {}
      SpreadsheetApp.flush();
    }
    return { ok: true, requestId: data.requestId, welcomeSent: welcomeSent };
  } catch (_) {
    return { ok: false, error: 'unavailable' };
  } finally {
    lock.releaseLock();
  }
}

function irasLeiratkozas_(data, properties) {
  if (typeof data.requestId !== 'string' || !IRAS_REQUEST_ID_.test(data.requestId)) return { ok: false, error: 'invalid_request' };
  var token = typeof data.token === 'string' ? data.token.trim().toLowerCase() : '';
  if (!/^[0-9a-f]{64}$/.test(token)) return { ok: true, requestId: data.requestId, found: false };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, error: 'busy' };
  try {
    var sheet = irasSheet_();
    var row = irasFindRow_(sheet, 6, token);
    if (row > 0 && sheet.getRange(row, 3).getValue() === 'aktív') {
      sheet.getRange(row, 3).setValue('leiratkozott');
      sheet.getRange(row, 7).setValue(irasNow_());
      SpreadsheetApp.flush();
    }
    return { ok: true, requestId: data.requestId, found: row > 0 };
  } catch (_) {
    return { ok: false, error: 'unavailable' };
  } finally {
    lock.releaseLock();
  }
}

// „december 22-ig”: a toldalék előtt nincs pont.
function irasNapIg_(stamp) {
  var p = stamp.slice(0, 10).split('-');
  return IRAS_MONTHS_[Number(p[1]) - 1] + ' ' + Number(p[2]) + '-ig';
}

function irasLink_(iras) {
  return IRAS_SITE_ + '/tai-chi/irasok/' + iras.datum + '/';
}

function irasEscape_(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Közös levélforma: szöveges és HTML-változat, személyes leiratkozási linkkel.
function irasLevel_(subject, paragraphs, button, token) {
  var unsubscribe = IRAS_SITE_ + '/tai-chi/leiratkozas/?t=' + token;
  var footer = 'Ezt a levelet azért kaptad, mert feliratkoztál a Tai Chi-írásaimra. Ha nem szeretnél több levelet, egy kattintással leiratkozhatsz:';
  var text = ['Drága gyakorló,', ''];
  var html = ['<div style="max-width:560px;font:17px/1.6 Georgia,serif;color:#292824">', '<p style="font-size:19px;margin:0 0 14px">Drága gyakorló,</p>'];
  paragraphs.forEach(function(p, i) {
    if (p === '[gomb]' && button) {
      text.push(button.label + ': ' + button.url, '');
      html.push('<p style="margin:22px 0 8px"><a href="' + irasEscape_(button.url) + '" style="display:inline-block;background:#AA1804;color:#ffffff;text-decoration:none;padding:12px 20px;font-weight:bold">' + irasEscape_(button.label) + ' »</a></p>');
      return;
    }
    text.push(p, '');
    html.push('<p style="margin:0 0 14px">' + irasEscape_(p).replace(/\n/g, '<br>') + '</p>');
  });
  text.push('Szeretettel:', 'Szasa', '', '—', footer, unsubscribe);
  html.push('<p style="margin:22px 0 0">Szeretettel:<br>Szasa</p>',
    '<p style="margin:30px 0 0;padding-top:14px;border-top:1px solid #dcd6c9;font-size:13px;color:#6b6255">' + irasEscape_(footer) +
    ' <a href="' + irasEscape_(unsubscribe) + '" style="color:#6b6255">Leiratkozom</a></p>', '</div>');
  return { subject: subject, body: text.join('\n'), htmlBody: html.join('\n') };
}

function irasMail_(to, letter, properties) {
  var mail = taiChiMail_(to, letter, properties);
  mail.htmlBody = letter.htmlBody;
  return mail;
}

function irasHorog_(iras, token) {
  var paragraphs = iras.horog.split(/\n\s*\n/).map(function(p) { return p.trim(); }).filter(String);
  paragraphs.push('[gomb]', 'Az írás egy hétig, ' + irasNapIg_(iras.lejarat) + ' olvasható.');
  return irasLevel_(iras.targy, paragraphs, { label: 'Olvasd tovább', url: irasLink_(iras) }, token);
}

function irasUdvozlo_(most, token) {
  var paragraphs = ['köszönöm, hogy feliratkoztál. Hetente, hétfő reggel küldök egy rövid levelet arról, mit gyakoroltunk, és mi jön legközelebb. Az írás a weboldalamon olvasható, egy hétig.'];
  if (most) paragraphs.push('A mostani írást már most elolvashatod:', '[gomb]', 'Ez az írás ' + irasNapIg_(most.lejarat) + ' olvasható. A következőt e-mailben küldöm.');
  return irasLevel_('Üdvözöllek – a heti Tai Chi-írás', paragraphs, most ? { label: most.cim, url: irasLink_(most) } : null, token);
}

/** Ötpercenként fut: ha egy írás megjelenési ideje elérkezett, a rövid levél egyszer kimegy minden aktív feliratkozónak. */
function hirlevelIdozito() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return 0;
  var sent = 0;
  try {
    var properties = PropertiesService.getScriptProperties();
    var now = irasNow_();
    var list = irasLista_('');
    var iras = irasMost_(list, now);
    var flag = iras ? 'IRAS_KIKULDVE_' + iras.datum : '';
    if (iras && iras.horog && !properties.getProperty(flag)) {
      var sheet = irasSheet_();
      var last = sheet.getLastRow();
      var rows = last < 2 ? [] : sheet.getRange(2, 1, last - 1, IRAS_HEADERS_.length).getValues();
      var waiting = 0;
      for (var i = 0; i < rows.length; i++) {
        if (rows[i][2] !== 'aktív' || String(rows[i][7]) === iras.datum) continue;
        if (MailApp.getRemainingDailyQuota() < 2) { waiting++; continue; }
        var email = String(rows[i][1]).replace(/^'/, '').trim();
        try {
          MailApp.sendEmail(irasMail_(email, irasHorog_(iras, rows[i][5]), properties));
          sheet.getRange(i + 2, 8).setValue(iras.datum);
          sent++;
        } catch (_) {
          waiting++;
        }
      }
      SpreadsheetApp.flush();
      if (!waiting) {
        properties.setProperty(flag, now);
        try {
          MailApp.sendEmail({ to: properties.getProperty('TAICHI_NOTIFICATION_EMAIL') || 'kadisan@gmail.com',
            subject: 'Kiment a heti levél: ' + iras.cim,
            body: 'A „' + iras.targy + '” levél kiment ' + irasActiveCount_(sheet) + ' aktív feliratkozónak (most ' + sent + ' cím).\n\n' +
              'Az írás: ' + irasLink_(iras) + '\nOlvasható: ' + iras.lejarat + '-ig.\nA feliratkozók listája: ' + sheet.getParent().getUrl() });
        } catch (_) {}
      }
    }
    // Hétfő reggel 7 és 8 között szól a tulajdonosnak, ha aznapra még nincs kész írás.
    var day = Utilities.formatDate(new Date(), 'Europe/Budapest', 'u');
    var today = now.slice(0, 10);
    var hour = now.slice(11, 13);
    if (day === '1' && hour === '07' && !properties.getProperty('IRAS_FIGYELMEZTETES_' + today) &&
        !list.some(function(x) { return x.datum === today; })) {
      properties.setProperty('IRAS_FIGYELMEZTETES_' + today, now);
      MailApp.sendEmail({ to: properties.getProperty('TAICHI_NOTIFICATION_EMAIL') || 'kadisan@gmail.com',
        subject: 'A heti Tai Chi-írás még nincs kész',
        body: 'Ma 8:00-kor indulna a heti levél, de a mai napra még nincs jóváhagyott írás a Drive-on (tai-chi-iras-' + today + '.md). Szólj Claude-nak.' });
    }
    return sent;
  } finally {
    lock.releaseLock();
  }
}
