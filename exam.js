import {get,keys,flat,ways,SHORT} from './lib.js?v=2612310724';
import {open,parts,crop} from './parse.js?v=2612310724';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const id=new URLSearchParams(location.search).get('id')||'',rid='my:'+id,READ=/^Reading( \d+$|: )/.test(id),LIST='tests.html?s='+(READ?'reading':'listening');$('exit').href=LIST;
const mmss=t=>{t=Math.max(0,Math.floor(t||0));const h=Math.floor(t/3600);return(h?h+':'+String(Math.floor(t/60)%60).padStart(2,'0'):Math.floor(t/60))+':'+String(t%60).padStart(2,'0')};
const read=()=>{try{return JSON.parse(localStorage.getItem('ielts')||'{}')||{}}catch{return{}}};
const save=()=>{const A=read();A[rid]=R;try{localStorage.setItem('ielts',JSON.stringify(A))}catch{}};
let P=[],KEY={},R={ans:{}},Q=[],at=0,now=0,urls={},dur={},where={};
const val=n=>{const v=R.ans[n];return Array.isArray(v)?v.join(','):String(v??'').trim()};
const multi=n=>Q.find(q=>q.n===n)?.g;

// ---------- Chấm bài
function right(n){
 if(R.fix?.[n]!=null)return!!R.fix[n];const k=KEY[n],g=multi(n);if(!k)return false;
 if(g?.kind==='multi'){const mine=[...(R.ans['m'+g.a]||[])].sort(),want=k.t.split(/[,\s]+/).map(flat).filter(Boolean),hit=mine.filter(x=>want.includes(flat(x)));return n-g.a<hit.length}
 const v=flat(val(n));if(!v)return false;
 if(k.set){const w=k.t.split(/[,\s]+/).map(flat).filter(Boolean);for(let i=k.set[0];i<n;i++)if(flat(val(i))===v)return false;return w.includes(v)}
 const w=ways(k.t);if(w.includes(v)||w.includes(SHORT[v]))return true;
 // Có file ghi đề là TRUE, FALSE nhưng đáp án lại là YES, NO
 return g?.kind==='tf'&&w.includes({true:'yes',false:'no',yes:'true',no:'false'}[v])}
const did=n=>{const g=multi(n);return g?.kind==='multi'?(R.ans['m'+g.a]||[]).length>n-g.a:!!val(n)};
const band=s=>diary.band(s,READ);
const score=()=>Q.filter(q=>right(q.n)).length;

// ---------- Mở đề
async function boot(){
 $('name').textContent=document.title=id.replace(/^Reading: /,'');const all=await keys(),list=READ&&!id.includes(':')?all.filter(k=>k.startsWith(id+', Passage')&&k.endsWith('|pdf')).sort():all.filter(k=>k===id+'|pdf');
 if(!list.length)throw'Không còn file của đề này trong trình duyệt.';
 for(const k of list){const d=await open(await(await get(k)).data.arrayBuffer()),ps=await parts(d,READ);Object.assign(KEY,d.key);
  for(const p of ps){p.d=d;if(READ)p.no=+(k.match(/Passage (\d)\b.*\|pdf$/)?.[1]||P.length+1);P.push(p)}}
 if(!P.length)throw'Trang không nhận ra câu hỏi trong file PDF này. File cần có các dòng dạng “Questions 1-7” và chữ chọn được, không phải ảnh chụp.';
 P.forEach((p,pi)=>p.groups.forEach(g=>{for(let n=g.a;n<=g.b;n++)Q.push({n,g,p:pi})}));
 if(!READ)for(const k of all){const[t,s]=k.split('|');if(t===id&&s!=='pdf')urls[s]=URL.createObjectURL((await get(k)).data)}
 await Promise.all(Object.keys(urls).map(s=>new Promise(r=>{const a=new Audio(urls[s]);a.onloadedmetadata=()=>{dur[s]=a.duration;r()};a.onerror=r;setTimeout(r,5000)})));
 R=read()[rid]||{ans:{}};R.ans??={};
 R.done||R.mode==='study'||R.mode==='exam'&&READ?start():intro()}
