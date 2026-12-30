// Danh sách đề Listening hoặc Reading của người học: file chỉ nằm trong IndexedDB của trình duyệt này
import {get,keys,put,drop} from './lib.js?v=2612301734';
const $=i=>document.getElementById(i),RD=new URLSearchParams(location.search).get('s')==='reading';
document.body.dataset.s=RD?'r':'l';$('h').textContent=RD?'Reading':'Listening';document.title=$('h').textContent+' - IELTS';$(RD?'nr':'nl').setAttribute('aria-current','page');
$('dt').textContent=RD?'Kéo thả file PDF của đề đọc vào đây':'Kéo thả PDF và MP3 của đề nghe vào đây';$('pick').accept=RD?'.pdf,application/pdf':'.pdf,.mp3,.m4a,.wav,application/pdf,audio/*';
$('ol').innerHTML=RD?'<li>Mỗi passage là một file PDF có cả bài đọc, câu hỏi và đáp án.</li><li>Tên file có chữ Passage 1, 2, 3 thì trang ghép 3 file thành một đề 60 phút.</li><li>Chữ trong PDF phải bôi đen được. Bản chụp ảnh thì trang không đọc được.</li>'
 :'<li>Chọn file PDF của đề và các file MP3 cùng lúc (giữ Cmd hoặc Ctrl để chọn nhiều file). Mỗi lần một đề là dễ nhất.</li><li>Tên MP3 có số Section thì trang xếp theo số đó, không có thì xếp theo thứ tự tên.</li><li>Thiếu file nghe thì bấm “Thêm file nghe” ở đúng đề đó.</li><li>Chữ trong PDF phải bôi đen được. Bản chụp ảnh thì trang không đọc được.</li>';
const testNo=n=>n.match(/test[\s_-]*0*(\d+)/i)?.[1],secNo=n=>n.match(/(?:section|part)[\s_-]*0*([1-9])/i)?.[1];
const clean=n=>n.replace(/\.\w+$/,'').replace(/[_|]+/g,' ').replace(/\s+/g,' ').trim().slice(0,80);
const byName=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true});
// "01_Passage_2_-_The_future_never_dies_Q14-26.pdf" là passage 2 của đề 01
const pass=n=>{const p=n.match(/(?:^|[^a-z])passage[\s_-]*([1-3])(?!\d)[\s_-]*(.*)\.pdf$/i);if(!p)return null;
 const lead=n.match(/(?:^|[^\da-z])0*(\d+)[\s_-]+passage/i)?.[1]||testNo(n);return{no:p[1],set:lead,t:p[2].replace(/[\s_-]*Q\d+[\d\s_-]*$/i,'').replace(/[_|]+/g,' ').trim()}};
// Ba passage cùng số được ghép thành một đề Reading
const setOf=k=>k.replace(/^(Reading \d+), Passage.*$/,'$1');
async function list(){
 const T={};for(const k of await keys()){const[t,p]=k.split('|');if(isRead(setOf(t))===RD)(T[setOf(t)]??=[]).push(/^Reading \d+, Passage/.test(t)?'P'+t.match(/Passage (\d)/)[1]:p)}
 const R=store(),N=Object.keys(T).sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}));
 $('how').open=!N.length;$('tests').innerHTML=N.map(t=>{
  const ps=T[t].filter(p=>p[0]==='P').map(p=>p[1]).sort(),s=T[t].filter(p=>/^\d$/.test(p)).sort(),r=R['my:'+t],pdf=ps.length||T[t].includes('pdf');
  const info=ps.length?'Passage '+ps.join(', '):RD?'Có đề':(pdf?'Có đề':'Chưa có file PDF')+', '+(s.length?'có file nghe phần '+s.join(', '):'chưa có file nghe');
  const st=r?.best!=null?r.best+'/'+r.of:r?.mode?'Đang làm':'Vào thi',a=`<span><b>${esc(t.replace(/^Reading: /,''))}</b><small>${info}</small></span>`;
  return`<li class="line">${pdf?`<a class="test" href="exam.html?id=${encodeURIComponent(t)}">${a}<span class="${r?.best!=null?'got':''}">${st}</span></a>`:`<div class="test">${a}</div>`}${RD||!pdf?'':`<button type="button" data-au="${esc(t)}">${s.length?'Đổi':'Thêm'} file nghe</button>`}<button type="button" data-del="${esc(t)}" aria-label="Xóa ${esc(t)}">Xóa</button></li>`}).join('')}
