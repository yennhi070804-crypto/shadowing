// Đồng bộ dữ liệu học với tài khoản. Mỗi khóa localStorage là một tài liệu users/{uid}/data/{khóa}
// localStorage "sync": {uid,on,at,k:{khóa:{rev,h}}}; rev, h là bản đã khớp lần trước, để biết bên nào vừa thay đổi
import * as F from './vendor/firebase/firebase.js';
const {emu,...cfg}=self.FB,app=F.initializeApp(cfg),auth=F.getAuth(app),db=F.getFirestore(app);auth.languageCode='vi';
if(emu){F.connectAuthEmulator(auth,emu[0],{disableWarnings:true});F.connectFirestoreEmulator(db,...emu[1])}
const KEYS=['ielts','shadowing','writing','speaking','progress'],ACC=document.body.dataset.page==='account';
const J=s=>{try{return JSON.parse(s)||{}}catch{return{}}},st=()=>J(localStorage.getItem('sync')),put=s=>localStorage.setItem('sync',JSON.stringify(s)),loc=k=>localStorage.getItem(k)||'';
// Chỉ so phần dữ liệu học, để mở trang hay đổi cài đặt không bị tính là thay đổi
const PART={shadowing:['own','best','db','self','note','log','know'],writing:['done','d','own','n'],speaking:['done','d','n','c','o','m'],progress:['log','time']};
function hash(k,s){if(!s)return'';let o=J(s);if(PART[k])o=PART[k].map(x=>o[x]&&Object.keys(o[x]).length?o[x]:0);if(!Object.values(o).some(Boolean))return'';s=JSON.stringify(o);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}return s.length+'.'+(a>>>0).toString(36)+(b>>>0).toString(36)}
const pipe=async(b,T)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer());
const pack=async s=>self.CompressionStream?{z:F.Bytes.fromUint8Array(await pipe(new TextEncoder().encode(s),new CompressionStream('gzip')))}:{s};
const unpack=async d=>d.z?new TextDecoder().decode(await pipe(d.z.toUint8Array(),new DecompressionStream('gzip'))):d.s||'';
// Hai bên cùng thay đổi thì gộp, không bên nào mất kết quả
const MERGE={
 progress(a,b){diary.merge(a,b);a.log.sort((x,y)=>x.t-y.t);return a},
 ielts(a,b){for(const k in b){const x=a[k],y=b[k];if(!x){a[k]=y;continue}if(!y||typeof x!=='object')continue;const n=r=>Object.keys(r.ans||{}).length,mine=x.mode&&!x.done||(x.done||0)>(y.done||0)||(x.done||0)===(y.done||0)&&n(x)>=n(y),best=Math.max(x.best??-1,y.best??-1);a[k]=mine?x:y;if(best>=0){a[k].best=best;a[k].of??=x.of??y.of}}return a},
 writing(a,b){a.done={...b.done,...a.done};for(const f of['d','own','n','o','m']){const o=a[f]={...a[f]};for(const k in b[f]||{})if((o[k]||'').length<String(b[f][k]).length)o[k]=b[f][k]}return{...b,...a}},
 shadowing(a,b){const o={...b,...a},mine=new Set((a.own||[]).map(l=>l.id));o.own=[...a.own||[],...(b.own||[]).filter(l=>!mine.has(l.id))];const len=x=>Object.fromEntries((x.own||[]).map(l=>[l.id,l.s?.length])),la=len(a),lb=len(b);
  for(const f of['best','db','self','note','mean'])o[f]={...a[f]};
  for(const f of['best','db','self','note'])for(const k in b[f]||{}){const id=k.slice(0,k.lastIndexOf(':'));if(mine.has(id)&&la[id]!==lb[id])continue;const x=o[f][k],y=b[f][k];o[f][k]=typeof y==='number'?Math.max(x??0,y):x||y}
  o.mean={...b.mean,...a.mean};o.know=[...new Set([...a.know||[],...b.know||[]])];o.log={...a.log};for(const d in b.log||{})o.log[d]=Math.max(o.log[d]||0,b.log[d]);return o}};