const parted=()=>P.filter(p=>urls[p.no]);
const mins=()=>READ?20*P.length:Math.ceil((parted().reduce((s,p)=>s+(dur[p.no]||0),0)+120)/60);
function intro(){
 $('exam').hidden=$('give').hidden=$('clock').hidden=$('orig').hidden=true;$('intro').hidden=false;const miss=READ?[]:P.filter(p=>!urls[p.no]).map(p=>p.no),au=parted().length;
 $('intro').innerHTML=`<h1>${esc(id)}</h1><p>${P.length} phần, ${Q.length} câu.${R.best!=null?` Lần tốt nhất: <b>${R.best}/${R.of}</b>.`:''}</p>${miss.length?`<p>Chưa có file nghe phần ${miss.join(', ')}. <a href="${LIST}">Thêm file nghe</a></p>`:''}
 <ul><li><b>Thi thật:</b> ${READ?`${mins()} phút, hết giờ tự nộp bài.`:au?`khoảng ${mins()} phút. Các phần nghe tự phát nối nhau, chỉ một lần, không dừng được. Cuối giờ có 2 phút xem lại.`:'cần có file nghe.'}</li><li><b>Luyện tập:</b> không tính giờ${READ?'':', dừng và nghe lại tùy ý'}.</li><li>Bôi đen chữ trong bài để tô sáng. Bấm số câu ở dưới để nhảy tới câu đó.</li></ul>
 <div class="row"><button class="go" data-m="exam" ${READ||au?'':'disabled'}>Vào thi</button><button data-m="study">Luyện tập</button></div>`}
$('intro').onclick=e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(!m)return;R={best:R.best,of:R.of,ans:{},flag:{},mode:m};if(m==='exam')R.end=Date.now()+(READ?mins()*6e4:(parted().reduce((s,p)=>s+(dur[p.no]||0),0)+120)*1000);save();start();if(m==='exam'&&!READ)chain(0)};
function start(){
 $('intro').hidden=true;$('exam').hidden=false;$('give').hidden=!!R.done;$('orig').hidden=false;$('clock').hidden=R.mode!=='exam'||!!R.done;$('volL').hidden=READ;show(0);tick()}

