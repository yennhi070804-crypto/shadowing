// Dựng lại đề thi từ file PDF: bài đọc, nhóm câu hỏi, ô điền và hình
import {pdfjs,lines,answers} from './lib.js?v=2612300551';
const HEAD=/^Questions?\s+(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s*$/i,BL='[….·_]{3,}[.…\\s]*',ANS=/^(answers?( ?keys?)?|solutions?|đáp án)\s*:?$/i;
const INS=/^(complete|write|choose|do the following|in boxes|answer the|label|identify|nb\b|which (paragraph|chapter|section|three|two)|use the|using|the (reading|flow)|reading passage|please|look at)/i;
const one=s=>s.replace(/\s+/g,' ').trim();

export async function open(data){
 const doc=await pdfjs.getDocument({data,verbosity:0}).promise,pg=[],H=[];
 for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i);H.push(p.getViewport({scale:1}));pg.push(await lines(p))}
 // Bảng đáp án: trang có tiêu đề ANSWER và nhiều đáp án nhất
 let key={},best=-1,end=doc.numPages;
 pg.forEach((ls,i)=>{const h=ls.findIndex(l=>ANS.test(l.s));if(h<0)return;const A=answers(ls.slice(h+1)),c=Object.keys(A).length;if(c>best){best=c;end=i;key=A}});
 if(best<5){key={};end=doc.numPages}
 else if(best<40&&pg[end+1]){const k=pg[end+1].findIndex(l=>/transcript|section|tapescript/i.test(l.s));key={...answers(pg[end+1].slice(0,k<0?undefined:k)),...key}}
 // Bỏ đầu trang, chân trang lặp lại
 const seen={};pg.slice(0,end).forEach(ls=>ls.forEach(l=>seen[l.s]=(seen[l.s]||0)+1));
 const L=[];for(let i=0;i<end;i++)for(const l of pg[i]){const top=l.y/H[i].height;if(top<.08&&/^\d+$/.test(l.s)||seen[l.s]>1&&(top>.88||top<.08))continue;L.push({...l,p:i})}
 return{doc,pg,H,key,end,L}}

