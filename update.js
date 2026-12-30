// Tự nhận ra bản mới: vừa mở trang thì tải lại luôn, đang học dở thì hiện nút để không mất chữ đang gõ
{const mine=new URL(document.currentScript.src).searchParams.get('v');let shown=false;
 const check=async first=>{if(shown||!mine)return;try{
  const r=await fetch('version.txt?'+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.text()).trim();if(!/^\d+$/.test(v)||+v<=+mine)return;
  if(first&&sessionStorage.getItem('up')!==v){sessionStorage.setItem('up',v);return location.reload()}
  shown=true;const b=document.createElement('button');b.type='button';b.textContent='Trang có bản mới. Bấm để tải lại';b.onclick=()=>location.reload();
  b.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:99;min-height:44px;padding:8px 18px;border:0;border-radius:8px;background:#1c1c21;color:#fff;font:600 15px/1.4 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 20px #0005';document.body.append(b)}catch{}};
 check(true);document.addEventListener('visibilitychange',()=>document.hidden||check());setInterval(()=>document.hidden||check(),3e5)}