// ---------- Vẽ một phần
const field=(n,x='')=>{const d=R.done?'disabled':'',c=R.done?right(n)?'good':'bad':'';return`<input type="text" name="${n}" class="${c}" value="${esc(R.ans[n]??'')}" placeholder="${n}" aria-label="Câu ${n}" autocapitalize="off" autocorrect="off" spellcheck="false" ${d} ${x}>`};
const pick=(n,o,x='')=>`<select class="a ${R.done?right(n)?'good':'bad':''}" name="${n}" aria-label="Câu ${n}" ${R.done?'disabled':''} ${x}><option value="">${n}</option>${o.map(([l])=>`<option ${R.ans[n]===l?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
const res=n=>{if(!R.done)return'';const k=KEY[n],ok=right(n);return`<div class="res ${ok?'y':'n'}" lang="vi"><b>${ok?'Đúng':did(n)?'Sai':'Chưa trả lời'}</b><span>Đáp án câu ${n}: <strong lang="en">${k?esc(k.t):'không có trong file'}</strong></span>${where[n]?`<button type="button" data-j="${n}">Xem lời thoại</button>`:''}${val(n)?`<button type="button" data-f="${n}">${ok?'Tính là sai':'Tính là đúng'}</button>`:''}</div>`};
const no=n=>`<span class="no">${n}</span>`;
function groupHtml(g,gi){
 const D=R.done?'disabled':'',txt=t=>esc(t).replace(/\{\{(\d+)\}\}/g,(m,n)=>`<span class="w" id="q${n}">${field(n)}</span>`);let after=[];
 let h=`<section class="grp"><h2>Questions ${g.a}${g.b>g.a?'–'+g.b:''}</h2>${g.ins.map(s=>`<p class="ins">${esc(s)}</p>`).join('')}`;
 if(g.note?.some(x=>x[1]))h+=`<table class="note">${g.note.map(x=>`<tr><td>${x[0]}</td><td>${esc(x[1])}</td></tr>`).join('')}</table>`;
 h+='<div class="bodyq">';
 const box=()=>g.opts.some(o=>o[1])?`<div class="box">${g.opts.filter(o=>o[1]).map(o=>`<div><b>${o[0]}</b><span>${esc(o[1])}</span></div>`).join('')}</div>`:'';
 if(g.kind==='match')h+=box();
 h+=(g.fig||[]).map((f,i)=>`<div class="fig" data-fig="${gi}:${i}"><div></div></div>`).join('');
 h+=g.lead.map(s=>`<p class="ld">${esc(s)}</p>`).join('');
 if(g.text){h+=g.text.map(t=>`<p class="tx">${txt(t)}</p>`).join('')}
 for(const it of g.items){const n=it.n,q=esc(it.q);
  if(g.kind==='tf'||g.kind==='choice'){const o=g.kind==='tf'?g.opts.map(x=>[x,'']):it.o;h+=`<fieldset class="q" id="q${n}"><legend>${no(n)}${q}</legend><div class="o">${o.map(([l,t])=>`<label><input type="radio" name="${n}" value="${esc(l)}" ${R.ans[n]===l?'checked':''} ${D}>${t?`<b>${l}</b><span>${esc(t)}</span>`:`<span>${l}</span>`}</label>`).join('')}</div>${res(n)}</fieldset>`}
  else if(g.kind==='match'){const dot=/[….·]{3,}/;h+=`<div class="q" id="q${n}"><div class="sel"><span class="t">${no(n)}${dot.test(it.q)?esc(it.q).replace(dot,'______'):q}</span>${pick(n,g.opts)}</div>${res(n)}</div>`}
  else h+=`<div class="q" id="q${n}"><p class="t">${no(n)}${q}</p>${field(n)}${res(n)}</div>`}
 if(g.kind==='multi'){const c=R.ans['m'+g.a]||[];h+=`<div class="q" id="q${g.a}"><p class="t">${no(g.a+'–'+g.b)}</p><div class="o">${g.opts.map(([l,t])=>`<label><input type="checkbox" name="m${g.a}" value="${l}" ${c.includes(l)?'checked':''} ${D}><b>${l}</b><span>${esc(t)}</span></label>`).join('')}</div></div>`;for(let n=g.a;n<=g.b;n++)after.push(n)}
 for(const n of g.rest)h+=`<div class="q" id="q${n}"><div class="sel"><span class="t">${no(n)}</span>${g.kind==='match'?pick(n,g.opts):field(n)}</div>${res(n)}</div>`;
 for(const f of g.fig||[])for(const b of f.b)after.push(b.n);for(const t of g.text||[])for(const m of t.matchAll(/\{\{(\d+)\}\}/g))after.push(+m[1]);
 if(R.done&&after.length)h+=`<div class="keys">${after.sort((a,b)=>a-b).map(res).join('')}</div>`;
 return h+'</div></section>'}
let turn=0;
async function show(i,n){
 at=i;const p=P[i],my=++turn;$('pn').textContent='Part '+p.no;const a=p.groups[0].a,b=p.groups[p.groups.length-1].b;
 $('pi').textContent=(READ?'Read the text and answer questions ':'Listen and answer questions ')+a+'–'+b+'.';
 $('right').innerHTML=p.groups.map(groupHtml).join('');$('right').scrollTop=$('pane').scrollTop=0;
 const solo=!READ&&!R.done;$('pane').className=solo?'solo':'';$('pane').dataset.v=R.done||n?'r':'l';flip();side();
 now=n||a;nav();audio0();focusQ(now,!!n);
 // Bảng và sơ đồ lấy từ file, ô điền đặt đúng chỗ trống
 for(const e of $('right').querySelectorAll('[data-fig]')){const[gi,fi]=e.dataset.fig.split(':'),g=p.groups[gi],f=g.fig[fi],c=await crop(p.d,f);if(my!==turn)return;const W=f.x1-f.x0,H=f.y1-f.y0,w=e.firstChild;
  c.setAttribute('role','img');c.setAttribute('aria-label',`Hình của câu ${g.a} đến ${g.b}`);w.style.maxWidth=Math.round(W*1.75)+'px';w.append(c);
  for(const b of f.b){const s=document.createElement('span');s.id='q'+b.n;s.className='w';const css=`left:${100*(b.x-f.x0)/W}%;top:${100*(b.y-f.y0+3.2)/H}%;width:${100*b.w/W}%;font-size:${100*10/W}cqw;line-height:1.18`;s.innerHTML=g.kind==='match'?pick(b.n,g.opts,`style="${css}"`):field(b.n,`style="${css}"`);w.append(s)}
  mark()}
 if(n)focusQ(n,true)}
// Cột trái: bài đọc; với bài nghe đã nộp thì là lời thoại trong file
async function side(){
 const p=P[at],L=$('left');if(READ){if(L.dataset.p===String(at)&&!L.dataset.pdf)return;delete L.dataset.pdf;L.dataset.p=at;L.scrollTop=0;
  L.innerHTML=p.text.map((x,i)=>i===0?`<h2>${esc(x.t)}</h2>`:x.h?`<h3>${esc(x.t)}</h3>`:`<p>${x.l?`<span class="L">${x.l}</span>`:''}${esc(x.t)}</p>`).join('');return}
 if(R.done&&!L.dataset.p){L.dataset.p='t';await pdf(p.d,p.d.end+1,p.d.pg.length)}}
async function pdf(d,a,b){const L=$('left');L.innerHTML='';for(let i=a;i<b;i++){const e=document.createElement('div');e.className='pg';e.id='p'+i;e.style.aspectRatio=d.H[i].width+'/'+d.H[i].height;L.append(e)}
 for(let i=a;i<b;i++){const e=$('p'+i);if(!e)return;const H=d.H[i],c=await crop(d,{p:i,x0:0,y0:0,x1:H.width,y1:H.height});e.prepend(c);delete d.big[i]}}
$('orig').onclick=()=>{const L=$('left'),on=L.dataset.pdf;if(on){delete L.dataset.pdf;delete L.dataset.p;$('orig').textContent='Xem file PDF';$('pane').className=!READ&&!R.done?'solo':'';side()}
 else{L.dataset.pdf=1;$('orig').textContent='Đóng file PDF';$('pane').className='';$('pane').dataset.v='l';pdf(P[at].d,0,P[at].d.end)}flip()};
function findLines(){if(READ)return;const d=P[0].d;for(let i=d.end+1;i<d.pg.length;i++)for(const l of d.pg[i])for(const m of l.s.matchAll(/\(\s*Q\s*(\d{1,2})\s*\)/gi))where[+m[1]]??={i,l}}
function jump(n){const w=where[n],d=P[0].d,H=d.H[w.i];if($('left').dataset.pdf)$('orig').click();$('pane').dataset.v='l';flip();setTimeout(()=>{const e=$('p'+w.i);if(!e)return;document.querySelector('.here')?.remove();const m=document.createElement('i');m.className='here';m.style.cssText=`left:${100*(w.l.x-4)/H.width}%;width:${100*(w.l.e-w.l.x+8)/H.width}%;top:${100*(1-(w.l.y+12)/H.height)}%;height:${1700/H.height}%`;e.append(m);m.scrollIntoView({block:'center'})},30)}

// ---------- Thanh số câu
function nav(){
 $('nums').innerHTML=P.map((p,i)=>{const q=Q.filter(q=>q.p===i),d=q.filter(q=>did(q.n)).length;
  return`<div class="pt"><button type="button" class="pb" data-p="${i}">Part ${p.no}${i===at?'':`<span style="font-weight:400">&ensp;${R.done?q.filter(q=>right(q.n)).length:d}/${q.length}</span>`}</button>${i===at?q.map(({n})=>`<button type="button" class="n ${n===now?'now':''} ${R.done?right(n)?'y':'x':did(n)?'d':''} ${R.flag?.[n]?'fl':''}" data-n="${n}" aria-label="Câu ${n}${did(n)?', đã làm':''}">${n}</button>`).join(''):''}</div>`}).join('');
 mark()}
function mark(){document.querySelectorAll('#right .at').forEach(e=>e.classList.remove('at'));cell(now)?.classList.add('at');Q.forEach(q=>$('q'+q.n)?.classList.toggle('fl',!!R.flag?.[q.n]));$('mark').setAttribute('aria-pressed',!!R.flag?.[now]);$('mark').hidden=!!R.done}
const cell=n=>$('q'+n)||(multi(n)?.kind==='multi'?$('q'+multi(n).a):null);
function focusQ(n,go){now=n;$('nums').querySelectorAll('.n').forEach(b=>b.classList.toggle('now',+b.dataset.n===n));mark();const e=cell(n);if(go&&e){e.scrollIntoView({block:'center'});e.querySelector('input,select')?.focus({preventScroll:true})}$('nums').querySelector('.now')?.scrollIntoView({block:'nearest',inline:'nearest'})}
const to=n=>{const q=Q.find(q=>q.n===n);if(!q)return;$('pane').dataset.v='r';flip();q.p===at?focusQ(n,true):show(q.p,n)};
$('nums').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.n?to(+b.dataset.n):show(+b.dataset.p)};
$('prev').onclick=()=>to(Q[Q.findIndex(q=>q.n===now)-1]?.n);$('next').onclick=()=>to(Q[Q.findIndex(q=>q.n===now)+1]?.n);
$('mark').onclick=()=>{(R.flag??={})[now]=R.flag[now]?0:1;save();nav()};
$('right').addEventListener('focusin',e=>{const n=parseInt(String(e.target.name||'').replace('m',''));if(n&&n!==now&&!(multi(now)?.kind==='multi'&&multi(now).a===n))focusQ(n)});
$('right').addEventListener('input',e=>{const t=e.target;if(!t.name||R.done)return;
 if(t.type==='checkbox'){const g=P[at].groups.find(g=>'m'+g.a===t.name),c=[...$('right').querySelectorAll(`[name="${t.name}"]:checked`)];if(c.length>g.b-g.a+1){t.checked=false;$('warn').textContent=`Câu này chỉ chọn ${g.b-g.a+1} đáp án.`;return}$('warn').textContent='';R.ans[t.name]=c.map(x=>x.value)}
 else R.ans[t.name]=t.value;save();nav()});
