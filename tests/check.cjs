const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
require('../models.js');const {models,rp,alloc}=global.AkadModels;
const expected={ijarah:18000000,lease:14400000,syirkah:25800000,mudharabah:13600000,murabahah:18000000,mmq:80500000,imbt:39000000,qardh:5000000,salam:10000000,istishna:12000000,wakalah:500000,jualah:900000};
const s=fs.readFileSync('app.js','utf8'),src=s.substring(0,s.indexOf("document.addEventListener('click'"));const ctx={window:{AkadModels:global.AkadModels},Intl,Date,console,crypto,localStorage:{getItem:()=>null}};vm.createContext(ctx);vm.runInContext(src+';globalThis.test={normalizeValues,recordTotals,sanitizeState,endDate,dateString,csvCell};',ctx);const {normalizeValues,recordTotals,sanitizeState,endDate,dateString,csvCell}=ctx.test;
assert.equal(Object.keys(models).length,12);
const sum=(rows,index)=>rows.reduce((a,row)=>a+(typeof row[index]==='number'?row[index]:0),0);
for(const [t,m] of Object.entries(models)){const r=m.calc(m.defaults);assert.equal(r.value,expected[t],t);assert.ok(r.valid,t);assert.ok(m.terms(m.defaults,r).every(x=>typeof x[1]==='string'&&!x[1].includes('undefined')),t);assert.equal(m.checks.length,3);}
assert.equal(models.ijarah.calc(models.ijarah.defaults).net,4300000);assert.equal(models.lease.calc(models.lease.defaults).historyValue,12900000);assert.equal(rp(400000000000000000n),'Rp 400.000.000.000.000.000');
assert.equal(endDate('2024-01-31',1),'2024-02-29');assert.equal(dateString('2024-02-30'),false);assert.equal(csvCell('=bad'),"\"'=bad\"");
assert.equal(normalizeValues('ijarah',{months:3,occupied:99}).occupied,3);
const rec=recordTotals([{direction:'in',amount:1000000},{direction:'out',amount:200000}]);assert.equal(rec.net,800000n);
const imported=sanitizeState({history:[{type:'ijarah',values:{months:4,occupied:8},saved:'2026-12-25'}],records:[{type:'qardh',id:'r1',created:'2026-12-25',milestones:[{id:'d',title:'test',date:'2026-12-26',amount:0,done:false}],entries:[{id:'t',date:'2026-12-25',amount:100000,direction:'in'}]}]});assert.equal(imported.history[0].values.occupied,4);assert.equal(imported.records[0].milestones.length,1);assert.equal(imported.records[0].entries.length,1);
for(let n=1;n<=240;n++){
 let a=models.ijarah.calc({...models.ijarah.defaults,months:n,occupied:Math.floor(n/2),rent:1234567,payment:n%2?'monthly':'upfront'});assert.equal(sum(a.rows,1),a.gross);assert.equal(sum(a.rows,2),a.expenses);assert.equal(a.rows.at(-1)[4],a.net);
 for(const t of ['syirkah','mudharabah']){const b=models[t].calc({...models[t].defaults,months:n,ratio:27.39,revenue:n%2?5678:2345,cost:4321});assert.equal(b.shareA+b.shareB,Math.max(0,b.profit));assert.equal(b.lossA+b.lossB,Math.max(0,-b.profit));assert.equal(b.finalA+b.finalB,b.capital+b.profit);assert.equal(sum(b.rows,4),b.shareA-b.lossA);assert.equal(sum(b.rows,5),b.shareB-b.lossB);}
 let c=models.murabahah.calc({...models.murabahah.defaults,months:n,down:1234567});assert.equal(sum(c.rows,1),c.value);assert.equal(c.rows.at(-1)[2],0);
 let q=models.qardh.calc({...models.qardh.defaults,months:n,payment:n%2?'monthly':'end'});assert.equal(sum(q.rows,1),q.value);assert.equal(q.rows.at(-1)[2],0);
 let i=models.istishna.calc({...models.istishna.defaults,months:n});assert.equal(sum(i.rows,1),i.value);assert.equal(i.rows.at(-1)[2],0);
 let mmq=models.mmq.calc({...models.mmq.defaults,months:n,portion:67.49});assert.equal(sum(mmq.rows,3),mmq.value);assert.equal(mmq.rows.at(-1)[4],'0%');assert.equal(mmq.rows.at(-1)[5],'100%');
 let imbt=models.imbt.calc({...models.imbt.defaults,months:n,transfer:n%2?'gift':'sale'});assert.equal(sum(imbt.rows,1)+sum(imbt.rows,2),imbt.value);
 let lease=models.lease.calc({...models.lease.defaults,months:n,occupied:n});assert.equal(sum(lease.rows,1),lease.value);assert.equal(lease.rows.at(-1)[4],lease.historyValue);
 let salam=models.salam.calc({...models.salam.defaults,months:n,qty:n});assert.equal(sum(salam.rows,1),salam.value);
 let wakalah=models.wakalah.calc({...models.wakalah.defaults,months:n,qty:n});assert.equal(sum(wakalah.rows,1),wakalah.value);
 let jualah=models.jualah.calc({...models.jualah.defaults,target:n,achieved:Math.floor(n/2)});assert.equal(sum(jualah.rows,2),jualah.value);
}
console.log('12 model × 240 = 2,880 skenario perhitungan lulus, termasuk jadwal, pembulatan, rugi, impor & rekap kas.');
