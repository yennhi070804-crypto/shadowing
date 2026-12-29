// Kho file trong trình duyệt, đọc PDF và so đáp án
import * as pdfjs from './vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
export {pdfjs};
const ask=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const db=(()=>{const r=indexedDB.open('ielts',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');return ask(r)})();
const files=async m=>(await db).transaction('files',m).objectStore('files');
const get=async k=>ask((await files('readonly')).get(k)),keys=async()=>ask((await files('readonly')).getAllKeys());
const put=async(k,f)=>{const t=(await db).transaction('files','readwrite');t.objectStore('files').put({name:f.name,data:f},k);return new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})};
const drop=async k=>ask((await files('readwrite')).delete(k));

// Gom chữ thành dòng; ô cách xa nhau được ngăn bằng tab
async function lines(pg){
 const L=[],its=(await pg.getTextContent()).items.filter(it=>it.str.trim()).sort((a,b)=>b.height-a.height),mid=its[its.length>>1]?.height||11;
 for(const it of its){const x=it.transform[4],y=it.transform[5],sup=it.height<mid*.8;let l=L.find(l=>Math.abs(l.y-y)<4)||sup&&L.find(l=>Math.abs(l.y-y)<8);if(!l)L.push(l={y,c:[]});l.c.push({x,e:x+it.width,s:it.str})}
 return L.sort((a,b)=>b.y-a.y).map(l=>{l.c.sort((a,b)=>a.x-b.x);let s='',e=null;const at=[];
  for(const c of l.c){if(e!=null&&c.x-e>1){s+=c.x-e>14?'\t':' ';at.push(e)}const wd=[...c.s].map(q=>q==='…'?1.45:/[.,:;'’iIlj!| ]/.test(q)?.52:/[mwMW]/.test(q)?1.6:1.03),tt=wd.reduce((a,b)=>a+b,0);let u=0;for(let i=0;i<c.s.length;i++){at.push(c.x+(c.e-c.x)*u/tt);u+=wd[i]??0}s+=c.s;e=c.e}
  return{y:l.y,x:l.c[0].x,e,raw:s,cs:l.c,at:i=>at[i]??e,s:s.replace(/ +/g,' ').trim()}})}
function answers(ls){
 const A={};for(const{s}of ls){const c=s.split('\t').map(x=>x.trim());
  for(let i=0;i<c.length;i++){let t=c[i];if(/^\d{1,2}(\s*[-–]\s*\d{1,2})?[.)]?$/.test(t)&&c[i+1])t+=' '+c[++i];
   const m=t.match(/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?[.)]?(?:\s+|(?=[A-Z]$))(.+)$/);if(!m)continue;const a=+m[1],b=+(m[2]||a);
   if(a<1||b>40||b<a||A[a])continue;for(let n=a;n<=b;n++)A[n]={t:m[3].trim(),set:b>a?[a,b]:null}}}
 return A}
const norm=s=>String(s??'').toLowerCase().replace(/[’‘]/g,"'").replace(/[£$]/g,'').replace(/(\d)[:](\d)/g,'$1.$2').replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/[-–]/g,' ').replace(/\s+/g,' ').replace(/[.,;]+$/,'').trim();
const flat=s=>norm(s).replace(/[()]/g,'').replace(/ /g,'');
// "(the) lake", "pizza(s)", "a/b" đều sinh ra nhiều cách viết đúng
const SHORT={t:'true',f:'false',ng:'notgiven',y:'yes',n:'no'};
const ways=t=>[t,...t.split('/')].flatMap(x=>[x,x.replace(/\([^)]*\)/g,' ')]).map(flat).filter(Boolean);
export {get,keys,put,drop,lines,answers,flat,ways,SHORT};