$('right').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.type==='text'){e.preventDefault();$('next').click()}});$('right').onsubmit=e=>e.preventDefault();
$('right').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.j)jump(+b.dataset.j);else if(b.dataset.f){const n=+b.dataset.f,y=$('right').scrollTop;(R.fix??={})[n]=right(n)?0:1;R.best=Math.max(R.best??0,score());save();note();show(at).then(()=>{$('right').scrollTop=y});}};

// ---------- Nộp bài
// Ghi vào nhật ký tiến độ: điểm và số câu đúng theo từng dạng
function note(){if(!R.done||!Object.keys(KEY).length)return;const q={};for(const x of Q){const a=q[x.g.kind]??=[0,0];a[1]++;if(right(x.n))a[0]++}diary.test(READ?'r':'l',id,R.done,score(),Q.length,R.mode,q)}
diary.on(()=>R.mode&&!R.done?(READ?'r':'l'):'',()=>!au.paused);
function ask(h,p,bs){$('dh').textContent=h;$('dp').innerHTML=p;$('db').innerHTML='';for(const[t,f,c]of bs){const b=document.createElement('button');b.textContent=t;b.className=c||'';b.onclick=()=>{$('dlg').close();f?.()};$('db').append(b)}if(!$('dlg').open)$('dlg').showModal()}
$('give').onclick=()=>{const m=Q.filter(q=>!did(q.n)).length;ask('Nộp bài?',m?`Còn ${m} câu chưa làm. Nộp rồi thì không sửa được nữa.`:'Bạn đã trả lời hết. Nộp rồi thì không sửa được nữa.',[['Nộp bài',()=>submit(),'go'],['Làm tiếp']])};
function submit(late){au.pause();R.done=Date.now();const s=score();R.best=Math.max(R.best??0,s);R.of=Q.length;save();note();findLines();delete $('left').dataset.p;delete $('left').dataset.pdf;$('orig').textContent='Xem file PDF';start();result(late)}
function result(late){const s=score(),b=Q.length===40&&band(s);if(!Object.keys(KEY).length)return ask('Đã nộp bài','Không tìm thấy bảng đáp án trong file PDF nên trang không chấm được. Bạn có thể tự bấm “Tính là đúng” ở từng câu.',[['Xem bài làm',null,'go']]);
 ask(late?'Hết giờ':'Kết quả',`<b style="font-size:40px;line-height:1.2">${s}/${Q.length}</b><br>${b?`Tương đương khoảng band ${String(b).replace('.',',')}. Đây là quy đổi tham khảo.`:''}`,[['Xem lại từng câu',null,'go'],['Làm lại',()=>{R={best:R.best,of:R.of,ans:{}};save();intro()}]])}
