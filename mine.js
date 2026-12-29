// Đề của bạn: file PDF và file nghe chỉ nằm trong IndexedDB của trình duyệt này
import * as pdfjs from './vendor/pdfjs/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
const $=i=>document.getElementById(i),id=new URLSearchParams(location.search).get('id');
const mmss=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const ask=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const db=(()=>{const r=indexedDB.open('ielts',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');return ask(r)})();
const files=async m=>(await db).transaction('files',m).objectStore('files');
const get=async k=>ask((await files('readonly')).get(k)),keys=async()=>ask((await files('readonly')).getAllKeys());
const put=async(k,f)=>{const t=(await db).transaction('files','readwrite');t.objectStore('files').put({name:f.name,data:f},k);return new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})};
const drop=async k=>ask((await files('readwrite')).delete(k));

// ---------- Danh sách
const testNo=n=>n.match(/test[\s_-]*0*(\d+)/i)?.[1],secNo=n=>n.match(/(?:section|part)[\s_-]*0*([1-9])/i)?.[1];
// "01_Passage_2_-_The_future_never_dies_Q14-26.pdf" thành "Reading 1, Passage 2: The future never dies"
const nameOf=n=>{const p=n.match(/(?:^|[^\da-z])0*(\d+)[\s_-]+passage[\s_-]*([1-3])[\s_-]*(.*)\.pdf$/i);
 if(p){const t=p[3].replace(/[\s_-]*Q\d+[\d\s_-]*$/i,'').replace(/_+/g,' ').trim();return`Reading ${p[1]}, Passage ${p[2]}${t?': '+t:''}`.replace(/\|/g,' ')}
 const t=testNo(n);return t?'Test '+t:n.replace(/\.pdf$/i,'').replace(/[_|]+/g,' ').slice(0,80)};
async function list(){
 const T={};for(const k of await keys()){const[t,p]=k.split('|');(T[t]??=[]).push(p)}
 const R=store();$('tests').innerHTML=Object.keys(T).sort((a,b)=>a.localeCompare(b,'vi',{numeric:true})).map(t=>{
  const s=T[t].filter(p=>p!=='pdf').sort(),r=R['my:'+t],pdf=T[t].includes('pdf');
  const info=/^Reading \d/.test(t)?'Bài đọc':(pdf?'Có đề':'Chưa có file PDF')+', '+(s.length?'có file nghe phần '+s.join(', '):'chưa có file nghe');
  const st=r?.best!=null?r.best+'/'+r.of:r?.ans&&Object.keys(r.ans).length?'Đang làm':'Làm bài',a=`<span><b>${esc(t)}</b><small>${info}</small></span>`;
  return`<li class="line">${pdf?`<a class="test" href="mine.html?id=${encodeURIComponent(t)}">${a}<span class="${r?.best!=null?'got':''}">${st}</span></a>`:`<div class="test">${a}</div>`}<button type="button" data-del="${esc(t)}" aria-label="Xóa ${esc(t)}">Xóa</button></li>`}).join('')}
async function add(fs){
 const bad=[];let n=0;fs=[...fs];navigator.storage?.persist?.();
 for(const f of fs){$('note').textContent=`Đang lưu ${++n}/${fs.length}…`;
  const pdf=/\.pdf$/i.test(f.name),au=/\.(mp3|m4a|wav|ogg)$/i.test(f.name),t=testNo(f.name),s=secNo(f.name);
  if(!pdf&&!au||au&&(!t||!s)){bad.push(f.name);continue}
  try{await put((pdf?nameOf(f.name):'Test '+t)+'|'+(pdf?'pdf':s),f)}
  catch(e){$('note').textContent=e?.name==='QuotaExceededError'?'Trình duyệt hết chỗ lưu. Hãy xóa bớt đề cũ rồi thử lại.':'Không lưu được file. Trình duyệt có thể đang ở chế độ ẩn danh.';return list()}}
 $('note').textContent=(n-bad.length?`Đã lưu ${n-bad.length} file.`:'')+(bad.length?` Chưa dùng được: ${bad.join(', ')}. Tên file nghe cần có số đề và số phần, ví dụ Test 1 Section 2.mp3.`:'');list()}
function library(){
 $('lib').hidden=false;list().catch(()=>{$('note').textContent='Trình duyệt này không cho lưu file. Hãy thử Chrome, và không dùng chế độ ẩn danh.'});
 $('pick').onchange=async e=>{await add(e.target.files);e.target.value=''};
 for(const k of['dragover','drop'])document.addEventListener(k,e=>{e.preventDefault();if(k==='drop'&&e.dataTransfer.files.length)add(e.dataTransfer.files)});
 $('tests').onclick=async e=>{const b=e.target.closest('[data-del]');if(!b)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Xóa hẳn?';return}
  const t=b.dataset.del;for(const k of await keys())if(k.split('|')[0]===t)await drop(k);const R=store();delete R['my:'+t];localStorage.setItem('ielts',JSON.stringify(R));list()}}

// ---------- Đọc PDF
// Gom chữ thành dòng; ô cách xa nhau được ngăn bằng tab
async function lines(pg){
 const L=[];for(const it of(await pg.getTextContent()).items){if(!it.str.trim())continue;const x=it.transform[4],y=it.transform[5];let l=L.find(l=>Math.abs(l.y-y)<4);if(!l)L.push(l={y,c:[]});l.c.push({x,e:x+it.width,s:it.str})}
 return L.sort((a,b)=>b.y-a.y).map(l=>{l.c.sort((a,b)=>a.x-b.x);let s='',e=null;for(const c of l.c){if(e!=null)s+=c.x-e>14?'\t':c.x-e>1?' ':'';s+=c.s;e=c.e}return{y:l.y,x:l.c[0].x,e,s:s.replace(/ +/g,' ').trim()}})}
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
let KEY={},A0=1,N=40,PG=[],qEnd=0,R,cut=0,doc,urls={},sure=0;const rid='my:'+id;
const TOT=()=>N-A0+1;
const given=n=>String(R.ans[n]??'').trim();
function right(n){
 if(R.fix?.[n]!=null)return!!R.fix[n];const k=KEY[n],v=given(n);if(!k||!v)return false;
 if(k.set){const want=k.t.split(/[,\s]+/).map(flat).filter(Boolean);for(let i=k.set[0];i<n;i++)if(flat(given(i))===flat(v))return false;return want.includes(flat(v))}
 const w=ways(k.t),x=flat(v);return w.includes(x)||w.includes(SHORT[x])}
const score=()=>{let s=0;for(let n=A0;n<=N;n++)s+=right(n);return s};
const saveR=()=>keep(rid,R);

async function test(){
 $('title').textContent=id;$('sub').textContent='Đang mở đề…';const f=await get(id+'|pdf').catch(()=>null);
 if(!f){$('sub').innerHTML='Không còn file của đề này trong trình duyệt. <a href="mine.html">Chọn lại file</a>';return}
 try{doc=await pdfjs.getDocument({data:await f.data.arrayBuffer()}).promise;for(let i=1;i<=doc.numPages;i++)PG.push(await lines(await doc.getPage(i)))}
 catch{$('sub').innerHTML='Không đọc được file PDF này. <a href="mine.html">Chọn file khác</a>';return}
 let best=-1,bi=-1;PG.forEach((ls,i)=>{const h=ls.findIndex(l=>/^(answers?( ?keys?)?|solutions?|đáp án)\s*:?$/i.test(l.s));if(h<0)return;const A=answers(ls.slice(h+1)),c=Object.keys(A).length;if(c>best){best=c;bi=i;KEY=A}});
 if(best<5){KEY={};bi=doc.numPages}else{if(best<40&&PG[bi+1]){const M=answers(PG[bi+1].slice(0,PG[bi+1].findIndex(l=>/transcript|section|tapescript/i.test(l.s))+1||undefined));KEY={...M,...KEY}}const n=Object.keys(KEY).map(Number);N=Math.max(...n);A0=Math.min(...n)}
 qEnd=bi;R=store()[rid]||{ans:{}};
 for(const k of await keys()){const[t,p]=k.split('|');if(t===id&&p!=='pdf')urls[p]=URL.createObjectURL((await get(k)).data)}
 const s=Object.keys(urls).sort();$('sec').innerHTML=s.map(x=>`<option value="${x}">Phần ${x}</option>`).join('');
 for(const x of['sec','pp','bk','seek','tm','rt'])$(x).hidden=!s.length;if(s.length)au.src=urls[s[0]];
 $('sub').textContent=TOT()+' câu'+(s.length?', có file nghe phần '+s.join(', '):'');
 $('bar').hidden=$('cols').hidden=false;document.body.className='two';document.body.dataset.pane='t';show()}
function show(){sure=0;$('give').hidden=!!R.done;$('give').textContent='Nộp bài';$('err').textContent=Object.keys(KEY).length?'':'Không tìm thấy bảng đáp án trong file, nên sau khi nộp bạn tự chấm từng câu.';swap();sheet();left();pages()}

// Trước khi nộp chỉ hiện các trang đề, nộp rồi mới hiện đáp án và lời thoại
async function pages(){
 const my=++cut,box=$('text'),end=R.done?doc.numPages:qEnd;box.innerHTML=Array.from({length:end},(_,i)=>`<div class="pg" id="p${i}"><canvas role="img" aria-label="Trang ${i+1} của đề"></canvas></div>`).join('');
 for(let i=0;i<end;i++){const p=await doc.getPage(i+1);if(my!==cut)return;const v=p.getViewport({scale:1}),k=Math.min(2.6,Math.max(1.6,900/v.width*Math.min(2,devicePixelRatio||1))),w=p.getViewport({scale:k}),c=box.children[i].firstChild;c.width=w.width;c.height=w.height;await p.render({canvasContext:c.getContext('2d'),viewport:w}).promise;if(my!==cut)return}}
function find(n){for(let i=qEnd+1;i<PG.length;i++){const l=PG[i].find(l=>new RegExp('\\(\\s*Q\\s*'+n+'\\s*\\)','i').test(l.s));if(l)return{i,l}}}
async function jump(n){
 const h=find(n);if(!h)return;document.body.dataset.pane='t';swap();const v=(await doc.getPage(h.i+1)).getViewport({scale:1}),e=$('p'+h.i);document.querySelector('.here')?.remove();
 const m=document.createElement('i');m.className='here';m.style.cssText=`left:${100*(h.l.x-4)/v.width}%;width:${100*(h.l.e-h.l.x+8)/v.width}%;top:${100*(1-(h.l.y+12)/v.height)}%;height:${100*17/v.height}%`;e.append(m);m.scrollIntoView({block:'center'})}

function sheet(){
 const D=!!R.done,s=D?score():0;let h=D?`<div id="score"><p><b>${s}/${TOT()}</b></p><p>${find(A0)?'Bấm “Xem lời thoại” để thấy chỗ có đáp án. ':''}Nếu cách viết của bạn cũng đúng, bấm “Tính là đúng”.</p><div class="row"><button type="button" id="again">Làm lại</button><a class="btn" href="mine.html">Chọn đề khác</a></div></div>`:'';
 for(let a=A0;a<=N;a+=10){const b=Math.min(N,a+9);h+=`<section class="grp"><h2>Câu ${a}–${b}</h2><div class="sheet">`;
  for(let n=a;n<=b;n++){h+=`<div class="q"><label class="row"><span class="no">${n}</span><input type="text" name="${n}" value="${esc(R.ans[n]??'')}" autocapitalize="off" autocorrect="off" spellcheck="false" ${D?'disabled':''}></label>`;
   if(D){const ok=right(n),k=KEY[n];h+=`<div class="res ${ok?'good':''}"><p><b>${ok?'Đúng':given(n)?'Sai':'Chưa trả lời'}</b>${k?`. Đáp án: <strong lang="en">${esc(k.t)}</strong>${k.set?' (thứ tự nào cũng được)':''}`:''}</p><div class="row">${find(n)?`<button type="button" data-j="${n}">Xem lời thoại</button>`:''}${given(n)?`<button type="button" data-f="${n}">${ok?'Tính là sai':'Tính là đúng'}</button>`:''}</div></div>`}
   h+='</div>'}
  h+='</div></section>'}
 $('qs').innerHTML=h+(D?'':'<div><button class="fill">Nộp bài</button></div>')}
const filled=()=>{let c=0;for(let n=A0;n<=N;n++)c+=!!given(n);return c};
const left=()=>{$('left').textContent=R.done?'':`Đã làm ${filled()}/${TOT()}`};
const swap=()=>{$('sw').textContent=document.body.dataset.pane==='t'?'Xem phiếu trả lời':'Xem đề'};
$('sw').onclick=()=>{document.body.dataset.pane=document.body.dataset.pane==='t'?'q':'t';swap();scrollTo(0,0)};
$('qs').addEventListener('input',e=>{R.ans[e.target.name]=e.target.value;sure=0;$('give').textContent='Nộp bài';left();saveR()});
// Enter sang câu tiếp theo thay vì nộp bài
$('qs').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.name&&!e.isComposing){e.preventDefault();$('qs').querySelector(`[name="${+e.target.name+1}"]`)?.focus()}});
function done(){R.best=Math.max(R.best??0,score());R.of=TOT();saveR()}
function give(){const m=TOT()-filled();if(m&&!sure){sure=1;$('give').textContent='Vẫn nộp';$('err').textContent=`Còn ${m} câu chưa làm. Bấm “Vẫn nộp” nếu muốn nộp luôn.`;return}
 au.pause();R.done=Date.now();done();document.body.dataset.pane='q';show();$('qs').scrollTop=0;scrollTo(0,0)}
