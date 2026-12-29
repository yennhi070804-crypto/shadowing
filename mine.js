// Danh sách đề của bạn: file chỉ nằm trong IndexedDB của trình duyệt này
import {keys,put,drop} from './lib.js';
const $=i=>document.getElementById(i),old=new URLSearchParams(location.search).get('id');
// ---------- Danh sách
const testNo=n=>n.match(/test[\s_-]*0*(\d+)/i)?.[1],secNo=n=>n.match(/(?:section|part)[\s_-]*0*([1-9])/i)?.[1];
// "01_Passage_2_-_The_future_never_dies_Q14-26.pdf" thành "Reading 1, Passage 2: The future never dies"
const nameOf=n=>{const p=n.match(/(?:^|[^\da-z])0*(\d+)[\s_-]+passage[\s_-]*([1-3])[\s_-]*(.*)\.pdf$/i);
 if(p){const t=p[3].replace(/[\s_-]*Q\d+[\d\s_-]*$/i,'').replace(/_+/g,' ').trim();return`Reading ${p[1]}, Passage ${p[2]}${t?': '+t:''}`.replace(/\|/g,' ')}
 const t=testNo(n);return t?'Test '+t:n.replace(/\.pdf$/i,'').replace(/[_|]+/g,' ').slice(0,80)};
// Ba passage cùng số được ghép thành một đề Reading
const setOf=k=>k.replace(/^(Reading \d+), Passage.*$/,'$1');
async function list(){
 const T={};for(const k of await keys()){const[t,p]=k.split('|');(T[setOf(t)]??=[]).push(/^Reading \d+, Passage/.test(t)?'P'+t.match(/Passage (\d)/)[1]:p)}
 const R=store();$('tests').innerHTML=Object.keys(T).sort((a,b)=>a.localeCompare(b,'vi',{numeric:true})).map(t=>{
  const ps=T[t].filter(p=>p[0]==='P').map(p=>p[1]).sort(),s=T[t].filter(p=>/^\d$/.test(p)).sort(),r=R['my:'+t],pdf=ps.length||T[t].includes('pdf');
  const info=ps.length?'Passage '+ps.join(', '):(pdf?'Có đề':'Chưa có file PDF')+', '+(s.length?'có file nghe phần '+s.join(', '):'chưa có file nghe');
  const st=r?.best!=null?r.best+'/'+r.of:r?.mode?'Đang làm':'Vào thi',a=`<span><b>${esc(t)}</b><small>${info}</small></span>`;
  return`<li class="line">${pdf?`<a class="test" href="exam.html?id=${encodeURIComponent(t)}">${a}<span class="${r?.best!=null?'got':''}">${st}</span></a>`:`<div class="test">${a}</div>`}${ps.length||!pdf?'':`<button type="button" data-au="${esc(t)}">${s.length?'Đổi':'Thêm'} file nghe</button>`}<button type="button" data-del="${esc(t)}" aria-label="Xóa ${esc(t)}">Xóa</button></li>`}).join('')}
// Gắn file nghe vào một đề đã có: theo số phần trong tên, không có số thì theo thứ tự tên
async function attach(t,fs){fs=[...fs].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));const taken=new Set();
 try{for(const[i,f]of fs.entries()){let s=secNo(f.name);if(!s||taken.has(s))for(s=1;taken.has(String(s));)s++;taken.add(String(s));$('note').textContent=`Đang lưu ${i+1}/${fs.length}…`;await put(t+'|'+s,f)}$('note').textContent=`Đã gắn ${fs.length} file nghe vào ${t}.`}catch{$('note').textContent='Không lưu được file nghe.'}list()}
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
 $('tests').onclick=async e=>{const u=e.target.closest('[data-au]');if(u){const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='audio/*,.mp3,.m4a,.wav';i.onchange=()=>i.files.length&&attach(u.dataset.au,i.files);i.click();return}const b=e.target.closest('[data-del]');if(!b)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Xóa hẳn?';return}
  const t=b.dataset.del;for(const k of await keys())if(setOf(k.split('|')[0])===t)await drop(k);const R=store();delete R['my:'+t];localStorage.setItem('ielts',JSON.stringify(R));list()}}

if(old)location.replace('exam.html?id='+encodeURIComponent(old.replace(/^(Reading \d+),.*/,'$1')));else library();