MERGE.speaking=MERGE.writing;
let used=false;for(const e of['pointerdown','keydown'])addEventListener(e,()=>used=true,{once:true,capture:true});
const ref=(u,k)=>F.doc(db,'users',u,'data',k),mark=(u,k,rev,s)=>{const x=st();if(x.uid!==u)return;(x.k??={})[k]={rev,h:hash(k,s)};put(x)};
async function push(u,k,s,base){const rev=Date.now().toString(36)+Math.random().toString(36).slice(2,8),body=await pack(s);
 await F.runTransaction(db,async t=>{const d=await t.get(ref(u,k));if((d.data()?.rev||'')!==base)throw Object.assign(Error('race'),{code:'race'});t.set(ref(u,k),{rev,...body,at:F.serverTimestamp()})});mark(u,k,rev,s)}
// Trả về true nếu dữ liệu trong máy vừa đổi, cần tải lại trang
async function one(u,k,pull){for(let n=0;n<4;n++){const o=st().k?.[k]||{rev:'',h:''},s=loc(k),dirty=hash(k,s)!==o.h;
 if(!pull){if(dirty)try{await push(u,k,s,o.rev)}catch(e){if(e.code!=='race')throw e}return false}
 const d=(await F.getDoc(ref(u,k))).data(),rev=d?.rev||'';
 if(rev===o.rev){if(!dirty)return false;try{await push(u,k,s,rev);return false}catch(e){if(e.code==='race')continue;throw e}}
 // Đang làm dở trên trang thì để lần mở trang sau
 if(!ACC&&used)return false;
 const r=await unpack(d),out=dirty&&s?JSON.stringify(MERGE[k](J(s),J(r))):r;if(loc(k)!==s)continue;
 if(out)localStorage.setItem(k,out);if(hash(k,out)===hash(k,r))mark(u,k,rev,out);else try{await push(u,k,out,rev)}catch(e){if(e.code==='race')continue;throw e}
 return true}return false}
let busy=null;
export function sync(pull){return busy??=(async()=>{try{const u=auth.currentUser?.uid;if(!u)return false;const r=await Promise.all(KEYS.map(k=>one(u,k,pull)));const x=st();x.at=Date.now();if(pull)x.pull=x.at;put(x);return r.some(Boolean)}finally{busy=null}})()}
// Máy đang giữ dữ liệu của tài khoản khác thì cất riêng, không trộn lẫn
export async function enter(){const u=auth.currentUser,x=st();if(x.uid&&x.uid!==u.uid)for(const k of KEYS){if(loc(k))localStorage.setItem('cu:'+x.uid+':'+k,loc(k));localStorage.removeItem(k)}
 if(x.uid!==u.uid){for(const k of KEYS){const o='cu:'+u.uid+':'+k;if(localStorage.getItem(o)!=null){localStorage.setItem(k,localStorage.getItem(o));localStorage.removeItem(o)}}put({uid:u.uid,on:1,k:{}})}else if(!x.on)put({...x,on:1});await busy;return sync(true)}
export async function leave(){await busy;await sync(true);const u=auth.currentUser.uid,o=st();if(KEYS.some(k=>hash(k,loc(k))!==(o.k?.[k]?.h||'')))throw Object.assign(Error(),{code:'unsaved'});
 const dark=J(loc('shadowing')).dark;for(const k of KEYS)localStorage.removeItem(k);if(dark)localStorage.setItem('shadowing','{"dark":true}');localStorage.removeItem('sync');await F.signOut(auth);return u}
export async function erase(){const u=auth.currentUser;if(Date.now()-new Date(u.metadata.lastSignInTime)>24e4)throw Object.assign(Error(),{code:'auth/requires-recent-login'});await busy;localStorage.removeItem('sync');for(const k of KEYS)await F.deleteDoc(ref(u.uid,k));await F.deleteUser(u)}
export {F,auth};
await auth.authStateReady();
if(!auth.currentUser){const x=st();if(x.on)put({...x,on:0})}
else{const quiet=p=>sync(p).catch(()=>false);
 if(!ACC){const x=st();if(Date.now()-(x.pull||0)>2e4||KEYS.some(k=>hash(k,loc(k))!==(x.k?.[k]?.h||'')))quiet(true).then(ch=>{if(ch&&!used)location.reload()})}
 setInterval(()=>document.hidden||quiet(false),12e4);document.addEventListener('visibilitychange',()=>document.hidden&&quiet(false))}
