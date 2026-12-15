/**
 * Tai Chi-jelentkezések fogadója — külön Google Apps Script-projekt („Tai Chi”).
 * Független az Életutak és a zarándoklat rendszerétől: saját táblázat, saját titkos kulcs.
 *
 * Beállítás (egyszer): futtasd a beallitas() függvényt. Létrehozza a
 * „Tai Chi-jelentkezések” táblázatot és a TAICHI_SECRET titkos kulcsot,
 * majd telepítsd webalkalmazásként (Execute as: Me, Who has access: Anyone).
 * A naplóba nem kerül sem titok, sem jelentkezői adat.
 */
var TAICHI_HEADERS_ = [
  'Beérkezett (budapesti idő)', 'Kérésazonosító', 'Név', 'Telefonszám',
  'E-mail', 'Melyik órára?', 'Kérdés', 'Hozzájárulás',
  'Értesítés állapota', 'Utolsó frissítés', 'Adatlenyomat'
];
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
    sheet.getRange(1, 1, 1, TAICHI_HEADERS_.length).setValues([TAICHI_HEADERS_]);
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
        'Hozzájárult az órával kapcsolatos egyeztetéshez.', 'Mentve, értesítésre vár', now, fingerprint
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
    return callbackJson_({ ok: true, requestId: lead.requestId, notificationSent: notificationSent, duplicate: existing });
  } catch (_) {
    return callbackJson_({ ok: false, error: 'unavailable' });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function assertTaiChiHeaders_(sheet) {
  var headers = sheet.getRange(1, 1, 1, TAICHI_HEADERS_.length).getValues()[0];
  if (headers.join('\t') !== TAICHI_HEADERS_.join('\t')) throw new Error('unexpected_sheet');
}

function validateTaiChi_(data) {
  if (typeof data.requestId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.requestId)) return null;
  if (typeof data.name !== 'string' || typeof data.phone !== 'string' || typeof data.email !== 'string' || data.consent !== true) return null;
  var name = data.name.trim();
  var phone = data.phone.trim();
  var email = data.email.trim();
  var digits = phone.replace(/\D/g, '');
  if (!name || name.length > 120 || /[\u0000-\u001f\u007f]/.test(name)) return null;
  if (phone.length > 40 || !/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) return null;
  if (email.length > 254 || !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  var note = data.note === undefined ? '' : data.note;
  if (typeof note !== 'string' || note.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(note)) return null;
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
    timeChoice: data.timeChoice, classDate: classDate, otherTime: otherTime, note: note.trim(), consent: true };
}

function taiChiTime_(lead) {
  if (lead.timeChoice === 'masik') return 'Más időpont: ' + lead.otherTime;
  var months = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  var parts = lead.classDate.split('-');
  return parts[0] + '. ' + months[Number(parts[1]) - 1] + ' ' + Number(parts[2]) + '., szerda 10:30 — Kesztyűgyár';
}

function taiChiFingerprint_(lead) {
  var value = JSON.stringify(['tai-chi', lead.name, lead.phone, lead.email, lead.timeChoice, lead.classDate, lead.otherTime, lead.note]);
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8)
    .map(function(byte) { return ('0' + ((byte + 256) % 256).toString(16)).slice(-2); }).join('');
}

function taiChiEmail_(lead, received, spreadsheetUrl) {
  return [
    'Új Tai Chi-jelentkezés érkezett a Tengely és tempó oldalról.', '',
    'Beérkezett: ' + received + ' (budapesti idő)',
    'Név: ' + lead.name, 'Telefon: ' + lead.phone, 'E-mail: ' + lead.email,
    'Melyik órára: ' + taiChiTime_(lead), '',
    'Kérdés:', lead.note || '—', '',
    'Kérésazonosító: ' + lead.requestId,
    'A jelentkezés már el van mentve a táblázatban:', spreadsheetUrl, '',
    'A jelentkezés jelzés, nem helyfoglalás. Hírlevélre nem iratkozott fel.'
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
