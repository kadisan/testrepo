import test from 'node:test';
import assert from 'node:assert/strict';
import {validateJoin,mockReceive} from './join-core.mjs';
const today='2026-12-07';
const good={place:'kesztyugyar',date:'2026-12-09',name:'TESZT Érdeklődő',contact:'teszt@example.com',message:'',consent:true};
const other={...good,place:'elsewhere',otherPlace:'Budapest XI.',otherTime:'kedd este',contact:'+36 20 000 0000',message:'Egyeztetést kérek.'};
const cases=[
['Kesztyűgyár, e-mail, üres üzenet',()=>validateJoin(good,today).ok],
['Máshol, telefon, üzenet',()=>validateJoin(other,today).ok],
['Hiányzó helyszín',()=>!validateJoin({...good,place:''},today).ok],
['Hiányzó név',()=>!validateJoin({...good,name:''},today).ok],
['Hiányzó elérhetőség',()=>!validateJoin({...good,contact:''},today).ok],
['Hibás elérhetőség',()=>!validateJoin({...good,contact:'abc'},today).ok],
['Nem szerda',()=>!validateJoin({...good,date:'2026-12-10'},today).ok],
['Múltbeli szerda',()=>!validateJoin({...good,date:'2026-12-02'},today).ok],
['Szünetbe eső szerda',()=>!validateJoin({...good,date:'2026-12-16'},today).ok],
['Első szerda a szünet után',()=>validateJoin({...good,date:'2027-01-06'},today).ok],
['Más időpont hiányzik',()=>!validateJoin({...other,otherTime:''},today).ok],
['Más időpont a rekordban',()=>validateJoin(other,today).record.time==='kedd este'],
['Más helyszín hiányzik',()=>!validateJoin({...other,otherPlace:''},today).ok],
['Nincs hozzájárulás',()=>!validateJoin({...good,consent:false},today).ok],
['Rejtett dátum kizárása',()=>validateJoin(other,today).record.date===null],
['Üzenet opcionális',()=>validateJoin(good,today).record.message===''],
['Szimulált siker',()=>mockReceive(validateJoin(good,today).record,()=>({ok:true,saved:true,notification:true})).ok],
['Szimulált hiba',()=>!mockReceive(validateJoin(other,today).record,()=>({ok:false})).ok],
['Nem mentett válasz',()=>!mockReceive(validateJoin(other,today).record,()=>({ok:true,saved:false})).ok],
['Túl hosszú üzenet',()=>!validateJoin({...good,message:'a'.repeat(1001)},today).ok]
]; for(const [name,fn] of cases)test(name,()=>assert.equal(fn(),true));