// Gắn file nghe vào một đề: theo số phần trong tên, không có số thì theo thứ tự tên
async function audio(t,fs){const taken=new Set(),rest=[];
 for(const f of[...fs].sort(byName)){const s=secNo(f.name);if(!s||taken.has(s))rest.push(f);else{taken.add(s);await put(t+'|'+s,f)}}
 for(const f of rest){let s=1;while(taken.has(String(s)))s++;taken.add(String(s));await put(t+'|'+s,f)}}
const oops=e=>{$('note').textContent=e?.name==='QuotaExceededError'?'Trình duyệt hết chỗ lưu. Hãy xóa bớt đề cũ rồi thử lại.':'Không lưu được file. Trình duyệt có thể đang ở chế độ ẩn danh.'};
// Tên đề đã có mà file khác thì không ghi đè, dùng tên file làm tên đề
async function free(t,f,alt){const o=await get(t+'|pdf');return!o||o.name===f.name?t:alt}
async function add(fs){
 fs=[...fs].sort(byName);if(!fs.length)return;$('note').textContent='Đang lưu…';navigator.storage?.persist?.();
 const isPdf=f=>/\.pdf$/i.test(f.name),pdf=fs.filter(isPdf),au=fs.filter(f=>/\.(mp3|m4a|wav|ogg)$/i.test(f.name)),bad=fs.filter(f=>!pdf.includes(f)&&!au.includes(f)).map(f=>f.name);let n=0,other=0;
 try{
  if(RD){const all=(await keys()).map(k=>setOf(k.split('|')[0]).match(/^Reading (\d+)$/)?.[1]).filter(Boolean),next=Math.max(0,...all)+1;
   for(const f of pdf){const p=pass(f.name),t=p?`Reading ${p.set||next}, Passage ${p.no}`:'';
    if(p){for(const k of await keys())if(k===t+'|pdf'||k.startsWith(t+': '))await drop(k)}
    await put((p?t+(p.t?': '+p.t:''):'Reading: '+clean(f.name))+'|pdf',f);n++}
   bad.push(...au.map(f=>f.name))}
  else{const ids={},G={};let only='';
   for(const f of pdf){if(pass(f.name)){other++;continue}const no=testNo(f.name),t=no?await free('Test '+no,f,clean(f.name)):clean(f.name);await put(t+'|pdf',f);n++;if(no)ids[no]=t;only=only?'*':t}
   for(const f of au){const no=testNo(f.name),t=ids[no]||(only&&only!=='*'?only:no?'Test '+no:'');if(t)(G[t]??=[]).push(f);else bad.push(f.name)}
   for(const t in G){await audio(t,G[t]);n+=G[t].length}}
 }catch(e){oops(e);return list()}
 $('note').textContent=[n?`Đã lưu ${n} file.`:'',other?'File Passage là đề đọc, hãy thêm ở trang Reading.':'',bad.length?`Chưa dùng được: ${bad.join(', ')}.${RD?' Đề đọc chỉ cần file PDF.':' Hãy chọn file nghe cùng lúc với PDF của đề đó, hoặc bấm “Thêm file nghe” ở đề.'}`:''].filter(Boolean).join(' ');list()}

list().catch(()=>{$('note').textContent='Trình duyệt này không cho lưu file. Hãy thử Chrome, và không dùng chế độ ẩn danh.'});
$('pick').onchange=async e=>{await add(e.target.files);e.target.value=''};
for(const k of['dragover','drop'])document.addEventListener(k,e=>{e.preventDefault();if(k==='drop')add(e.dataTransfer.files)});
$('tests').onclick=async e=>{const u=e.target.closest('[data-au]');
 if(u){const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='audio/*,.mp3,.m4a,.wav';i.onchange=async()=>{if(!i.files.length)return;try{await audio(u.dataset.au,i.files);$('note').textContent=`Đã gắn ${i.files.length} file nghe vào ${u.dataset.au}.`}catch(x){oops(x)}list()};i.click();return}
 const b=e.target.closest('[data-del]');if(!b)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Xóa hẳn?';return}
 const t=b.dataset.del;for(const k of await keys())if(setOf(k.split('|')[0])===t)await drop(k);const R=store();delete R['my:'+t];localStorage.setItem('ielts',JSON.stringify(R));list()};