$('name').onclick=()=>R.done&&result();

// ---------- Đồng hồ
let hide=false;
function tick(){if(R.mode!=='exam'||R.done||$('exam').hidden)return;const s=(R.end-Date.now())/1000;$('clock').textContent=hide?'Hiện giờ':s>60?`Còn ${Math.ceil(s/60)} phút`:`Còn ${mmss(s)}`;$('clock').classList.toggle('low',s<300);if(s<=0){$('dlg').open&&$('dlg').close();submit(true)}}
setInterval(tick,500);$('clock').onclick=()=>{hide=!hide;tick()};

// ---------- Âm thanh
const au=new Audio();let link=null;
function chain(i){const p=parted()[i];if(!p){link=null;$('live').textContent='Đã hết bài nghe. Xem lại câu trả lời.';R.end=Math.min(R.end,Date.now()+12e4);save();return}
 link=i;au.src=urls[p.no];au.playbackRate=1;au.play().catch(()=>{$('warn').innerHTML='Trình duyệt chặn tự phát. <button type="button" id="again">Phát bài nghe</button>';$('again').onclick=()=>{$('warn').textContent='';au.play()}});$('live').textContent='Đang phát phần '+p.no;const k=P.indexOf(p);if(k!==at)show(k)}
function audio0(){const ex=R.mode==='exam'&&!R.done,p=P[at];$('live').hidden=READ||!ex;$('aud').hidden=READ||ex||!urls[p.no];if(!READ&&!ex&&urls[p.no]&&au.dataset.p!==String(p.no)){au.dataset.p=p.no;au.src=urls[p.no]}if(!READ&&!urls[p.no]&&!ex){au.pause();$('warn').innerHTML=`Chưa có file nghe phần ${p.no}. <a href="${LIST}">Thêm file nghe</a>`}else if(!READ&&/Chưa có file/.test($('warn').textContent))$('warn').textContent=''}
const bar=()=>{$('pp').textContent=au.paused?'Nghe':'Dừng';if(au.duration)$('seek').max=au.duration;$('seek').value=au.currentTime;$('tm').textContent=mmss(au.currentTime)+' / '+mmss(au.duration||0)};
for(const k of['play','pause','timeupdate','loadedmetadata','seeked'])au.addEventListener(k,bar);
au.addEventListener('ended',()=>{if(link!=null&&!R.done)chain(link+1)});au.addEventListener('error',()=>{if(au.src)$('warn').textContent='Không phát được file nghe này.';if(link!=null&&!R.done)chain(link+1)});
$('pp').onclick=()=>au.paused?au.play().catch(()=>{}):au.pause();$('bk').onclick=()=>{au.currentTime=Math.max(0,au.currentTime-5)};$('seek').oninput=e=>{au.currentTime=+e.target.value};$('rt').onchange=e=>{au.defaultPlaybackRate=au.playbackRate=+e.target.value};$('vol').oninput=e=>{au.volume=+e.target.value};
addEventListener('beforeunload',e=>{if(R.mode==='exam'&&!R.done&&!READ&&link!=null)e.preventDefault()});