$('give').onclick=give;$('qs').onsubmit=e=>{e.preventDefault();give()};
$('qs').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='again'){R={best:R.best,of:R.of,ans:{}};saveR();document.body.dataset.pane='t';show();scrollTo(0,0)}
 else if(b.dataset.j)jump(+b.dataset.j);
 else if(b.dataset.f){const n=b.dataset.f,y=$('qs').scrollTop;(R.fix??={})[n]=right(+n)?0:1;R.best=Math.max(R.best??0,score());saveR();sheet();$('qs').scrollTop=y;$('qs').querySelector(`[data-f="${n}"]`)?.focus({preventScroll:true})}};

// ---------- Âm thanh
const au=new Audio();
const bar=()=>{$('pp').textContent=au.paused?'Nghe':'Dừng';if(au.duration)$('seek').max=au.duration;$('seek').value=au.currentTime;$('tm').textContent=mmss(au.currentTime)+' / '+mmss(au.duration||0)};
for(const k of['play','pause','timeupdate','loadedmetadata','seeked'])au.addEventListener(k,bar);
const play=()=>au.play().catch(e=>{if(e.name!=='AbortError')$('err').textContent='Không phát được file nghe này. Hãy chọn lại file ở mục Đề của bạn.'});
$('pp').onclick=()=>au.paused?play():au.pause();$('bk').onclick=()=>{au.currentTime=Math.max(0,au.currentTime-5)};
$('seek').oninput=e=>{au.currentTime=+e.target.value};$('rt').onchange=e=>{au.defaultPlaybackRate=au.playbackRate=+e.target.value};
$('sec').onchange=()=>{const p=!au.paused;au.src=urls[$('sec').value];if(p)play()};
if(id)test();else library();
