// Dùng chung cho các trang danh sách
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return{}}};
const store=()=>read('ielts');
// Đề đọc: "Reading 2" (ghép 3 passage) hoặc "Reading: tên file"
const isRead=t=>/^Reading( \d+$|: )/.test(t);
{ // Nền sáng hoặc tối, chung một cài đặt với trang Shadowing
 const b=document.getElementById('dark'),put=()=>{const d=!!read('shadowing').dark;document.documentElement.dataset.theme=d?'dark':'light';b.textContent=d?'Nền sáng':'Nền tối'};
 b.onclick=()=>{const s=read('shadowing');s.dark=!s.dark;try{localStorage.setItem('shadowing',JSON.stringify(s))}catch{}put()};put()}
