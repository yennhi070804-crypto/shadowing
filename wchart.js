// Biểu đồ cho Writing Task 1, vẽ theo bề rộng thật của khung nên chữ không bị nhỏ trên điện thoại. Số liệu tự nghĩ ra
{const E=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const D={
 line:{k:'line',t:'Households owning electronic devices, 2000 to 2020',u:'%',max:80,x:[2000,2005,2010,2015,2020],s:{Desktop:[45,60,65,50,35],Laptop:[10,25,45,65,70],Tablet:[0,0,10,40,50]}},
 line2:{k:'line',t:'Food eaten per person per week, 1980 to 2020',u:' g',max:300,x:[1980,1990,2000,2010,2020],s:{Beef:[250,230,200,170,150],Chicken:[120,160,200,240,270],Fish:[80,82,78,80,79]}},
 mline:{k:'line',t:'Visitors to the island, 1995 to 2015',u:' million',max:2.5,x:[1995,2000,2005,2010,2015],s:{Visitors:[.5,.6,.9,1.4,2.1]}},
 bar:{k:'bar',t:'Hours per week spent on leisure activities, 2022',u:' hours',max:16,x:['Watching TV','Going online','Socialising','Sport','Reading'],s:{Men:[14,11,7,6,3],Women:[12,9,8,3,5]}},
 bar2:{k:'bar',t:'People using a library or gym at least once a month, 2021',u:'%',max:60,x:['18 to 30','31 to 45','46 to 60','Over 60'],s:{Library:[28,30,32,45],Gym:[48,40,31,15]}},
 pie:{k:'pie',t:'Household spending',u:'%',x:['Food','Housing','Transport','Leisure','Other'],s:{1990:[35,25,15,10,15],2020:[22,34,16,18,10]}},
 pie2:{k:'pie',t:'Electricity production by source',u:'%',x:['Coal','Gas','Nuclear','Wind and solar','Other'],s:{2000:[45,30,15,3,7],2020:[15,38,14,28,5]}},
 mpie:{k:'pie',t:'Main reasons for visiting the island',u:'%',x:['Holiday','Visiting relatives','Business','Study'],s:{2015:[62,18,13,7]}},
 table:{k:'table',t:'Average monthly cost for students (US dollars)',h:['City','Rent','Food','Transport'],r:[['Northport',900,350,60],['Eastmoor',620,300,110],['Westbay',450,250,40],['Southlea',300,180,25]]},
 table2:{k:'table',t:'University students by subject (thousands)',h:['Subject','2005','2013','2021'],r:[['Business',42,60,75],['Computing',20,31,58],['Engineering',34,38,45],['History',25,22,17]]},
 process:{k:'steps',loop:true,t:'How used paper is recycled',x:['Used paper collected from homes and offices','Paper sorted by type; plastic and metal removed','Paper cut up and mixed with hot water to make pulp','Pulp washed to remove ink and glue','Water pressed out by rollers; paper dried with heat','Dry paper wound onto large rolls','Rolls made into new products and delivered to shops']},
 process2:{k:'steps',t:'How olive oil is produced',x:['Ripe olives picked from trees','Leaves removed and olives washed','Olives crushed into a paste','Paste mixed slowly for 30 minutes','Machine separates oil from water and solids','Oil stored in steel tanks','Oil bottled, labelled and sent to shops']},
 map:{k:'map',t:'The village of Riverside'}};
const T=(x,y,s,a='',c='')=>`<text x="${x}" y="${y}" ${a?`text-anchor="${a}"`:''} class="${c}">${E(s)}</text>`;
const tbl=(h,r)=>`<div class="tw" lang="en"><table><thead><tr>${h.map(x=>`<th scope="col">${E(x)}</th>`).join('')}</tr></thead><tbody>${r.map(a=>`<tr>${a.map((x,i)=>i?`<td>${E(x)}</td>`:`<th scope="row">${E(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const leg=n=>n.length>1?`<ul class="leg" lang="en">${n.map((x,i)=>`<li><i style="background:var(--c${i+1})"></i>${E(x)}</li>`).join('')}</ul>`:'';
const svg=(W,H,t,b)=>`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${E(t)}" lang="en">${b}</svg>`;
const ticks=m=>{const st=[.5,1,2,4,5,10,20,50,100].find(x=>m/x<=5&&Number.isInteger(m/x));return Array.from({length:Math.round(m/st)+1},(_,i)=>+(i*st).toFixed(2))};
const axes=(W,H,L,R,B,d,y)=>ticks(d.max).map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="${v?'gr':'ax'}"/>`+T(L-8,y(v)+5,v+(d.u==='%'?'%':''),'end','tk')).join('');
const V={
 line(d,W){const H=300,n=Object.keys(d.s),L=46,R=n.length>1?76:24,B=34,x=i=>L+14+(W-L-R-14)*i/(d.x.length-1),y=v=>H-B-(H-B-14)*v/d.max;
  // Tên ở cuối đường, tách nhau tối thiểu 18px
  const end=n.map((k,i)=>({k,i,y:y(d.s[k].at(-1))})).sort((a,b)=>a.y-b.y);end.forEach((e,i)=>{if(i&&e.y-end[i-1].y<18)e.y=end[i-1].y+18});
  return leg(n)+svg(W,H,d.t,axes(W,H,L,R,B,d,y)+d.x.map((v,i)=>T(x(i),H-10,v,'middle','tk')).join('')
   +n.map((k,i)=>`<polyline points="${d.s[k].map((v,j)=>x(j)+','+y(v)).join(' ')}" style="stroke:var(--c${i+1})" class="ln"/>`+d.s[k].map((v,j)=>`<circle cx="${x(j)}" cy="${y(v)}" r="5" style="fill:var(--c${i+1})" class="dt"/>`).join('')).join('')
   +(n.length>1?end.map(e=>T(W-R+12,e.y+5,e.k)).join(''):'')
   +d.x.map((v,j)=>{const w=(W-L-R)/(d.x.length-1);return`<rect x="${x(j)-w/2}" y="0" width="${w}" height="${H}" class="hit" data-tip="${E(v+'\n'+n.map(k=>(n.length>1?k+': ':'')+d.s[k][j]+d.u).join('\n'))}"/>`}).join(''))},
 bar(d,W){const n=Object.keys(d.s);
  if(W<520){const rh=26*n.length+34,H=rh*d.x.length,w=v=>(W-46)*v/d.max; // điện thoại: cột nằm ngang, tên ở trên
   return leg(n)+svg(W,H,d.t,d.x.map((c,j)=>T(0,rh*j+18,c)+n.map((k,i)=>{const y=rh*j+26+i*22,b=w(d.s[k][j]);return`<path d="M0 ${y}h${b-4}q4 0 4 4v12q0 4 -4 4H0z" style="fill:var(--c${i+1})" data-tip="${E(c+'\n'+k+': '+d.s[k][j]+d.u)}"/>`+T(b+8,y+15,d.s[k][j]+(d.u==='%'?'%':''))}).join('')).join(''))}
  const H=300,L=46,B=34,y=v=>H-B-(H-B-24)*v/d.max,g=(W-L)/d.x.length,bw=24;
  return leg(n)+svg(W,H,d.t,axes(W,H,L,0,B,d,y)+d.x.map((c,j)=>{const x0=L+g*j+g/2-(n.length*(bw+4)-4)/2;return T(L+g*j+g/2,H-10,c,'middle','tk')+n.map((k,i)=>{const v=d.s[k][j],x=x0+i*(bw+4),t=y(v);return`<path d="M${x} ${H-B}V${t+4}q0-4 4-4h${bw-8}q4 0 4 4V${H-B}z" style="fill:var(--c${i+1})" data-tip="${E(c+'\n'+k+': '+v+d.u)}"/>`+T(x+bw/2,t-6,v+(d.u==='%'?'%':''),'middle','vl')}).join('')}).join(''))},
 pie(d,W){const n=Object.keys(d.s),two=n.length>1&&W>=460,w=two?Math.floor((W-16)/2):Math.min(W,320),R=Math.min(96,w/2-42);
  return leg(d.x)+`<div class="pies">${n.map(k=>{let a=-Math.PI/2;const cx=w/2,cy=R+30,H=2*R+60;
   return`<figure><figcaption>${n.length>1||k?k:''}</figcaption>${svg(w,H,d.t+' '+k,d.s[k].map((v,i)=>{const b=a+2*Math.PI*v/100,m=(a+b)/2,p=(r,t)=>`${(cx+r*Math.cos(t)).toFixed(1)} ${(cy+r*Math.sin(t)).toFixed(1)}`,q=`<path d="M${cx} ${cy}L${p(R,a)}A${R} ${R} 0 ${v>50?1:0} 1 ${p(R,b)}z" style="fill:var(--c${i+1})" class="sl" data-tip="${E(k+'\n'+d.x[i]+': '+v+'%')}"/>`+T((cx+(R+20)*Math.cos(m)).toFixed(1),(cy+(R+16)*Math.sin(m)+5).toFixed(1),v+'%','middle','vl');a=b;return q}).join(''))}</figure>`}).join('')}</div>`},
 table:d=>tbl(d.h,d.r),
 steps:d=>`<ol class="steps" lang="en">${d.x.map(x=>`<li>${E(x)}</li>`).join('')}</ol>${d.loop?'<p class="dim" lang="en">New products are used and collected again.</p>':''}`,
 map(d,W){const two=W>=560,w=two?Math.floor((W-16)/2):W,k=w/300,H=Math.round(290*k);
  const box=(x,y,a,b,t,c)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="4" class="${c}"/>`+t.split('|').map((s,i,A)=>T(x+a/2,y+b/2+5-(A.length-1)*8+i*16,s,'middle')).join('');
  const base=`<rect width="300" height="290" class="m0"/><rect y="98" width="300" height="16" class="rd"/><path d="M0 178q75-14 150 0t150 0v26q-75 14-150 0t-150 0z" class="rv"/>`+T(292,96,'Main road','end','tk')+T(292,196,'River','end','tk');
  const m=(y,b)=>`<figure><figcaption>${y}</figcaption><svg viewBox="0 0 300 290" width="${w}" height="${H}" role="img" aria-label="Riverside in ${y}" lang="en">${b}<path d="M283 26V8m-5 7l5-7 5 7" class="nn"/>${T(283,40,'N','middle','tk')}</svg></figure>`;
  return`<div class="pies">${m(1995,base+box(72,10,190,52,'Farmland','gn')+box(6,50,58,42,'School','bd')+box(120,68,46,27,'Shop','bd')+box(10,220,280,60,'Woodland','dg'))}${m(2020,base+box(72,10,190,46,'Housing estate','bd')+box(6,50,58,42,'School','bd')+box(84,60,104,33,'Supermarket','bd')+box(194,60,36,20,'P','rd2')+`<rect x="136" y="114" width="22" height="104" class="br"/>`+T(163,146,'Bridge','','')+box(10,222,82,58,'Sports|centre','bd')+box(98,222,100,58,'Park','gn')+box(204,222,92,58,'Woodland','dg'))}</div><p class="dim" lang="en">P = car park</p>`}};
self.wchart=(el,id)=>{const d=D[id];if(!d)return;let last=0;const draw=()=>{const W=Math.min(640,Math.floor(el.clientWidth));if(!W||W===last)return;last=W;const n=d.s&&Object.keys(d.s);
  el.innerHTML=`<p class="ct" lang="en">${E(d.t)}</p>${V[d.k](d,W)}${n?`<details class="num"><summary>Xem bảng số liệu</summary>${tbl([d.k==='line'?'Year':'',...n],d.x.map((x,j)=>[x,...n.map(k=>d.s[k][j]+(d.u==='%'?'%':''))]))}</details>`:''}`};draw();new ResizeObserver(draw).observe(el)};
self.wdata=id=>{const d=D[id];if(!d)return'';if(d.k==='map')return d.t+': 1995: farmland in the north, school in the west, shop on the north side of the main road, no bridge, woodland south of the river. 2020: housing estate in the north, school unchanged, supermarket and car park, bridge, sports centre, park, small woodland in the south-east.';if(d.k==='steps')return d.t+': '+d.x.map((x,i)=>i+1+'. '+x).join(' ');if(d.k==='table')return d.t+': '+[d.h,...d.r].map(r=>r.join(', ')).join('; ');return d.t+': '+Object.entries(d.s).map(([k,v])=>k+': '+v.map((x,i)=>d.x[i]+' '+x+d.u).join(', ')).join('; ')};
// Bấm hoặc rê vào hình để xem số
const tip=document.createElement('div');tip.id='tip';tip.hidden=true;document.body.append(tip);
const show=e=>{const t=e.target.closest?.('[data-tip]');if(!t){tip.hidden=true;return}tip.textContent=t.dataset.tip;tip.hidden=false;const r=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-r.width-8,e.clientX+14))+'px';tip.style.top=Math.max(8,e.clientY-r.height-12)+'px'};
document.addEventListener('pointermove',show);document.addEventListener('pointerdown',show);addEventListener('scroll',()=>tip.hidden=true,{passive:true})}
