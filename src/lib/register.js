import * as XLSX from 'xlsx';

export const HEADERS = {
  incoming: ['No','Tanggal Terima','Terima dari','Tanggal dan no. surat','Perihal','Dit. Kpd.','Lamp','Kode'],
  outgoing: ['No','Tanggal Surat','Nomor surat','Dari Diterima kepada','Perihal','Lampiran','Kode']
};
export const TABLES = {incoming:'incoming_letters',outgoing:'outgoing_letters',schedule:'schedules'};
export const LABELS = {incoming:'Surat Masuk',outgoing:'Surat Keluar'};
const MONTHS=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const FULL=['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember'];
export const str=v=>v==null?'':String(v).trim();
export function dateLabel(v){const s=str(v);if(!s)return '';const [y,m,d]=s.split('-');return d+' '+(MONTHS[Number(m)-1]||m)+' '+y;}
function iso(y,m,d){const s=String(y).padStart(4,'0')+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');const dt=new Date(s+'T00:00:00Z');if(y<1900||y>9999||!Number.isFinite(dt.getTime())||dt.toISOString().slice(0,10)!==s)throw Error('Tanggal tidak valid: '+s);return s;}
export function parseDate(v){
  if(typeof v==='number'){const d=XLSX.SSF.parse_date_code(v);if(d)return iso(d.y,d.m,d.d);throw Error('Tanggal Excel tidak valid.');}
  const s=str(v);if(!s)return null;
  let m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);if(m)return iso(+m[1],+m[2],+m[3]);
  m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);if(m)return iso(+m[3],+m[2],+m[1]);
  m=s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);if(m){const name=m[2].toLowerCase();let i=FULL.indexOf(name);if(i<0)i=MONTHS.findIndex(x=>x.toLowerCase()===name);if(i<0)i=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(name);if(i>=0)return iso(+m[3],i+1,+m[1]);}
  throw Error('Format tanggal tidak dikenal: '+s);
}
export function incomingRef(r){return [dateLabel(r.tanggal_surat),str(r.nomor_surat)].filter(Boolean).join('\n');}
export function outgoingParties(r){return [str(r.dari),str(r.kepada),str(r.diterima)?'Diterima: '+str(r.diterima):''].filter(Boolean).join('\n-\n');}
export function rowCells(r,type){return type==='incoming'?[r.register_no,dateLabel(r.tanggal_terima),r.terima_dari,incomingRef(r),r.perihal,r.ditujukan_kepada,r.lampiran,r.kode]:[r.register_no,dateLabel(r.tanggal),r.nomor_surat,outgoingParties(r),r.perihal,r.lampiran,r.kode];}
export function writeRegister(rows,type,template=false){
  const header=HEADERS[type];const body=template?[]:rows.map(r=>rowCells(r,type).map(v=>v??''));
  const ws=XLSX.utils.aoa_to_sheet([header,...body]);
  const widths=type==='incoming'?[7,18,38,32,62,32,18,18]:[7,18,32,44,65,20,18];
  ws['!cols']=widths.map(w=>({wch:w}));
  ws['!rows']=[{hpt:30},...body.map(row=>({hpt:Math.min(350,Math.max(32,...row.map((v,i)=>String(v).split('\n').reduce((n,l)=>n+Math.max(1,Math.ceil(l.length/(widths[i]-3))),0)*16)))}))];
  ws['!autofilter']={ref:XLSX.utils.encode_range({s:{r:0,c:0},e:{r:Math.max(0,body.length),c:header.length-1}})};
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,LABELS[type]);XLSX.writeFile(wb,(template?'Template_':'Register_')+LABELS[type].replace(' ','_')+'.xlsx');
}
function splitRef(v){
  if(typeof v==='number')return {tanggal_surat:parseDate(v),nomor_surat:null};
  const s=str(v);if(!s||s==='-')return {tanggal_surat:null,nomor_surat:null};
  const m=s.match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4}|\d{1,2}\s+[A-Za-z]+\s+\d{4})(?:\s*\/\s*|\s+|$)([\s\S]*)$/);
  if(!m)return {tanggal_surat:null,nomor_surat:s};
  return {tanggal_surat:parseDate(m[1]),nomor_surat:str(m[2])||null};
}
function splitParties(v){const parts=str(v).split(/\s*\n\s*-\s*\n\s*|\s+-\s+/).map(str);let diterima=null;const rest=parts.filter(p=>{if(/^Diterima:\s*/i.test(p)){diterima=p.replace(/^Diterima:\s*/i,'');return false;}return true;});return {dari:rest[0]||null,kepada:rest.slice(1).join('\n-\n')||null,diterima};}
const cleanHeader=v=>str(v).toLowerCase().replace(/[.\s]+/g,'');
export function parseRegister(buffer,type){
  const wb=XLSX.read(buffer,{type:'array',cellDates:false});const sheet=wb.Sheets[wb.SheetNames[0]];
  if(!sheet)throw Error('Workbook tidak memiliki sheet.');
  const grid=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:true,blankrows:true});
  const wanted=HEADERS[type].map(cleanHeader);
  const start=grid.findIndex((r,i)=>i<30&&wanted.every((h,j)=>cleanHeader(r[j])===h||(type==='outgoing'&&j===1&&cleanHeader(r[j])==='surattanggal')));
  if(start<0)throw Error('Kolom tidak sesuai. Gunakan template '+LABELS[type]+'.');
  const rows=[],errors=[];
  for(let i=start+1;i<grid.length;i++){const r=grid[i];if(!r.slice(1,wanted.length).some(v=>str(v)))continue;
    try{
      const day=parseDate(r[1]);if(!day)throw Error('Tanggal wajib diisi.');
      let data;
      if(type==='incoming'){if(!str(r[2])||!str(r[4]))throw Error('Pengirim dan perihal wajib diisi.');data={tanggal_terima:day,terima_dari:str(r[2]),...splitRef(r[3]),perihal:str(r[4]),ditujukan_kepada:str(r[5])||null,lampiran:str(r[6])||null,kode:str(r[7])||null};}
      else{if(!str(r[4]))throw Error('Perihal wajib diisi. Gunakan tanda - bila memang tidak diketahui.');data={tanggal:day,nomor_surat:str(r[2])||null,...splitParties(r[3]),perihal:str(r[4]),lampiran:str(r[5])||null,kode:str(r[6])||null};}
      rows.push({line:i+1,data});
    }catch(e){errors.push('Baris '+(i+1)+': '+e.message);}
  }
  return {rows,errors};
}
export function recordKey(r,type){const fields=type==='incoming'?['tanggal_terima','terima_dari','tanggal_surat','nomor_surat','perihal','ditujukan_kepada','lampiran','kode']:['tanggal','nomor_surat','dari','diterima','kepada','perihal','lampiran','kode'];return JSON.stringify(fields.map(k=>str(r[k]).replace(/\s+/g,' ').toLowerCase()));}
export function duplicateKey(r,type){const n=str(r.nomor_surat).replace(/\s+/g,'').toLowerCase();if(!n||n==='-')return recordKey(r,type);return JSON.stringify([type==='incoming'?r.tanggal_terima:r.tanggal,n,type==='incoming'?str(r.terima_dari).toLowerCase():str(r.kepada).toLowerCase()]);}
