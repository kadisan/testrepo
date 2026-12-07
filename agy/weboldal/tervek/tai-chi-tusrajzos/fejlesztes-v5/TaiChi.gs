/**
 * Owner-deployed Google Apps Script receiver for Életutak taiChis.
 * Configure Script Properties and run setupTaiChiSheet() before deployment.
 * No credentials or lead data are written to logs.
 */
var TAICHI_HEADERS_ = ['Beérkezett (budapesti idő)','Kérésazonosító','Program','Helyszínág','Helyszín','Dátum','Óraidő','Név','Elérhetőség típusa','Elérhetőség','Üzenet','Adatkezelési jelölés','Értesítés állapota','Utolsó frissítés','Adatlenyomat'];

function setupTaiChiSheet() {
  var properties = PropertiesService.getScriptProperties();
  var secret = properties.getProperty('TAICHI_SECRET') || '';
  if (secret.length < 32 || secret.length > 512) throw new Error('Előbb állítsd be a TAICHI_SECRET tulajdonságot.');
  var id = properties.getProperty('TAICHI_SPREADSHEET_ID');
  if (!id || !properties.getProperty('TAICHI_NOTIFICATION_EMAIL')) throw new Error('Add meg a tulajdonosi táblázatot és értesítési címet.');
  var spreadsheet = SpreadsheetApp.openById(id);
  var sheetName = properties.getProperty('TAICHI_SHEET_NAME') || 'Tai Chi-jelentkezések';
  if (sheetName !== 'Tai Chi-jelentkezések' && sheetName !== 'Tai Chi-jelentkezések – TESZT') throw new Error('A Tai Chi külön munkalapot igényel.');
  var sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, TAICHI_HEADERS_.length).setValues([TAICHI_HEADERS_]);
    sheet.setFrozenRows(1);
  } else {
    assertTaiChiHeaders_(sheet);
  }
  properties.setProperty('TAICHI_SHEET_NAME', sheetName);
  // Authorize the notification scope during owner setup, before anonymous use.
  MailApp.getRemainingDailyQuota();
  SpreadsheetApp.flush();
  console.log('A visszahíváskérések táblázata: ' + spreadsheet.getUrl());
  return spreadsheet.getUrl();
}

function doGet() {
  return taiChiJson_({ ok: false, error: 'post_required' });
}

