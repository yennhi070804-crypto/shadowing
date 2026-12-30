// Trang Tiến độ: đọc nhật ký của track.js, so các lần gần đây với các lần trước đó
{const $=i=>document.getElementById(i),D=864e5,vn=(x,n=1)=>(Math.round(x*10**n)/10**n).toLocaleString('vi',{maximumFractionDigits:n}),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const dm=t=>{const d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)},full=t=>dm(t)+'/'+new Date(t).getFullYear();
const KIND={tf:'True, False, Not Given',choice:'Trắc nghiệm',multi:'Chọn nhiều đáp án',match:'Nối thông tin',short:'Trả lời ngắn',gap:'Điền từ'};
const TASK={line:'Biểu đồ đường',bar:'Biểu đồ cột',pie:'Biểu đồ tròn',table:'Bảng số liệu',mixed:'Biểu đồ kết hợp',map:'Bản đồ',process:'Quy trình',letter:'Viết thư',opinion:'Opinion',discuss:'Discussion',adv:'Advantages, Disadvantages',problem:'Problem, Solution',posneg:'Positive, Negative',two:'Two-part question'};
// need: số lần cần có; thr: chênh bao nhiêu mới coi là thay đổi; low: càng thấp càng tốt
const M=[{k:'l',s:'l',t:'Listening',u:'câu đúng trên 40',thr:()=>2,max:40,one:'đề'},{k:'r',s:'r',t:'Reading',u:'câu đúng trên 40',thr:()=>2,max:40,one:'đề'},
 {k:'we',s:'w',t:'Writing, lỗi máy tìm thấy',u:'lỗi trên 100 từ',thr:b=>Math.max(.5,b*.2),low:1,one:'bài'},{k:'wb',s:'w',t:'Writing, giáo viên chấm',u:'band',thr:()=>.25,max:9,one:'bài'},
 {k:'d',s:'d',t:'Dictation',u:'% từ đúng ở lần gõ đầu',thr:()=>5,max:100,one:'ngày'},{k:'s',s:'s',t:'Shadowing',u:'% từ đúng ở lần nói đầu',thr:()=>5,max:100,one:'ngày'},{k:'sb',s:'s',t:'Speaking',u:'band',thr:()=>.25,max:9,one:'bài'}];
const NEED=4,HREF={l:'tests.html?s=listening',r:'tests.html?s=reading',w:'writing.html#phong',d:'dictation.html',s:'shadowing.html'},NAME={l:'Listening',r:'Reading',w:'Writing',d:'Dictation',s:'Shadowing'};
// Điểm của từng kỹ năng. Đề làm lại không tính vì đã biết đáp án
function points(P){const o={},seen=new Set();for(const m of M)o[m.k]=[];
 for(const e of[...P.log].sort((a,b)=>a.t-b.t)){
  if(e.k==='x'){o[e.sec]?.push({t:e.t,y:e.v,n:'Điểm tự nhập',v:vn(e.v)+(/b$/.test(e.sec)?' band':'/40'),e});continue}
  if(e.k==='l'||e.k==='r'){const id=e.k+e.id,re=seen.has(id);seen.add(id);const y=Math.round(e.n/e.of*400)/10;o[e.k].push({t:e.t,y,n:e.id.replace(/^Reading: /,''),v:`${e.n}/${e.of} câu`+(e.of===40?'':`, tương đương ${vn(y)}/40`),o:e.m==='study',skip:re?'Làm lại, không tính':e.of<10?'Quá ít câu, không tính':'',e})}
  else if(e.k==='w'){const y=e.b0/e.n*100;o.we.push({t:e.t,y,n:(TASK[e.q]||'Đề Task '+e.task+' của bạn'),v:`${e.b0} lỗi trong ${e.n} từ`+(e.b<e.b0?`, sửa còn ${e.b}`:''),e})}
  else if(e.k==='d'||e.k==='s')o[e.k].push({t:e.t,y:e.p/e.c,n:e.c+' câu mới',v:vn(e.p/e.c,0)+'%',skip:e.c<5?'Dưới 5 câu, không tính':'',e})}
 return o}
