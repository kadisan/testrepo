import test from 'node:test';
import assert from 'node:assert/strict';
import {validateTaiChi,handleTaiChiRequest,budapestToday} from './tai-chi-api.mjs';
const today='2026-12-07';
const cases=[
  [
    "email",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": true
    },
    true
  ],
  [
    "phone elsewhere",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "elsewhere",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": "+36 20 000 0000",
      "message": "",
      "consent": true,
      "otherPlace": "Budapest XI."
    },
    true
  ],
  [
    "not Wednesday",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-10",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": true
    },
    false
  ],
  [
    "invalid calendar",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-02-31",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": true
    },
    false
  ],
  [
    "past",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-02",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": true
    },
    false
  ],
  [
    "invalid UUID",
    {
      "requestId": "x",
      "place": "kesztyugyar",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": true
    },
    false
  ],
  [
    "missing consent",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": false
    },
    false
  ],
  [
    "invalid contact",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": 12,
      "message": "",
      "consent": true
    },
    false
  ],
  [
    "missing other place",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "elsewhere",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": true
    },
    false
  ],
  [
    "honeypot",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "",
      "consent": true,
      "website": "spam"
    },
    false
  ],
  [
    "wrong name type",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-09",
      "name": 42,
      "contact": "teszt@example.com",
      "message": "",
      "consent": true
    },
    false
  ],
  [
    "long message",
    {
      "requestId": "123e4567-e89b-42d3-a456-426614174000",
      "place": "kesztyugyar",
      "date": "2026-12-09",
      "name": "TESZT",
      "contact": "teszt@example.com",
      "message": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      "consent": true
    },
    false
  ]
];
for(const [name,data,expected] of cases)test(name,()=>assert.equal(Boolean(validateTaiChi(data,today)),expected));
const good=cases[0][1];
test('hidden fields discarded',()=>{assert.equal(validateTaiChi({...good,otherPlace:'hidden'},today).otherPlace,'');assert.equal(validateTaiChi({...good,place:'elsewhere',otherPlace:'Buda'},today).date,null)});
const url='https://example.test/tai-chi/api/jelentkezes',env={TAICHI_SECRET:'x'.repeat(40),TAICHI_WEBHOOK_URL:'https://script.google.com/macros/s/TEST/exec'};
const payload={...good,place:'elsewhere',otherPlace:'Buda'};
const request=(data=payload,origin='https://example.test')=>new Request(url,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(data)});
test('readiness disabled',async()=>assert.equal((await (await handleTaiChiRequest(new Request(url),{})).json()).enabled,false));
test('cross origin denied',async()=>assert.equal((await handleTaiChiRequest(request(payload,'https://other.test'),env)).status,403));
test('validated durable response',async()=>{const r=await handleTaiChiRequest(request(),env,{fetcher:async(_url,options)=>{const sent=JSON.parse(options.body);assert.equal(sent.contact,payload.contact);assert.equal(sent.date,null);return Response.json({ok:true,requestId:sent.requestId,notificationSent:false})}});assert.equal(r.status,200);assert.equal((await r.json()).notificationSent,false)});
test('unconfirmed write fails',async()=>{const r=await handleTaiChiRequest(request(),env,{fetcher:async()=>Response.json({ok:true,requestId:'wrong'})});assert.equal(r.status,502)});
