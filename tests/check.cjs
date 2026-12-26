const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
require('../models.js');const {models,rp,alloc}=global.AkadModels;
require('../doc-templates.js'); const templates=global.AkadDocTemplates;
const expected={ijarah:18000000,lease:14400000,syirkah:25800000,mudharabah:13600000,murabahah:18000000,mmq:80500000,imbt:39000000,qardh:5000000,salam:10000000,istishna:12000000,wakalah:500000,jualah:900000};
const s=fs.readFileSync('app.js','utf8'),src=s.substring(0,s.indexOf("document.addEventListener('click'"));const ctx={window:{AkadModels:global.AkadModels,AkadDocTemplates:templates},Intl,Date,console,crypto,localStorage:{getItem:()=>null}};vm.createContext(ctx);vm.runInContext(src+';globalThis.test={normalizeValues,recordTotals,sanitizeState,endDate,dateString,csvCell,newDoc,renderDocFields,renderDocument,unfilledDoc,docs,syncDocPreview,toggleDocEdit,canExport,dirty,setDocView,setDocPage:p=>{page=p},setDocType:t=>{type=t}};',ctx);const {normalizeValues,recordTotals,sanitizeState,endDate,dateString,csvCell}=ctx.test;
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

// Template text, context-change preservation, and generated agreement tests.
let cases=0;
for(const t of Object.keys(models)){
 for(const c of Object.keys(templates.contexts)){
  const fields=templates.make(t,c);
  assert.deepEqual(Object.keys(fields).sort(),[...templates.fields].sort());
  for(const f of templates.fields){
   assert.ok(fields[f].trim().length>60&&fields[f].length<=2400, t+' '+c+' '+f);
   assert.ok(!fields[f].includes('undefined'),t+' '+c+' '+f);
  }
  assert.ok(Object.values(fields).some(v=>templates.countUnfilled(v)>0));
  cases++;
 }
 ctx.test.setDocType(t);
 const d=ctx.test.docs[t].data;
 assert.equal(d.context,templates.defaults[t]);
 for(const f of templates.fields)assert.ok(d[f].trim().length>60,t+' '+f);
 const html=ctx.test.renderDocument();
 assert.ok(html.includes('DRAF PERJANJIAN')&&html.includes('Pasal'),t);
 assert.ok(html.includes('[nama Pihak I]'),t);
 assert.ok(ctx.test.unfilledDoc()>0,t);
}
const edited=templates.make('syirkah','property');
edited.object='Nama usaha Sewa Makmur — redaksi sendiri';
let merged=templates.merge('syirkah','property','land',edited);
assert.equal(merged.values.object,edited.object);
assert.equal(merged.preserved,1);
assert.equal(merged.values.proof,templates.make('syirkah','land').proof);
merged=templates.merge('syirkah','property','land',edited,true);
assert.equal(merged.preserved,0);
assert.equal(merged.values.object,templates.make('syirkah','land').object);
assert.ok(templates.countUnfilled(templates.rahn.review.text)>0);
assert.ok(templates.countUnfilled(templates.rahn.settled.text)>0);
ctx.test.setDocType('syirkah');
const sy=ctx.test.docs.syirkah.data;
sy.rahnStatus='review';sy.rahnMemo=templates.rahn.review.text;
let html=ctx.test.renderDocument();
assert.ok(html.includes('Status: draf rencana')&&html.includes('Kedudukan akad baru'));
sy.rahnStatus='settled';sy.rahnMemo=templates.rahn.settled.text;
html=ctx.test.renderDocument();
assert.ok(html.includes('Kedudukan akad baru')&&html.includes('Bukti penyelesaian'));
sy.rahnStatus='new';sy.rahnMemo='';
assert.ok(!ctx.test.renderDocument().includes('Kedudukan akad baru'));
console.log(cases+' kombinasi template, 12 naskah akad, preservasi edit, reset, dan status gadai lama lulus.');

