// A kesztyűgyári szerdai órák szünetei — a src/taichi-naptar.js MÁSOLATA.
// Ha ott változik, itt is írd át; a tests/taichi-form.test.js figyeli az egyezést.
export function szunetek(){return [
 {tol:'2026-12-16',ig:'2027-01-05',ok:'téli szünet'},
];}
export function szunetOka(value){return (szunetek().find(sz=>value>=sz.tol&&value<=sz.ig)||{}).ok||"";}
export function validateJoin(raw,today){
 const d=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,typeof v==="string"?v.trim():v])),errors={};
 if(!["kesztyugyar","elsewhere"].includes(d.place))errors.place="Válaszd ki, hol és mikor gyakorolnál.";
 if(d.place==="kesztyugyar"){const day=new Date((d.date||"")+"T12:00:00Z");if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date||"")||!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==d.date||d.date<today||day.getUTCDay()!==3)errors.date="Mai vagy későbbi szerdát válassz.";else if(szunetOka(d.date))errors.date="Ezen a szerdán nincs óra ("+szunetOka(d.date)+"). Válassz egy másik szerdát.";}
 if(d.place==="elsewhere"&&(!d.otherPlace||d.otherPlace.length>160))errors.otherPlace="Add meg a kívánt helyszínt.";
 if(d.place==="elsewhere"&&(!d.otherTime||d.otherTime.length<3||d.otherTime.length>160))errors.otherTime="Írd meg, melyik nap és napszak lenne jó.";
 if(!d.name||d.name.length>120||/[\u0000-\u001f\u007f]/.test(d.name))errors.name="Add meg a neved.";
 const c=d.contact||"",email=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(c)&&c.length<=254,phone=/^\+?[\d\s().-]+$/.test(c)&&c.length<=40&&c.replace(/\D/g,"").length>=7&&c.replace(/\D/g,"").length<=15;
 if(!email&&!phone)errors.contact="Érvényes e-mail-címet vagy telefonszámot adj meg.";
 if((d.message||"").length>1000)errors.message="Az üzenet legfeljebb 1000 karakter.";
 if(d.consent!==true)errors.consent="Jelöld az adatkezelési tájékoztató tudomásulvételét.";
 if(Object.keys(errors).length)return {ok:false,errors};
 return {ok:true,record:{program:"Tai Chi",place:d.place==="kesztyugyar"?"Kesztyűgyár":d.otherPlace,date:d.place==="kesztyugyar"?d.date:null,time:d.place==="kesztyugyar"?"10:30-tól":d.otherTime,name:d.name,contact:c,contactType:email?"email":"phone",message:d.message||"",consent:true}};
}
export function mockReceive(record,receiver){
 const result=receiver(record);
 return result&&result.ok===true&&result.saved===true?{ok:true,notification:result.notification===true,record}: {ok:false,error:"A próbaküldés nem sikerült. Az adataid megmaradtak."};
}
