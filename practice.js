{
const $=i=>document.getElementById(i),id=new URLSearchParams(location.search).get('id')||'';
const LETTER='ABCDEFGH',ROMAN='i ii iii iv v vi vii viii ix x'.split(' ');
const mmss=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
let X,LI,Q,R,sure=0; // bài, là bài nghe, danh sách câu phẳng, bài làm đã lưu
const au=new Audio();let stopAt=null;
const norm=s=>String(s??'').toLowerCase().replace(/[’‘]/g,"'").replace(/[£$]/g,'').replace(/\s+/g,' ').replace(/[.,;]+$/,'').trim();
const right=q=>{const v=R.ans[q.n];return q.g.type==='gap'?q.a.some(a=>norm(a)===norm(v)):v===q.a};
const show=q=>q.g.type==='gap'?q.a[0]:q.g.type==='mc'?LETTER[q.a]+'. '+q.o[q.a]:q.g.type==='match'?ROMAN[q.a]+'. '+q.g.o[q.a]:q.g.o[q.a];
const filled=()=>Q.filter(q=>{const v=R.ans[q.n];return v!=null&&v!==''}).length;
const save=()=>keep(id,R);

async function boot(){
 try{let d=(await load('listening')).find(x=>x.id===id);LI=!!d;X=d||(await load('reading')).find(x=>x.id===id)}
 catch{$('title').textContent='Không tải được bài';$('sub').textContent='Kiểm tra mạng rồi mở lại trang.';return}
 if(!X){$('title').textContent='Không có bài này';$('sub').innerHTML='<a href="./">Về danh sách bài</a>';return}
 let n=0;Q=X.groups.flatMap(g=>g.items.map(q=>({...q,g,n:n++})));
 document.title=X.t;$('title').textContent=X.t;$('title').lang='en';$(LI?'nl':'nr').setAttribute('aria-current','true');
 $('sub').textContent=(X.part?X.part+', ':'')+Q.length+' câu';
 R=store()[id]||{ans:{}};R.ans??={};R.mode?run():intro()}

function intro(){
 stop();document.body.className='';$('bar').hidden=$('cols').hidden=true;$('start').hidden=false;
 $('start').innerHTML=`<p>${esc(X.kind)}.${R.best!=null?` Lần tốt nhất của bạn: <b>${R.best}/${Q.length}</b>.`:''}</p>
 <ul><li><b>Luyện tập:</b> ${LI?'tạm dừng, nghe lại và đổi tốc độ thoải mái.':'không tính giờ, bấm vào từ để tra.'}</li><li><b>Như thi thật:</b> ${LI?'chỉ nghe một lần, không tạm dừng.':X.min+' phút, hết giờ tự nộp bài.'}</li></ul>
 <div class="row"><button class="fill" data-m="study">Luyện tập</button><button data-m="exam">Như thi thật</button></div>`;
 $('start').onclick=e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(!m)return;
  R={best:R.best,ans:{},mode:m};if(m==='exam'&&!LI)R.end=Date.now()+X.min*6e4;save();run();scrollTo(0,0)}}

function run(){
 const D=!!R.done,ex=R.mode==='exam'&&!D;sure=0;
 $('start').hidden=true;$('bar').hidden=$('cols').hidden=false;document.body.className=LI&&!D?'':D&&!LI?'two read':'two';document.body.dataset.pane=D?'q':'t';swap();
 $('text').hidden=LI&&!D;$('sub2').hidden=D;$('sub2').textContent='Nộp bài';$('err').textContent='';
 $('pp').hidden=$('tm').hidden=!LI;$('bk').hidden=$('seek').hidden=$('rt').hidden=!LI||ex;
 if(LI&&!au.getAttribute('src'))au.src=X.audio;if(ex)au.playbackRate=1;else au.playbackRate=+$('rt').value;
 text();questions();left();tick();audio()}