function judge(m,all){let a=all.filter(p=>!p.skip),only='';
 // Thi thật và luyện tập khác nhau, nên đủ bài thi thật thì chỉ so bài thi thật
 const ex=a.filter(p=>!p.o);if(ex.length<a.length&&ex.length>=NEED){a=ex;only=' thi thật'}
 if(a.length<NEED)return{c:'few',a,need:NEED-a.length};
 const h=Math.min(3,a.length>>1),now=avg(a.slice(-h).map(p=>p.y)),was=avg(a.slice(-2*h,-h).map(p=>p.y)),d=(now-was)*(m.low?-1:1),th=m.thr(was);
 return{c:d>=th?'up':d<=-th?'down':'flat',a,h,now,was,only}}
const WORD={up:'▲ Tiến bộ',flat:'● Chưa thay đổi rõ',down:'▼ Đang giảm'};
function studied(P){const S={},add=(d,s,x)=>{(S[d]??={})[s]=(S[d][s]||0)+x};for(const d in P.time)for(const s in P.time[d])add(d,s,P.time[d][s]);
 for(const e of P.log)if(e.k!=='x')add(diary.day(e.t),e.k,0);
 // Trang Shadowing đã đếm số lượt theo ngày từ trước
 const L=read('shadowing').log||{};for(const k in L){const[y,m,d]=k.split('-').map(Number);if(d)add(diary.day(new Date(y,m-1,d)),'s',0)}return S}
