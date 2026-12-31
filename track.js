// Nhật ký học: mỗi lần nộp đề, soát bài viết, chép câu, nói câu và số phút học. Chỉ lưu trong trình duyệt
// localStorage "progress": {v, log:[{k,t,...}], time:{ngày:{l,r,s,d,w,k: giây}, k là Speaking}}
// k: l Listening, r Reading (n đúng, of, m kiểu làm, q dạng câu); w Writing (n từ, e lỗi, b0 là lần soát đầu); d, s mỗi ngày một dòng (c câu, p tổng %)
// x: điểm tự nhập ở trang Tiến độ (sec, v)
self.diary=(()=>{
 const load=()=>{let P;try{P=JSON.parse(localStorage.getItem('progress'))}catch{}P=P&&typeof P==='object'?P:{};if(!Array.isArray(P.log))P.log=[];if(!P.time||typeof P.time!=='object')P.time={};P.v=1;return P};
 const save=P=>{try{localStorage.setItem('progress',JSON.stringify(P))}catch{}};
 const day=t=>{const d=new Date(t??Date.now());return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 // Đưa các đề đã nộp trước khi có nhật ký vào, chỉ biết điểm cao nhất
 {const P=load();if(!P.seed){P.seed=1;try{const R=JSON.parse(localStorage.getItem('ielts')||'{}')||{};for(const k in R){const r=R[k],id=k.slice(3);if(k.startsWith('my:')&&r?.done&&r.best!=null&&r.of)P.log.push({k:/^Reading( \d+$|: )/.test(id)?'r':'l',id,t:r.done,n:r.best,of:r.of,m:r.mode})}}catch{}P.log.sort((a,b)=>a.t-b.t);save(P)}}
 // Bảng quy đổi tham khảo cho đề 40 câu
 const band=(s,rd)=>(rd?[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4]]:[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4]]).find(t=>s>=t[0])?.[1];
 // Nộp đề, hoặc sửa điểm một câu sau khi nộp: cùng thời điểm nộp thì ghi đè
 const test=(k,id,t,n,of,m,q)=>{const P=load(),i=P.log.findIndex(e=>e.k===k&&e.id===id&&e.t===t),e={k,id,t,n,of,m,q};if(i<0)P.log.push(e);else P.log[i]=e;save(P)};
 // Chỉ tính lần đầu của mỗi câu, để làm lại nhiều lần không đẩy điểm lên
 const sent=(k,p)=>{const P=load(),d=day();let e=P.log.find(e=>e.k===k&&day(e.t)===d);if(!e)P.log.push(e={k,t:Date.now(),c:0,p:0});e.c++;e.p+=p;save(P)};
 // Cùng bài viết thì giữ số lỗi của lần soát đầu, trước khi sửa
 const essay=(id,q,task,text,n,b)=>{const P=load(),h=text.trim().toLowerCase().replace(/[^a-z ]/g,'').slice(0,40),e=P.log.findLast?.(e=>e.k==='w'&&e.id===id&&(e.h===h||!id.startsWith('own')&&day(e.t)===day()));
  if(e){e.b=b;e.n1=n;e.h=h}else P.log.push({k:'w',id,q,task,t:Date.now(),n,b0:b,b,h});save(P)};
 // Đếm giờ: chỉ khi trang đang mở và có thao tác trong 3 phút gần nhất, hoặc đang phát tiếng
 let last=Date.now(),sec=()=>'',busy=()=>false;for(const e of['pointerdown','keydown','scroll','input'])addEventListener(e,()=>last=Date.now(),{passive:true,capture:true});
 setInterval(()=>{const s=sec();if(!s||document.hidden||Date.now()-last>18e4&&!busy())return;const P=load(),d=day();(P.time[d]??={})[s]=(P.time[d][s]||0)+15;save(P)},15e3);
 // Gộp nhật ký N (từ file hoặc tài khoản) vào P, trả về số kết quả mới
 const merge=(P,N)=>{const num=x=>Number.isFinite(x),ok=e=>e&&num(e.t)&&(e.k==='l'||e.k==='r'?typeof e.id==='string'&&num(e.n)&&num(e.of)&&e.of>0:e.k==='w'?num(e.b0)&&num(e.n)&&e.n>0:e.k==='d'||e.k==='s'?num(e.p)&&num(e.c)&&e.c>0:e.k==='x'&&num(e.v)&&typeof e.sec==='string');
  if(!Array.isArray(P.log))P.log=[];P.time??={};const id=e=>[e.k,e.id||e.sec||'',e.t].join('|'),has=new Map(P.log.map(e=>[id(e),e]));let n=0;
  for(const e of N.log||[])if(ok(e)){const o=has.get(id(e));if(!o){P.log.push(e);n++}else if(e.c>o.c)Object.assign(o,e)}
  for(const d in N.time||{})if(/^\d{4}-\d\d-\d\d$/.test(d))for(const s of'lrsdwk')if(num(N.time[d]?.[s]))(P.time[d]??={})[s]=Math.max(P.time[d][s]||0,N.time[d][s]);
  return n};
 return{merge,band,load,save,day,test,sent,essay,on:(f,b)=>{sec=f;if(b)busy=b}}})();