// ---------- Bài đọc
function passage(L,R,W){
 const gaps=L.slice(1).map((l,i)=>l.p===L[i].p?L[i].y-l.y:0).filter(g=>g>6).sort((a,b)=>a-b),d=gaps[gaps.length>>1]||15,out=[];let q=null,lab='';
 L.forEach((l,i)=>{const s=one(l.s);
  if(/^[A-K]\.?$/.test(s)){lab=s[0];q=null;return}
  const z=L[i-1],gap=z&&z.p===l.p?z.y-l.y:0,short=z&&z.e<R-.14*W;
  if(!q||gap>d*1.45||short){const m=!lab&&s.match(/^([A-K])\.?\s+(?=[A-Z“"‘0-9])/),own=m&&(l.s.includes('\t')||m[1]!=='A'&&m[1]!=='I'||/^\w+\s+(chapter|section|part)\b/i.test(s));out.push(q={t:own?s.slice(m[0].length):s,l:own?m[1]:lab,c:Math.abs((l.x+l.e)/2-W/2)<12&&l.x>90});lab='';return}
  q.t+=(/[a-z]-$/.test(q.t)?'':' ')+s});
 out.forEach((x,i)=>{x.h=!i&&x.c&&x.t.length<120||!x.l&&x.t.length<90&&!/[.!?;,:”"]$/.test(x.t)&&(x.c||i>0)&&!(out[i-1]&&/[a-z,]$/.test(out[i-1].t)&&!out[i-1].h&&i)});
 return out}

// ---------- Vùng ảnh, bảng, sơ đồ
async function sheet(d,p,scale){
 const pgx=await d.doc.getPage(p+1),v=pgx.getViewport({scale}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;
 await pgx.render({canvasContext:c.getContext('2d',{willReadFrequently:true}),viewport:v}).promise;return c}
const probe=async(d,p)=>(d.ink??={})[p]??=await(async()=>{const c=await sheet(d,p,1);return c.getContext('2d').getImageData(0,0,c.width,c.height)})();
// Khung của phần có nét trong vùng y0..y1 (tính từ trên xuống) và có nét kẻ dọc dài hay không
async function ink(d,p,y0,y1){
 const im=await probe(d,p),w=im.width,a=im.data;y0=Math.max(0,Math.floor(y0));y1=Math.min(im.height,Math.ceil(y1));let l=w,r=0,t=y1,b=y0,rule=false;
 for(let x=0;x<w;x++){let run=0;for(let y=y0;y<y1;y++){const k=(y*w+x)*4,g=(a[k]+a[k+1]+a[k+2])/3;if(g<238){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}if(g<175){if(++run>44)rule=true}else run=0}}
 return r>l&&b>t?{x0:Math.max(0,l-6),x1:Math.min(w,r+7),y0:Math.max(0,t-5),y1:Math.min(im.height,b+6),rule}:null}
export async function crop(d,f){
 const k=2.4,c=await((d.big??={})[f.p]??=sheet(d,f.p,k)),o=document.createElement('canvas');o.width=(f.x1-f.x0)*k;o.height=(f.y1-f.y0)*k;
 o.getContext('2d').drawImage(c,f.x0*k,f.y0*k,o.width,o.height,0,0,o.width,o.height);return o}

// ---------- Nhóm câu hỏi
const span=t=>{const s=new Set();let m;
 for(const q of t.matchAll(/\b([A-Z])\s*[-–]\s*([A-Z])\b/g))for(let c=q[1].charCodeAt(0);c<=q[2].charCodeAt(0);c++)s.add(String.fromCharCode(c));
 if(!s.size)for(const q of t.matchAll(/(?:letters?|from|either)\s+((?:\b[A-Z]\b[,\s]*(?:or\s+|and\s+)?){2,})/g))for(const c of q[1].match(/\b[A-Z]\b/g))s.add(c);
 if(!s.size&&(m=t.match(/(\d+)\s+(?:chapters|paragraphs|sections)/i)))for(let i=0;i<+m[1];i++)s.add(String.fromCharCode(65+i));
 return[...s]};
async function group(d,g,R,W){
 const{a,b,L}=g,has=n=>n>=a&&n<=b;let i=0;const ins=[];
 for(;i<L.length;i++){const s=one(L[i].s),z=L[i-1];
  if(/^(TRUE|YES)\b/.test(s)||new RegExp('\\d{1,2}\\s*'+BL).test(s)||/^\d{1,2}\s/.test(s)&&has(parseInt(s)))break;
  if(INS.test(s))ins.push(s);else if(ins.length&&(/^[a-z]/.test(s)||z.e>R-.2*W)&&!/[.?;:]$/.test(ins[ins.length-1]))ins[ins.length-1]+=' '+s;else break}
 const B=L.slice(i),it=ins.join(' '),all=B.map(l=>one(l.s)).join('\n');g.ins=ins;
 const dots=n=>new RegExp('(?:^|[^\\d])'+n+'\\s*'+BL).test(all.replace(/\n/g,' '));
 const blanks=[];for(let n=a;n<=b;n++)if(dots(n))blanks.push(n);
 const tf=/^(TRUE|YES)\b/m.exec(all)&&/NOT GIVEN/.test(all),multi=/\b(TWO|THREE|FOUR|FIVE)\b (?:letters|answers|options)/.test(it),letter=!tf&&!multi&&(/\bletters?\b|from the box|which (chapter|paragraph|section)/i.test(it)&&!/ONE WORD|TWO WORDS|THREE WORDS/.test(it));
 let al=letter||multi?span(it+' '+(multi?L.map(l=>one(l.s)).join(' '):'')):[];
 // Đọc từng dòng thành câu hỏi và lựa chọn
 const items=[],opts=[],lead=[],used=new Set();let open=null,last=null,next=a;
 const near=l=>last&&last.e>R-.24*W;
 for(const l of B){const s=one(l.s);let m;
  if(tf&&/^(TRUE|FALSE|YES|NO|NOT GIVEN)\b/.test(s)&&!items.length){used.add(l);last=null;open=null;continue}
  if((m=s.match(/^(\d{1,2})[.)]?\s+(.+)/))&&+m[1]===next&&next<=b&&!new RegExp('^'+BL+'$').test(m[2]+'...')&&(!/^\d{1,2}\s*[….]{3,}/.test(s)||letter&&!l.s.includes('\t')&&(m[2].match(/[a-z]/gi)||[]).length>7)){items.push(open={n:next++,q:m[2],o:[]});used.add(l);last=l;continue}
  if((letter||multi)&&(m=s.match(/^([A-Z])[.)]?\s+(.+)/))&&(!al.length||al.includes(m[1])||/^[A-H]$/.test(m[1])&&opts.length)){const o=[m[1],m[2]];if(items.length&&!multi)items[items.length-1].o.push(o);opts.push(o);open={o};used.add(l);last=l;continue}
  if(open&&near(l)&&!new RegExp('\\d{1,2}\\s*'+BL).test(s)){if(open.o&&!open.n)open.o[1]+=' '+s;else open.q+=' '+s;used.add(l);last=l;continue}
  lead.push(l);open=null;last=l}
 const N=b-a+1;g.lead=lead.map(l=>one(l.s));g.items=items;
 if(tf)Object.assign(g,{kind:'tf',opts:/^YES\b/m.test(all)?['YES','NO','NOT GIVEN']:['TRUE','FALSE','NOT GIVEN'],note:B.filter(l=>used.has(l)&&/^(TRUE|FALSE|YES|NO|NOT GIVEN)\b/.test(one(l.s))).slice(0,3).map(l=>{const m=one(l.s).match(/^(TRUE|FALSE|YES|NO|NOT GIVEN)\s*(.*)/);return[m[1],m[2]]})});
 else if(multi)Object.assign(g,{kind:'multi',opts});
 else if(letter&&opts.filter(o=>o[0]===opts[0][0]).length>=N&&(items.length===N||N===1)){
  g.kind='choice';if(!items.length){g.items=[{n:a,q:g.lead.join(' '),o:opts}];g.lead=[]}}
 else if(letter){const S=new Map(opts);for(const c of al)if(!S.has(c))S.set(c,'');g.kind='match';g.opts=[...S].sort((x,y)=>/[^A-Z]/.test(x[0]+y[0])?0:x[0]<y[0]?-1:1);items.forEach(x=>x.o=[])}
 else g.kind=items.length?'short':'gap';
 // Hình: vùng không phải chữ đã dùng mà có nét kẻ
 const body=[];{const pages=[...new Set([...L.map(l=>l.p),...(g.next?[g.next.p]:[])])];if(!pages.includes(g.head.p))pages.unshift(g.head.p);
  for(const p of pages){const H=d.H[p].height,first=B.find(l=>l.p===p),prev=[...L.slice(0,i),g.head].filter(l=>l.p===p);
   const t=prev.length?H-Math.min(...prev.map(l=>l.y))+5:H*.1,e=g.next&&g.next.p===p?H-g.next.y-15:H*.925;if(e-t>25&&(first||prev.length))body.push({p,t,e})}}
 const holes=[];
 for(const z of body){const im=await ink(d,z.p,z.t,z.e);if(im)holes.push({...im,p:z.p,z})}
 const rule=holes.some(h=>h.rule),fig=[];
 if((g.kind==='gap'||g.kind==='match'&&!items.length)&&rule){
  g.fig=holes.map(h=>{let y1=h.y1;if(g.kind==='match'){const o=B.filter(l=>l.p===h.p&&used.has(l));if(o.length&&!o.some(l=>/\t.*\t/.test(l.s))){const top=d.H[h.p].height-Math.max(...o.map(l=>l.y))-12;if(top>h.y0+30&&B.some(l=>l.p===h.p&&!used.has(l)&&d.H[h.p].height-l.y<top))y1=top}}return{...h,y1,b:[]}}).filter(h=>h.y1-h.y0>16);
  for(const h of g.fig)for(const l of B.filter(l=>l.p===h.p))for(const m of l.raw.matchAll(new RegExp('(\\d{1,2})\\s*[….·_]{3,}[.…]*','g'))){const n=+m[1];if(!has(n))continue;const j=m.index+m[0].length,k=l.raw.slice(j).search(/\S/),x=l.at(m.index),e=l.at(j-1)+3,nx=k<0?null:{x:l.at(j+k)};h.b.push({n,x,y:d.H[h.p].height-l.y,w:nx&&!l.raw.slice(j,j+k).includes('\t')?Math.max(24,nx.x-2-x):nx?Math.max(e-x,Math.min(84,nx.x-9-x)):Math.max(e-x,Math.min(84,h.x1-9-x))})}
  g.lead=[]}
 else if(g.kind!=='tf'&&g.kind!=='choice'||rule){
  for(const z of body){const H=d.H[z.p].height,ys=[z.t,...B.filter(l=>l.p===z.p&&(used.has(l)||g.kind==='gap')).flatMap(l=>[H-l.y-11,H-l.y+4]),z.e].sort((x,y)=>x-y);
   for(let k=0;k+1<ys.length;k++)if(ys[k+1]-ys[k]>60){const im=await ink(d,z.p,ys[k],ys[k+1]);if(im&&im.y1-im.y0>50&&(im.rule||im.x1-im.x0>200))fig.push({...im,p:z.p,b:[]})}}
  if(fig.length){g.fig=fig;g.lead=lead.filter(l=>!fig.some(f=>f.p===l.p&&d.H[l.p].height-l.y>f.y0&&d.H[l.p].height-l.y<f.y1)).map(l=>one(l.s))}}
 // Điền vào đoạn văn hoặc ghi chú
 if(g.kind==='gap'&&!g.fig?.some(f=>f.b.length)){
  const P=[];B.forEach((l,k)=>{const s=one(l.s).replace(/[]/g,'•'),z=B[k-1];if(z&&P.length&&!/^[•↓→]/.test(s)&&(new RegExp('^'+BL).test(s)&&/\d$/.test(P[P.length-1])||z.e>R-.2*W&&(/summary|paragraph/i.test(it)||/^[a-z(]/.test(s))))P[P.length-1]+=' '+s;else P.push(s)});
  g.text=P.map(t=>t.replace(new RegExp('(\\d{1,2})\\s*'+BL,'g'),(m,n)=>has(+n)?`{{${n}}} `:m));g.lead=[]}
 // Câu nào chưa có chỗ trả lời thì cho ô riêng, để không bao giờ thiếu câu
 const got=new Set([...g.items.map(x=>x.n),...(g.fig||[]).flatMap(f=>f.b.map(x=>x.n)),...(g.text||[]).flatMap(t=>[...t.matchAll(/\{\{(\d+)\}\}/g)].map(m=>+m[1]))]);
 g.rest=[];if(g.kind!=='multi')for(let n=a;n<=b;n++)if(!got.has(n))g.rest.push(n);
 delete g.L;delete g.head;delete g.next;return g}

export async function parts(d,reading){
 const L=d.L,W=d.H[0]?.width||612,R=Math.max(...L.map(l=>l.e).filter(e=>e<W-40),W*.7),P=[];
 const hs=L.map((l,i)=>[l,i]).filter(([l])=>HEAD.test(one(l.s)));if(!hs.length)return P;
 let part=null;
 for(let k=0;k<hs.length;k++){const[l,i]=hs[k],m=one(l.s).match(HEAD),a=+m[1],b=+(m[2]||a);let e=hs[k+1]?.[1]??L.length,stop=L[e];
  const sec=L.slice(k?hs[k-1][1]:0,i).findLast(x=>/^(section|part)\s*\d/i.test(one(x.s)));if(!part||!reading&&sec)P.push(part={no:reading?1:+(sec?one(sec.s).match(/\d/)?.[0]:0)||P.length+1,groups:[]});
  const cut=L.findIndex((x,j)=>j>i&&j<e&&/^(section|part)\s*\d/i.test(one(x.s)));if(cut>0){stop=L[cut];e=cut}
  part.groups.push(await group(d,{a,b,L:L.slice(i+1,e),head:l,next:stop},R,W))}
 if(reading){const T=L.slice(0,hs[0][1]);let s=0;T.slice(0,8).forEach((l,i)=>{if(/^(section|reading passage|you should|passage)\b|\bbelow\.?$/i.test(one(l.s)))s=i+1});P[0].text=passage(T.slice(s),R,W)}
 return P}