const mins=(S,d)=>Object.values(S[d]||{}).reduce((a,b)=>a+b,0)/60,dur=m=>m<60?Math.round(m)+' phút':Math.floor(m/60)+' giờ'+(Math.round(m%60)?' '+Math.round(m%60)+' phút':'');
let P;
function draw(){P=diary.load();const pts=points(P),S=studied(P),J=M.map(m=>({m,all:pts[m.k],j:judge(m,pts[m.k])})),used=J.filter(x=>x.all.length),by=c=>used.filter(x=>x.j.c===c).map(x=>x.m.t),today=new Date();today.setHours(12);
 const dk=i=>diary.day(+today-i*D),up=by('up'),dn=by('down'),fl=by('flat'),any=used.length||Object.keys(S).length;
 // Kết luận
 const head=up.length&&!dn.length?'Có, bạn đang tiến bộ.':up.length?'Có tiến bộ, nhưng chưa đều.':dn.length?'Chưa cải thiện. Kết quả gần đây thấp hơn trước.':fl.length?'Kết quả đang giữ nguyên, chưa thấy thay đổi rõ.':any?'Chưa đủ kết quả để kết luận.':'Chưa có kết quả nào.';
 const sub=[up.length&&'Tiến bộ: '+up.join('; ')+'.',fl.length&&'Giữ nguyên: '+fl.join('; ')+'.',dn.length&&'Giảm: '+dn.join('; ')+'.'].filter(Boolean).join(' ')||'Mỗi kỹ năng cần ít nhất 4 lần làm bài để so sánh. Trang tự ghi lại sau mỗi lần bạn nộp đề, soát bài viết, chép câu hay nói câu.';
 let h=`<div class="say ${up.length?'':'no'}"><b>${head}</b><span>${esc(sub)}</span></div>`;
 // Từng kỹ năng
 const rows=J.filter(x=>x.all.length||!/b$/.test(x.m.k));
 h+=`<section><h2>Từng kỹ năng</h2><ul class="sk">${rows.map(({m,j})=>{const b=x=>/[lr]/.test(m.k)&&m.max===40&&diary.band(Math.round(x),m.k==='r');
  return`<li data-k="${m.k}"><b>${m.t}</b><span class="${j.c}">${WORD[j.c]||(j.a.length?`Cần thêm ${j.need} ${m.one}`:'Chưa có')}</span><small>${j.c==='few'?(j.a.length?`Mới có ${j.a.length} ${m.one}. Gần nhất: ${esc(j.a.at(-1).v)}.`:`<a href="${HREF[m.s]}">Bắt đầu ${NAME[m.s]}</a>`):`${j.h} ${m.one}${j.only} gần nhất trung bình <b>${vn(j.now)}</b>, ${j.h} ${m.one} trước đó <b>${vn(j.was)}</b>${m.u[0]==='%'?'':' '}${m.u}.${b(j.now)?` Khoảng band ${vn(b(j.now))}, tham khảo.`:''}`}</small></li>`}).join('')}</ul></section>`;
 // Nên làm gì tiếp
 const K={};for(const k of['l','r'])for(const p of pts[k])if(!p.skip&&p.e.q)for(const q in p.e.q){const z=(K[k]??={})[q]??=[0,0];z[0]+=+p.e.q[q][0]||0;z[1]+=+p.e.q[q][1]||0}
 const weak=['l','r'].flatMap(k=>Object.entries(K[k]||{}).filter(([,z])=>z[1]>=5).map(([q,z])=>({k,q,p:z[0]/z[1]*100}))).sort((a,b)=>a.p-b.p),tip=[];
 if(weak[0]?.p<70)tip.push(`Luyện dạng <b>${KIND[weak[0].q]||esc(weak[0].q)}</b> của ${NAME[weak[0].k]}: bạn mới đúng ${vn(weak[0].p,0)}%.`);
 for(const x of used.filter(x=>x.j.c==='down').slice(0,2))tip.push(x.m.k==='we'?'Bài viết gần đây nhiều lỗi hơn. Xem lại phần <a href="writing.html#g">Ngữ pháp</a>.':`${x.m.t} đang giảm. Xem lại các câu sai của bài gần nhất trước khi làm bài mới.`);
 const lastS={};for(const d in S)for(const s in S[d])if(!lastS[s]||d>lastS[s])lastS[s]=d;
 const old=Object.entries(lastS).map(([s,d])=>[s,Math.round((+today-new Date(d+'T12:00'))/D)]).filter(([s,n])=>n>=7&&NAME[s]).sort((a,b)=>b[1]-a[1])[0];if(old)tip.push(`Đã ${old[1]} ngày bạn chưa học <a href="${HREF[old[0]]}">${NAME[old[0]]}</a>.`);
 const near=used.filter(x=>x.j.c==='few'&&x.j.a.length).sort((a,b)=>a.j.need-b.j.need)[0];if(near)tip.push(`Làm thêm ${near.j.need} ${near.m.one} ${near.m.t} để biết mình có tiến bộ không.`);
 if(tip.length)h+=`<section><h2>Nên làm gì tiếp</h2><ul class="dot">${tip.slice(0,3).map(x=>`<li>${x}</li>`).join('')}</ul></section>`;
 // Thời gian học
 if(any){const w=o=>Array.from({length:7},(_,i)=>dk(i+o)),sum=a=>a.reduce((x,d)=>x+mins(S,d),0),a=sum(w(0)),b=sum(w(7)),n=w(0).filter(d=>S[d]).length;let st=0,i=S[dk(0)]?0:1;while(S[dk(i)]){st++;i++}
  const off=(today.getDay()+6)%7,cells=Array(28).fill(0),first=21+off,lv=d=>!S[d]?0:mins(S,d)<15?1:mins(S,d)<30?2:mins(S,d)<60?3:4;
  h+=`<section><h2>Chăm học không?</h2><div class="tiles"><div><span>7 ngày qua</span><b>${n}/7 ngày</b><small>có học</small></div><div><span>Thời gian</span><b>${dur(a)}</b><small>${b?`7 ngày trước: ${dur(b)}`:'trong 7 ngày qua'}</small></div><div><span>Chuỗi</span><b>${st} ngày</b><small>học liên tiếp</small></div></div>
  <div class="cal" role="img" aria-label="Lịch học 4 tuần: học ${Array.from({length:first+1},(_,i)=>dk(i)).filter(d=>S[d]).length} ngày">${['T2','T3','T4','T5','T6','T7','CN'].map(x=>`<i>${x}</i>`).join('')}${cells.map((_,i)=>{const k=first-i,d=dk(k);return k<0?'<span class="off"></span>':`<span class="l${lv(d)}${k?'':' now'}" title="${dm(d+'T12:00')}: ${S[d]?(mins(S,d)>=1?dur(mins(S,d)):'có học'):'không học'}">${+d.slice(8)}</span>`}).join('')}</div>
  <div class="key"><span><i></i>Không học</span><span><i class="l1"></i>Dưới 15 phút</span><span><i class="l2"></i>15 đến 30</span><span><i class="l3"></i>30 đến 60</span><span><i class="l4"></i>Trên 1 giờ</span></div></section>`}
 // Biểu đồ
 if(used.length)h+=`<section><h2>Kết quả theo thời gian</h2>${used.map(({m,all})=>{const v=all.filter(p=>!p.skip);return`<div class="ch" data-s="${m.s}" data-m="${m.k}"><h3>${m.t}</h3><p>${m.u[0].toUpperCase()+m.u.slice(1)}${m.low?'. Càng thấp càng tốt':''}</p>${v.length>1?'<div class="pl"></div>':'<p>Có từ 2 lần trở lên thì trang vẽ biểu đồ.</p>'}${v.length>1&&v.some(p=>p.o)?'<div class="key"><span><i class="p"></i>Thi thật</span><span><i class="o"></i>Luyện tập</span></div>':''}
  <details class="log"><summary>Xem từng lần (${all.length})</summary><ul>${[...all].reverse().map(p=>`<li><span>${esc(p.v)}<small>${full(p.t)}, ${esc(p.n)}${p.o?', luyện tập':''}${p.skip?'. '+p.skip:''}</small></span><button type="button" data-del="${P.log.indexOf(p.e)}" aria-label="Xóa kết quả ngày ${full(p.t)}">Xóa</button></li>`).join('')}</ul></details></div>`}).join('')}</section>`;
 // Dạng câu
 const kd=['l','r'].filter(k=>Object.keys(K[k]||{}).length);
 if(kd.length)h+=`<section><h2>Dạng câu nào còn yếu?</h2>${kd.map(k=>`<div data-s="${k}" style="margin-bottom:18px"><h3>${NAME[k]}</h3><ul class="kd">${Object.entries(K[k]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([q,z])=>{const p=z[0]/z[1]*100;return`<li><span>${KIND[q]||esc(q)}</span><div class="tr"><i style="width:${p}%"></i></div><span><b>${vn(p,0)}%</b> <span class="dim">(${z[0]}/${z[1]})</span></span></li>`}).join('')}</ul></div>`).join('')}</section>`;
 const open=[...document.querySelectorAll('.ch')].filter(e=>e.querySelector('details').open).map(e=>e.dataset.m);$('out').innerHTML=h;
 for(const e of document.querySelectorAll('.ch')){if(open.includes(e.dataset.m))e.querySelector('details').open=true;const x=used.find(x=>x.m.k===e.dataset.m),pl=e.querySelector('.pl');if(pl)plot(e,pl,x.m,x.all.filter(p=>!p.skip).slice(-20))}}