function doPost(event) {
  var lock;
  try {
    if (!event || !event.postData || typeof event.postData.contents !== 'string' || event.postData.contents.length > 12288) {
      return taiChiJson_({ ok: false, error: 'invalid_request' });
    }
    var data = JSON.parse(event.postData.contents);
    var properties = PropertiesService.getScriptProperties();
    if (!data || !sameTaiChiSecret_(data.secret, properties.getProperty('TAICHI_SECRET'))) {
      return taiChiJson_({ ok: false, error: 'unauthorized' });
    }
    var lead = validateTaiChi(data, Utilities.formatDate(new Date(), 'Europe/Budapest', 'yyyy-MM-dd'));
    if (!lead) return taiChiJson_({ ok: false, error: 'invalid_request' });
    lock = LockService.getScriptLock();
    if (!lock.tryLock(8000)) return taiChiJson_({ ok: false, error: 'busy' });
    var spreadsheetId = properties.getProperty('TAICHI_SPREADSHEET_ID');
    var sheetName = properties.getProperty('TAICHI_SHEET_NAME');
    if (!spreadsheetId || !['Tai Chi-jelentkezések','Tai Chi-jelentkezések – TESZT'].includes(sheetName) || !properties.getProperty('TAICHI_NOTIFICATION_EMAIL')) throw new Error('not_configured');
    var spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    var sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) throw new Error('not_configured');
    assertTaiChiHeaders_(sheet);
    var fingerprint = taiChiFingerprint_(lead);
    var row = findTaiChiRow_(sheet, lead.requestId);
    var existing = row > 0;
    var now = Utilities.formatDate(new Date(), 'Europe/Budapest', 'yyyy-MM-dd HH:mm:ss');
    if (existing) {
      if (String(sheet.getRange(row, 15).getValue()) !== fingerprint) {
        return taiChiJson_({ ok: false, error: 'request_id_conflict' });
      }
    } else {
      sheet.appendRow([now, lead.requestId, 'Tai Chi', lead.place, safeTaiChiCell_(lead.place === 'kesztyugyar' ? 'Kesztyűgyár' : lead.otherPlace), lead.date || '', lead.date ? '10:00–11:30' : '', safeTaiChiCell_(lead.name), lead.contactType, safeTaiChiCell_(lead.contact), safeTaiChiCell_(lead.message), 'Órával kapcsolatos egyeztetést kér (végleges tájékoztató ellenőrizendő)', 'Mentve, értesítésre vár', now, fingerprint]);
      row = sheet.getLastRow();
      SpreadsheetApp.flush();
    }
    // Storage is confirmed before email. Quota/delivery problems must not turn
    // an already stored request into a false failure or append a second lead.
    var notificationSent = String(sheet.getRange(row, 13).getValue()) === 'Értesítés elküldve';
    if (!notificationSent) {
      try {
        MailApp.sendEmail({
          to: properties.getProperty('TAICHI_NOTIFICATION_EMAIL'),
          subject: 'Tai Chi — új érdeklődő',
          body: taiChiEmail_(lead, now, spreadsheet.getUrl())
        });
        notificationSent = true;
        sheet.getRange(row, 13).setValue('Értesítés elküldve');
      } catch (_) {
        sheet.getRange(row, 13).setValue('Mentve; az e-mail-értesítés nem sikerült');
      }
      sheet.getRange(row, 14).setValue(now);
      SpreadsheetApp.flush();
    }
    return taiChiJson_({ ok: true, requestId: lead.requestId, notificationSent: notificationSent, duplicate: existing });
  } catch (_) {
    return taiChiJson_({ ok: false, error: 'unavailable' });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function validateTaiChi(input,today){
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

function assertTaiChiHeaders_(sheet) {
  var headers = sheet.getRange(1, 1, 1, TAICHI_HEADERS_.length).getValues()[0];
  if (headers.join('\t') !== TAICHI_HEADERS_.join('\t')) throw new Error('unexpected_sheet');
}

function findTaiChiRow_(sheet, requestId) {
  if (sheet.getLastRow() < 2) return 0;
  var match = sheet.getRange(2, 2, sheet.getLastRow() - 1, 1)
    .createTextFinder(requestId).matchEntireCell(true).useRegularExpression(false).findNext();
  return match ? match.getRow() : 0;
}

function taiChiFingerprint_(lead) {
  var value = JSON.stringify(lead);
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8)
    .map(function(byte) { return ('0' + ((byte + 256) % 256).toString(16)).slice(-2); }).join('');
}

function safeTaiChiCell_(value) {
  // Treat visitor-supplied values as text, including international phone numbers.
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}

function sameTaiChiSecret_(actual, expected) {
  if (typeof actual !== 'string' || typeof expected !== 'string' || expected.length < 32 || expected.length > 512) return false;
  var difference = actual.length ^ expected.length;
  for (var i = 0; i < expected.length; i++) difference |= (actual.charCodeAt(i) || 0) ^ expected.charCodeAt(i);
  return difference === 0;
}

function taiChiEmail_(lead, received, spreadsheetUrl) {
  return ['Új Tai Chi-érdeklődő', 'Beérkezett: '+received, 'Név: '+lead.name, 'Elérhetőség: '+lead.contact, 'Helyszín: '+(lead.place==='kesztyugyar'?'Kesztyűgyár':lead.otherPlace), 'Időpont: '+(lead.date ? lead.date+' · 10:00–11:30':'Egyeztetendő'), 'Üzenet: '+(lead.message||'—'), 'Kérésazonosító: '+lead.requestId, 'Táblázat: '+spreadsheetUrl, 'Érdeklődés, nem foglalás és nem hírlevél-feliratkozás.'].join('\n');
}

function taiChiJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