// DOM adapter test for actual generated field markup and control handlers.
const elements=new Map();
const fields=[];
const el=id=>{if(!elements.has(id))elements.set(id,{value:'',textContent:'',innerHTML:'',style:{},dataset:{},classList:{toggle(){}},setAttribute(k,v){this[k]=v},querySelector:()=>null,hidden:false});return elements.get(id)};
ctx.document={getElementById:el,querySelectorAll:sel=>sel==='[data-doc]'?fields:[]};
ctx.window.matchMedia=()=>({matches:true});
ctx.test.setDocPage('perjanjian');
for(const key of ['aName','aId','aAddress','bName','bAddress','number','object','proof','scope','operations','payment','termination','signDate','place']) {
 const item=el('doc-'+key);item.dataset.doc=key;item.handlers={};item.addEventListener=(name,fn)=>{item.handlers[name]=fn};fields.push(item);
}
ctx.confirm=()=>true;ctx.setTimeout=()=>1;ctx.clearTimeout=()=>{};
ctx.test.setDocType('ijarah');
ctx.test.renderDocFields();
for(const f of templates.fields)assert.ok(el('docFields').innerHTML.includes('id="doc-'+f+'"'));
assert.ok(el('docFields').innerHTML.includes('id="docContext"'));
assert.equal(typeof el('docContext').onchange,'function');
assert.equal(typeof el('rahnStatus').onchange,'function');
assert.equal(typeof el('resetTemplates').onclick,'function');
el('docContext').value='land';el('docContext').onchange();
assert.equal(ctx.test.docs.ijarah.data.context,'land');
assert.equal(ctx.test.docs.ijarah.data.object,templates.make('ijarah','land').object);
ctx.test.docs.ijarah.data.object='Objek khusus yang telah diedit';
el('docContext').value='goods';el('docContext').onchange();
assert.equal(ctx.test.docs.ijarah.data.object,'Objek khusus yang telah diedit');
el('resetTemplates').onclick();
assert.equal(ctx.test.docs.ijarah.data.object,templates.make('ijarah','goods').object);
el('rahnStatus').value='review';el('rahnStatus').onchange();
assert.ok(el('docFields').innerHTML.includes('id="doc-rahnMemo"'));
assert.ok(el('docAlert').textContent.includes('belum dituntaskan'));
console.log('Markup formulir, pemilihan objek, status gadai dan tombol reset lulus uji handler.');

// Verify fully automatic previews (without creating or saving a letter).
const draft=ctx.test.docs.ijarah, paper=el('paper');
assert.ok(draft.generated&&!draft.dirty);
assert.equal(paper.innerHTML.match(/class="identity-table"/g).length,2);
assert.equal(paper.innerHTML.match(/class="identity-separator">:<\/td>/g).length,4);
assert.ok(!paper.innerHTML.includes('Nomor :'));
el('doc-number').value='012/AKAD/2026';el('doc-number').handlers.input();
assert.ok(paper.innerHTML.includes('Nomor : 012/AKAD/2026'));
el('doc-aName').value='Muhammad Contoh';el('doc-aName').handlers.input();
assert.ok(paper.innerHTML.includes('Muhammad Contoh'));
el('doc-aId').value='000000000001';el('doc-aId').handlers.input();
assert.equal(paper.innerHTML.match(/class="identity-separator">:<\/td>/g).length,5);
el('doc-aAddress').value='Jalan Contoh Nomor 11\nKecamatan Contoh, Kabupaten Contoh';el('doc-aAddress').handlers.input();
assert.ok(paper.innerHTML.includes('11<br>Kecamatan Contoh'));
el('doc-object').value='<script>uji</script> Redaksi objek perubahan';el('doc-object').handlers.input();
assert.ok(paper.innerHTML.includes('&lt;script&gt;uji&lt;/script&gt; Redaksi objek perubahan'));
assert.ok(!paper.innerHTML.includes('<script>'));
assert.equal(draft.dirty,false);
assert.equal(ctx.test.canExport(),true);
ctx.test.setDocView('preview',false);assert.equal(el('docLayout').dataset.view,'preview');
ctx.test.setDocView('form',false);assert.equal(el('showDocForm')['aria-pressed'],'true');
// Intentional manual mode: preserve free text, prevent stale exports, return to live mode.
ctx.test.toggleDocEdit();assert.ok(draft.manual&&el('docDataFieldset').disabled);
draft.manualChanged=true;draft.html='<p>Redaksi manual</p>';paper.innerHTML=draft.html;
ctx.test.syncDocPreview(true);assert.equal(paper.innerHTML,draft.html);
ctx.test.dirty();assert.equal(ctx.test.canExport(),false);
ctx.test.toggleDocEdit();assert.ok(!draft.manual&&!draft.dirty&&!el('docDataFieldset').disabled);
assert.ok(paper.innerHTML.includes('Muhammad Contoh'));
assert.ok(!paper.innerHTML.includes('Redaksi manual'));
assert.ok(ctx.test.canExport());
ctx.test.setDocType('syirkah');ctx.test.renderDocFields();assert.ok(!paper.innerHTML.includes('Muhammad Contoh'));
ctx.test.setDocType('ijarah');ctx.test.renderDocFields();assert.ok(paper.innerHTML.includes('Muhammad Contoh'));
console.log('Preview realtime, titik dua, alamat multibaris, escaping, berpindah akad, mode manual dan ekspor tanpa tombol buat lulus.');