function plot(box,el,m,a){const W=el.clientWidth;if(!W)return;const H=200,l=34,r=52,t=16,b=28,ys=a.map(p=>p.y),step=m.max===40?10:m.max===100?20:m.max===9?1:Math.max(1,Math.ceil(Math.max(...ys)/4)),hi=m.max||Math.max(step,Math.ceil(Math.max(...ys)/step)*step);let lo=m.low?0:Math.max(0,Math.floor(Math.min(...ys)/step)*step);if(hi-lo<2*step)lo=Math.max(0,hi-2*step);
 const X=i=>l+(W-l-r)*(a.length>1?i/(a.length-1):.5),Y=v=>t+(H-t-b)*(1-(v-lo)/(hi-lo));let g='';for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line class="g" x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
 const n=a.length-1;el.innerHTML=`<svg width="${W}" height="${H}" tabindex="0" role="img" aria-label="${m.t}, ${a.length} lần, từ ${vn(ys[0])} đến ${vn(ys[n])} ${m.u}. Dùng phím mũi tên để xem từng lần.">${g}<line class="cr" y1="${t}" y2="${H-b}" visibility="hidden"/><path class="ln" d="M${a.map((p,i)=>X(i).toFixed(1)+' '+Y(p.y).toFixed(1)).join('L')}"/>${a.map((p,i)=>`<circle class="pt ${p.o?'o':''}" cx="${X(i)}" cy="${Y(p.y)}" r="5"/>`).join('')}<text class="end" x="${X(n)+10}" y="${Y(ys[n])+5}">${vn(ys[n])}</text><text x="${l}" y="${H-6}">${dm(a[0].t)}</text><text x="${W-r}" y="${H-6}" text-anchor="end">${dm(a[n].t)}</text></svg>`;
 const s=el.firstChild,c=s.querySelector('.cr'),tip=document.createElement('div');tip.className='tip';tip.hidden=true;box.append(tip);let at=n;
 const show=i=>{at=Math.max(0,Math.min(n,i));const p=a[at];c.setAttribute('x1',X(at));c.setAttribute('x2',X(at));c.setAttribute('visibility','visible');tip.innerHTML='<b></b><span></span>';tip.firstChild.textContent=p.v;tip.lastChild.textContent=dm(p.t)+', '+p.n;tip.hidden=false;const x=el.offsetLeft+X(at);tip.style.left=Math.max(6,Math.min(box.clientWidth-tip.offsetWidth-6,x+(at>n/2?-tip.offsetWidth-12:12)))+'px';tip.style.top=el.offsetTop+t+'px'},hide=()=>{tip.hidden=true;c.setAttribute('visibility','hidden')};
 const mv=e=>show(Math.round((e.clientX-s.getBoundingClientRect().left-l)/(W-l-r)*n));s.onpointermove=s.onpointerdown=mv;s.onpointerleave=hide;s.onblur=hide;s.onfocus=()=>s.matches(':focus-visible')&&show(n);s.onkeydown=e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();show(at+k)}}}
