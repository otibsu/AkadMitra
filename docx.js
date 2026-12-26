/* Minimal dependency-free Office Open XML writer for generated agreements. */
(function(){'use strict';
const encoder=new TextEncoder();const X=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const table=Uint32Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0});
function crc(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function zip(files){const parts=[],central=[];let offset=0;for(const [name,value] of Object.entries(files)){const n=encoder.encode(name),v=encoder.encode(value),sum=crc(v),h=new Uint8Array(30+n.length),d=new DataView(h.buffer);d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(6,0x800,true);d.setUint32(14,sum,true);d.setUint32(18,v.length,true);d.setUint32(22,v.length,true);d.setUint16(26,n.length,true);h.set(n,30);parts.push(h,v);const c=new Uint8Array(46+n.length),cd=new DataView(c.buffer);cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint16(8,0x800,true);cd.setUint32(16,sum,true);cd.setUint32(20,v.length,true);cd.setUint32(24,v.length,true);cd.setUint16(28,n.length,true);cd.setUint32(42,offset,true);c.set(n,46);central.push(c);offset+=h.length+v.length}const size=central.reduce((a,c)=>a+c.length,0),e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,central.length,true);v.setUint16(10,central.length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);return new Blob([...parts,...central,e],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
function run(t,bold=false,italic=false){return String(t).split('\n').map((line,i)=>(i?'<w:r><w:br/></w:r>':'')+`<w:r>${bold||italic?`<w:rPr>${bold?'<w:b/>':''}${italic?'<w:i/>':''}</w:rPr>`:''}<w:t xml:space="preserve">${X(line)}</w:t></w:r>`).join('')}
function runs(node,bold=false,italic=false){if(node.nodeType===3)return run(node.nodeValue,bold,italic);if(node.nodeType!==1)return '';const tag=node.tagName;if(tag==='BR')return '<w:r><w:br/></w:r>';return [...node.childNodes].map(c=>runs(c,bold||tag==='B'||tag==='STRONG',italic||tag==='I'||tag==='EM')).join('')}
// A4 portrait: 210 × 297 mm; 22 mm side margins; 20 mm top/bottom.
// Available content width = 11906 - 2 × 1247 = 9412 twips.
const WIDTH=9412;
const has=(node,name)=>node.classList?.contains(name);
const textOf=node=>node?.textContent??'';
function para(content,{style='Normal',align='both',before=0,after=120,line=336,keep=false,keepLines=false}={}){
  return `<w:p><w:pPr><w:pStyle w:val="${style}"/>${keep?'<w:keepNext/>':''}${keepLines?'<w:keepLines/>':''}<w:widowControl/><w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/><w:jc w:val="${align}"/></w:pPr>${content}</w:p>`;
}
function noBorderTable(widths,rows){
  const borders=['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="nil"/>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${WIDTH}" w:type="dxa"/><w:jc w:val="left"/><w:tblBorders>${borders}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows}</w:tbl>`;
}
function cell(w,body){return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:vAlign w:val="top"/></w:tcPr>${body}</w:tc>`}
function identity(el){
  const widths=[2353,470,6589];
  const rows=[...el.querySelectorAll('tr')].map(row=>{
    const cols=[...row.children];if(cols.length!==3)return '';
    return '<w:tr><w:trPr><w:cantSplit/></w:trPr>'+cols.map((c,i)=>cell(widths[i],para(runs(c),{align:i===1?'center':'left',before:0,after:40,line:336}))).join('')+'</w:tr>';
  }).join('');
  return noBorderTable(widths,rows);
}
function signature(el){
  const widths=[WIDTH/2,WIDTH/2];
  const cells=[...el.children].slice(0,2).map((div,i)=>{
    const strong=div.querySelector('strong'),role=div.querySelector('.signature-role');
    const label=role?textOf(role):[...div.childNodes].filter(n=>n!==strong).map(textOf).join('');
    return cell(widths[i],para(run(label,true),{align:'center',after:0,keep:true,keepLines:true})+para(run(textOf(strong),true),{align:'center',before:760,after:120,keepLines:true}));
  });
  while(cells.length<2)cells.push(cell(widths[cells.length],para('',{align:'center'})));
  return noBorderTable(widths,'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+cells.join('')+'</w:tr>');
}
function blocks(node){
  if(node.nodeType===3)return textOf(node).trim()?para(run(textOf(node))):'';
  if(node.nodeType!==1)return '';
  const tag=node.tagName;
  if(has(node,'identity-table'))return identity(node);
  if(has(node,'signature'))return signature(node);
  if(has(node,'doc-signing')||has(node,'doc-witnesses'))return [...node.childNodes].map(blocks).join('');
  if(tag==='H1')return para(runs(node,true),{style:'Title',align:'center',after:80,keep:true,keepLines:true});
  if(tag==='H2')return para(runs(node,true),{style:'Heading1',align:'center',before:240,after:100,keep:true,keepLines:true});
  if(tag==='H3')return para(runs(node,true),{style:'Party',align:'left',before:180,after:70,keep:true,keepLines:true});
  if(has(node,'doc-number'))return para(runs(node),{align:'center',after:50,keep:true});
  if(has(node,'doc-subtitle'))return para(runs(node,false,true),{style:'Subtitle',align:'center',after:300,keep:true});
  if(has(node,'doc-date'))return para(runs(node),{align:'right',before:240,after:180,keep:true,keepLines:true});
  if(has(node,'doc-witness-label'))return para(runs(node,true),{align:'center',before:180,after:100,keep:true});
  if(tag==='UL'||tag==='OL')return [...node.children].map((n,i)=>para(run(tag==='UL'?'• ':`${i+1}. `)+runs(n))).join('');
  if(tag==='DIV'&&[...node.children].some(n=>['P','DIV','TABLE','H1','H2','H3','UL','OL'].includes(n.tagName)))return [...node.childNodes].map(blocks).join('');
  return para(runs(node),{align:has(node,'doc-meta')?'center':'both'});
}
function content(el){return [...el.childNodes].map(blocks).join('')}
const start='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const rel='http://schemas.openxmlformats.org/package/2006/relationships';
window.createAgreementDocx=function(el){const files={'[Content_Types].xml':start+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>','_rels/.rels':start+`<Relationships xmlns="${rel}"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,'word/_rels/document.xml.rels':start+`<Relationships xmlns="${rel}"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,'word/styles.xml':start+`<w:styles xmlns:w="${NS}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:widowControl/><w:spacing w:after="120" w:line="336" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr><w:rPr><w:sz w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:keepLines/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:rPr><w:i/><w:sz w:val="20"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:keepLines/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Party"><w:name w:val="Identitas pihak"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:keepLines/></w:pPr><w:rPr><w:b/><w:sz w:val="22"/></w:rPr></w:style></w:styles>`,'word/document.xml':start+`<w:document xmlns:w="${NS}"><w:body>${content(el)}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1247" w:bottom="1134" w:left="1247" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`};return zip(files)};
})();