const word=s=>esc(s).replace(/[A-Za-z][A-Za-z’'-]*(?![^&;]*;)/g,'<w>$&</w>');
// Bài đọc hoặc lời thoại; k là dẫn chứng cần tô
function text(k){
 const body=s=>{const i=k?s.indexOf(k):-1;return i<0?word(s):word(s.slice(0,i))+'<mark>'+word(k)+'</mark>'+word(s.slice(i+k.length))};
 if(!LI)$('text').innerHTML=`<h2 class="h">${esc(X.t)}</h2>`+X.paras.map(p=>`<p>${p[0]?`<span class="L">${p[0]}</span>`:''}${body(p[1])}</p>`).join('');
 else if(R.done){let who='';$('text').innerHTML=`<h2 class="h" lang="vi">Lời thoại</h2><ol>`+X.lines.map((l,i)=>{const h=l[0]!==who?`<b>${esc(l[0])}</b><br>`:'';who=l[0];
  return`<li data-i="${i}"><button type="button" aria-label="Nghe câu ${i+1}">▶</button><span>${h}${body(l[1])}</span></li>`}).join('')+'</ol>'}}

function questions(){
 const D=!!R.done,ok=Q.filter(right).length;let h='';
 if(D)h+=`<div id="score"><p><b>${ok}/${Q.length}</b></p><p>${ok===Q.length?'Đúng hết.':'Xem lại các câu sai bên dưới, bấm “Xem trong bài” để thấy dẫn chứng.'}</p><div class="row">${LI?`<a class="btn fill" href="shadowing.html#lesson=${id}">Luyện shadowing bài này</a>`:''}<button type="button" id="again">Làm lại</button><a class="btn" href="tests.html?s=${LI?'listening':'reading'}">Chọn bài khác</a></div></div>`;
 let n=0;for(const g of X.groups){
  h+=`<section class="grp"><h2>${esc(g.title)}</h2><p>${esc(g.how)}</p>`;
  if(g.type==='match')h+=`<ol class="heads" lang="en">${g.o.map((o,i)=>`<li><b>${ROMAN[i]}</b><span>${esc(o)}</span></li>`).join('')}</ol>`;
  if(g.head)h+=`<h3 lang="en">${esc(g.head)}</h3>`;
  for(const it of g.items){const q=Q[n],v=R.ans[n],no=`<span class="no">${n+1}</span>`,dis=D?'disabled':'';
   if(g.type==='gap')h+=`<div class="q"><p class="t" lang="en">${no}${esc(q.q).replace('___',`<input type="text" name="${n}" value="${esc(v??'')}" aria-label="Câu ${n+1}" autocapitalize="off" autocorrect="off" spellcheck="false" ${dis}>`)}</p>`;
   else if(g.type==='match')h+=`<div class="q"><label class="row" lang="en"><span>${no}${esc(q.q)}</span><select name="${n}" ${dis}><option value="">Chọn</option>${g.o.map((o,i)=>`<option value="${i}" ${v===i?'selected':''}>${ROMAN[i]}</option>`).join('')}</select></label>`;
   else{const o=g.type==='tf'?g.o:q.o;h+=`<fieldset class="q ${g.type}" lang="en"><legend>${no}${esc(q.q)}</legend><div class="o">${o.map((t,i)=>`<label><input type="radio" name="${n}" value="${i}" ${v===i?'checked':''} ${dis}><span>${g.type==='mc'?`<b>${LETTER[i]}</b>&ensp;`:''}${esc(t)}</span></label>`).join('')}</div>`}
   if(D){const r=right(q),long=!r&&g.type==='gap'&&q.a.some(a=>(' '+norm(v)+' ').includes(' '+norm(a)+' '));
    h+=`<div class="res ${r?'good':''}" lang="vi"><p><b>${r?'Đúng':v==null||v===''?'Chưa trả lời':'Sai'}</b>${r?'':`. Đáp án: <strong lang="en">${esc(show(q))}</strong>`}</p>${long?'<p>Bạn nghe hoặc tìm đúng chỗ, nhưng viết thừa so với số từ cho phép.</p>':''}<p>${esc(q.e)}</p><button type="button" data-k="${n}">${LI?'Nghe lại chỗ này':'Xem trong bài'}</button></div>`}
   h+=g.type==='gap'||g.type==='match'?'</div>':'</fieldset>';n++}
  h+='</section>'}
 if(!D)h+='<div><button class="fill">Nộp bài</button></div>';
 $('qs').innerHTML=h}

const left=()=>{$('left').textContent=R.done?'':`Đã làm ${filled()}/${Q.length}`};
$('qs').addEventListener('input',e=>{const t=e.target;if(!t.name||R.done)return;R.ans[t.name]=t.type==='text'?t.value:t.value===''?null:+t.value;sure=0;$('err').textContent='';$('sub2').textContent='Nộp bài';left();save()});
function submit(force){
 if(R.done)return;const m=Q.length-filled();
 if(m&&!force&&!sure){sure=1;$('sub2').textContent='Vẫn nộp';$('err').textContent=`Còn ${m} câu chưa làm. Bấm “Vẫn nộp” nếu muốn nộp luôn.`;return}
 stop();R.done=Date.now();R.best=Math.max(R.best??0,Q.filter(right).length);save();run();$('qs').scrollTop=0;scrollTo(0,0);if(force)$('err').textContent='Hết giờ, bài đã được nộp.'}
$('qs').onsubmit=e=>{e.preventDefault();submit()};$('sub2').onclick=()=>submit();
$('qs').onclick=e=>{if(e.target.id==='again')return intro();const b=e.target.closest('[data-k]');if(!b)return;const q=Q[+b.dataset.k];text(q.k);
 if(LI){const i=X.lines.findIndex(l=>l[1].includes(q.k));playLine(i)}document.body.dataset.pane='t';swap();
 $('text').querySelector('mark')?.scrollIntoView({block:'center'})};
const swap=()=>{$('sw').textContent=document.body.dataset.pane==='t'?'Xem câu hỏi':LI?'Xem lời thoại':'Xem bài đọc'};
$('sw').onclick=()=>{document.body.dataset.pane=document.body.dataset.pane==='t'?'q':'t';swap();scrollTo(0,0)};

// Giờ làm bài đọc kiểu thi thật
function tick(){const on=R.mode==='exam'&&!R.done&&!LI;if(!on)return void($('clock').textContent='');const s=(R.end-Date.now())/1000;$('clock').textContent='Còn '+mmss(s);if(s<=0)submit(true)}
setInterval(()=>R?.mode&&!$('cols').hidden&&tick(),500);

// Âm thanh
const stop=()=>{au.pause();stopAt=null};
function audio(){if(!LI)return;const ex=R.mode==='exam'&&!R.done;$('pp').textContent=au.paused?(ex&&R.heard?'Đã nghe':'Nghe'):ex?'Đang phát':'Dừng';$('pp').disabled=ex&&(!au.paused||!!R.heard);
 if(au.duration)$('seek').max=au.duration;$('seek').value=au.currentTime;$('tm').textContent=mmss(au.currentTime)+' / '+mmss(au.duration||X.times[X.times.length-1][1]);
 if(R.done)$('text').querySelectorAll('li').forEach((l,i)=>l.classList.toggle('on',!au.paused&&au.currentTime>=X.times[i][0]-.1&&au.currentTime<X.times[i][1]+.1))}
const go=()=>au.play().catch(e=>{if(e.name!=='AbortError')$('err').textContent='Không phát được file nghe. Kiểm tra mạng rồi bấm lại.'});
function playLine(i){$('err').textContent='';stopAt=X.times[i][1]+.1;au.currentTime=X.times[i][0];go()}
$('pp').onclick=()=>{$('err').textContent='';stopAt=null;if(!au.paused)return au.pause();if(R.mode==='exam'&&!R.done)au.currentTime=0;go()};
$('bk').onclick=()=>{stopAt=null;au.currentTime=Math.max(0,au.currentTime-5)};
$('seek').oninput=e=>{stopAt=null;au.currentTime=+e.target.value};$('rt').onchange=e=>{au.playbackRate=+e.target.value};
for(const k of['play','pause','timeupdate','loadedmetadata','seeked'])au.addEventListener(k,()=>LI&&R&&audio());
au.addEventListener('ended',()=>{if(R.mode==='exam'&&!R.done){R.heard=1;save()}audio()});
setInterval(()=>{if(stopAt!=null&&!au.paused&&au.currentTime>=stopAt)stop()},40);

// Bấm vào từ để nghe và tra
$('text').onclick=e=>{const l=e.target.closest('li[data-i] button');if(l)return playLine(+l.parentNode.dataset.i);
 const w=e.target.closest('w');if(!w||R.mode==='exam'&&!R.done||!getSelection().isCollapsed)return;const t=w.textContent.replace(/[’']s$/,'');
 $('word').hidden=false;$('word').querySelector('b').textContent=t;$('word').querySelector('a').href='https://dictionary.cambridge.org/dictionary/english-vietnamese/'+encodeURIComponent(t.toLowerCase())};
$('ws').onclick=()=>{stop();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance($('word').querySelector('b').textContent);u.lang='en-GB';speechSynthesis.speak(u)};
$('wx').onclick=()=>{$('word').hidden=true};
boot()}