// Bấm hai lần mới xóa
const sure=(b,t)=>{if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent=t;return false};
$('out').onclick=e=>{const b=e.target.closest('[data-del]');if(!b||!sure(b,'Xóa hẳn?'))return;P.log.splice(+b.dataset.del,1);diary.save(P);draw()};
$('xd').value=$('xd').max=diary.day();
$('xs').onchange=()=>{const b=/b$/.test($('xs').value);$('xv').max=b?9:40;$('xv').step=b?.5:1;$('xv').value=''};
$('add').onsubmit=e=>{e.preventDefault();const P=diary.load(),v=+$('xv').value;P.log.push({k:'x',sec:$('xs').value,v,t:+new Date($('xd').value+'T12:00')});diary.save(P);$('xv').value='';$('am').textContent='Đã thêm điểm.';draw()};
$('ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(diary.load())],{type:'application/json'}));a.download='tien-do-ielts-'+diary.day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);$('bm').textContent='Đã lưu file tiến độ.'};
$('im').onclick=()=>$('fi').click();
$('fi').onchange=async()=>{const f=$('fi').files[0];if(!f)return;try{const N=JSON.parse(await f.text());const num=x=>Number.isFinite(x),ok=e=>e&&num(e.t)&&(e.k==='l'||e.k==='r'?typeof e.id==='string'&&num(e.n)&&e.of>0:e.k==='w'?num(e.b0)&&e.n>0:e.k==='d'||e.k==='s'?num(e.p)&&e.c>0:e.k==='x'&&num(e.v)&&typeof e.sec==='string');if(!Array.isArray(N.log))throw 0;
 const P=diary.load(),id=e=>[e.k,e.id||e.sec||'',e.t].join('|'),has=new Set(P.log.map(id));let n=0;for(const e of N.log)if(ok(e)&&!has.has(id(e))){P.log.push(e);n++}
 for(const d in N.time||{})if(/^\d{4}-\d\d-\d\d$/.test(d))for(const s of'lrsdw')if(num(N.time[d]?.[s]))(P.time[d]??={})[s]=Math.max(P.time[d][s]||0,N.time[d][s]);
 diary.save(P);$('bm').textContent=`Đã thêm ${n} kết quả từ file.`;draw()}catch{$('bm').textContent='File này không phải file tiến độ của trang.'}$('fi').value=''};
$('rs').onclick=e=>{if(!sure(e.target,'Bấm lần nữa để xóa hết'))return;diary.save({v:1,seed:1,log:[],time:{}});delete e.target.dataset.sure;e.target.textContent='Xóa hết tiến độ';$('bm').textContent='Đã xóa hết tiến độ. Đề, bài viết và bài luyện vẫn còn.';draw()};
draw();let w=innerWidth;addEventListener('resize',()=>{if(w!==innerWidth){w=innerWidth;draw()}})}
