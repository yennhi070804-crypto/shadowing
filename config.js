// Đăng nhập dùng Firebase. Dán firebaseConfig của dự án vào đây thì nút Đăng nhập mới hiện. Các giá trị này được phép công khai, quyền truy cập do firestore.rules giữ
self.FB=null;
{const v=new URL(document.currentScript.src).search;let s={};try{s=JSON.parse(localStorage.getItem('sync'))||{}}catch{}
 if(FB)for(const a of document.querySelectorAll('.ac')){a.textContent=s.on?'Tài khoản':'Đăng nhập';a.hidden=false}
 if(FB&&(s.on||document.body.dataset.page==='account'))self.cloud=import('./cloud.js'+v)}
