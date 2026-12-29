// Dùng chung cho trang chủ và trang làm bài
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return{}}};
const store=()=>read('ielts');
const keep=(id,r)=>{const R=store();R[id]=r;try{localStorage.setItem('ielts',JSON.stringify(R))}catch{}};
const load=async k=>{const r=await fetch('data/'+k+'.json');if(!r.ok)throw 0;return r.json()};
const count=x=>x.groups.reduce((n,g)=>n+g.items.length,0);
{ // Nền sáng hoặc tối, chung một cài đặt với trang Shadowing
 const b=document.getElementById('dark'),put=()=>{const d=!!read('shadowing').dark;document.documentElement.dataset.theme=d?'dark':'light';b.textContent=d?'Nền sáng':'Nền tối'};
 b.onclick=()=>{const s=read('shadowing');s.dark=!s.dark;try{localStorage.setItem('shadowing',JSON.stringify(s))}catch{}put()};put()}