// ---------- Cỡ chữ, chia đôi màn hình, tô sáng
let z=0;$('size').onclick=()=>{z=(z+1)%3;document.documentElement.style.setProperty('--fs',[16,19,22][z]+'px')};
const flip=()=>{$('flip').textContent=$('pane').dataset.v==='l'?'Xem câu hỏi':READ||$('left').dataset.pdf?'Xem bài đọc':'Xem lời thoại'};
$('flip').onclick=()=>{$('pane').dataset.v=$('pane').dataset.v==='l'?'r':'l';flip()};
const wide=x=>$('pane').style.setProperty('--w',Math.min(75,Math.max(25,x))+'%');let w=50;
$('bar').onpointerdown=e=>{$('bar').setPointerCapture(e.pointerId);$('bar').onpointermove=m=>{const r=$('pane').getBoundingClientRect();wide(w=100*(m.clientX-r.left)/r.width)}};$('bar').onpointerup=()=>{$('bar').onpointermove=null};
$('bar').onkeydown=e=>{const d={ArrowLeft:-4,ArrowRight:4}[e.key];if(d){w=Math.min(75,Math.max(25,w+d));wide(w)}};
let sel=null;
document.addEventListener('selectionchange',()=>{const s=getSelection();sel=null;$('hl').hidden=true;if(s.isCollapsed||!s.rangeCount)return;const r=s.getRangeAt(0),c=r.commonAncestorContainer;if(!$('pane').contains(c)||$('left').dataset.pdf&&$('left').contains(c))return;sel=r.cloneRange();const b=r.getBoundingClientRect();if(!b.width)return;$('hl').hidden=false;$('hl').style.left=Math.min(innerWidth-110,Math.max(8,b.left+b.width/2-45))+'px';$('hl').style.top=(b.top>110?b.top-48:b.bottom+8)+'px'});
$('hl').onpointerdown=e=>e.preventDefault();
$('hl').onclick=()=>{if(!sel)return;const r=sel,root=r.commonAncestorContainer.nodeType===3?r.commonAncestorContainer.parentNode:r.commonAncestorContainer,W=document.createTreeWalker(root,4),T=[];while(W.nextNode())if(r.intersectsNode(W.currentNode)&&W.currentNode.data.trim()&&!W.currentNode.parentNode.closest('select,button'))T.push(W.currentNode);
 const so=r.startOffset,eo=r.endOffset,sc=r.startContainer,ec=r.endContainer;for(let t of T){const a=t===sc?so:0,b=t===ec?eo:t.length;if(b<=a)continue;if(b<t.length)t.splitText(b);if(a)t=t.splitText(a);const m=document.createElement('mark');t.replaceWith(m);m.append(t)}getSelection().removeAllRanges()};
$('pane').addEventListener('click',e=>{const m=e.target.closest('mark');if(m&&getSelection().isCollapsed)m.replaceWith(...m.childNodes)});

boot().then(()=>{if(R.done){findLines();start()}}).catch(e=>{$('intro').innerHTML=`<h1>Chưa mở được đề</h1><p>${typeof e==='string'?esc(e):'Không đọc được file PDF này.'}</p><p><a class="b" href="${LIST}">Về danh sách đề</a></p>`;if(typeof e!=='string')console.error(e)});
