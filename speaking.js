// Trang Speaking: đổi khung bài học của writing.js sang Speaking và làm phòng nói
// Phòng nói: đọc câu hỏi, thu giọng, nghe lại, tự kiểm tra. Giọng thu chỉ nằm trong bộ nhớ của trang, không lưu, không gửi đi
self.PG=(()=>{
const $=i=>document.getElementById(i),SR=self.SpeechRecognition||self.webkitSpeechRecognition,canSR=!!SR&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const CARDS=self.SC.split('\n').filter(Boolean).map((l,i)=>{const[k,q,b,f,p3,n,o]=l.split(' :: ');return{i:'c'+i,k,q,b:b.split(';;'),f,p3,n:n==='n',o:o?o.split(';;'):null}});
// Trang AI chạy bằng tài khoản Claude của người mở. Để trống thì ẩn nút
const AI='https://claude.ai/artifact/3q9KcvZN2ymykodtL3pFAd',FC=CARDS.filter(c=>c.o);
let H,run=null;
// Mã 'q-things/2' là riêng bước 2 của bài, tức một chủ đề Part 1
const qs=id=>{const[k,s]=id.split('/'),L=H.LS.find(l=>l.id===k);return L?(s?[L.st[s-1]].filter(Boolean):L.st).flatMap(s=>s.b).filter(l=>l.startsWith('R ')).map(l=>{const[q,a,v]=l.slice(2).split(' :: ');return{q,a,v,k,p:+L.g,sec:L.g==='1'?[12,35]:[25,60]}}):[]};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const topics=g=>H.LS.filter(l=>l.g===g&&!/^(t\d|q)-/.test(l.id));
const bits=L=>L.st.map((s,i)=>({id:L.id+'/'+(i+1),t:s.t,r:s.b.some(l=>l.startsWith('R '))})).filter(x=>x.r),Q1=()=>H.LS.filter(l=>/^q-/.test(l.id));
const cardItem=c=>({p:2,q:c.q,b:c.b,k:c.k,card:c.i,sec:[60,120]});
// Thi thử theo forecast: 3 chủ đề Part 1, một thẻ đề, rồi Part 3 cùng chủ đề với thẻ
function mock(){const T=topics('1'),a=[mix(T.filter(l=>/^(work|home)$/.test(l.id)))[0],...mix(Q1().flatMap(bits)).slice(0,2)],c=mix(FC)[0];
 return[...a.flatMap(l=>{const q=qs(l.id);return[q[0],...mix(q.slice(1)).slice(0,2)]}),cardItem(c),{p:2,q:c.f,k:c.k,sec:[5,25],id:c.i+'f'},...qs(c.p3).slice(0,4)]}
function setOf(id){if(id==='thi')return{t:'Thi thử cả 3 phần',items:mock()};if(id==='boc'){const c=mix(FC)[0];return{t:'Đề Part 2 bất kỳ',items:[cardItem(c)]}}
 const c=CARDS.find(c=>c.i===id);if(c)return{t:'Part 2',items:[cardItem(c)]};const[k,s]=id.split('/'),L=H.LS.find(l=>l.id===k),q=qs(id);if(q.length)return{t:`Part ${L.g}: ${s?L.st[s-1].t:L.t}`,items:q}}
const times=n=>n?`Đã nói ${n} lần`:'Nói';
function room(k){const n=H.W.c||{},row=(id,t,s)=>`<li><a class="test" href="#noi=${id}"><span><b ${s?'':'lang="en"'}>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:''}</span><span class="${n[id]?'got':''}">${times(n[id])}</span></a></li>`;
 const L=k&&H.LS.find(l=>l.id===k),C=k?CARDS.filter(c=>c.k===k):CARDS,cards=c=>`<ul class="rows" style="margin-bottom:28px">${c.map(c=>row(c.i,c.q)).join('')}</ul>`;
 if(L&&C.length)return`<h1>Speaking</h1>${H.tabs('p')}<p style="margin:20px 0 12px"><a href="#phong">Xem tất cả đề</a></p><h2 class="sec">${esc(L.t)}</h2>${cards(C)}`;
 return`<h1>Speaking</h1>${H.tabs('p')}<p class="lead">Trang đọc câu hỏi, thu giọng bạn, rồi cho nghe lại để tự sửa. Nên đeo tai nghe.</p>
 <div class="row two"><a class="btn fill" href="#noi=thi">Thi thử cả 3 phần</a><a class="btn" href="#noi=boc">Bốc một đề Part 2</a></div>
 <h2 class="sec">Part 1 forecast</h2><div class="grp">${Q1().map(L=>fold(L.t,bits(L).length+' chủ đề',`<ul class="rows">${bits(L).map(b=>row(b.id,b.t)).join('')}</ul>`)).join('')}</div>
 <h2 class="sec">Part 2 forecast theo module</h2><div class="grp">${mods().map(L=>{const c=CARDS.filter(c=>c.k===L.id);return fold(L.t,c.length+' đề',cards(c))}).join('')}</div>
 <h2 class="sec">Part 3</h2><ul class="rows" style="margin-bottom:28px">${topics('3').map(l=>row(l.id,l.t,`${qs(l.id).length} câu hỏi`)).join('')}</ul>
 <h2 class="sec">Luyện thêm</h2><div class="grp">${fold('Part 1: chủ đề cơ bản',topics('1').length+' chủ đề',`<ul class="rows">${topics('1').map(l=>row(l.id,l.t,`${qs(l.id).length} câu hỏi`)).join('')}</ul>`)}${fold('Part 2: đề tập theo dạng',CARDS.length-FC.length+' đề',cards(CARDS.filter(c=>!c.o)))}</div>`}
const fold=(t,s,h)=>`<details><summary><span><b>${esc(t)}</b> <small>${esc(s)}</small></span></summary>${h}</details>`,mods=()=>H.LS.filter(l=>/^f-/.test(l.id));
// Thẻ đề trong bài học module: dàn ý gợi ý, lên dàn ý, nói
const cardsOf=k=>`<ul class="fc">${CARDS.filter(c=>c.k===k).map(c=>`<li><p class="qq" lang="en">${esc(c.q)}${c.n?' <span class="new" lang="vi">Mới</span>':''}</p><details class="ask"><summary>Dàn ý gợi ý</summary>${hint(c)}</details><div class="row"><a class="btn" href="#dan=${c.i}">Lên dàn ý của bạn</a><a class="btn" href="#noi=${c.i}">Nói đề này</a></div></li>`).join('')}</ul>`;
const hint=c=>`<dl class="hint2" lang="en">${c.b.map((x,i)=>`<dt>${esc(x)}</dt><dd>${esc(c.o[i])}</dd>`).join('')}</dl>`;
// Trang lên dàn ý: ghi từ khoá cho từng gợi ý, tự lưu, mang sang phòng nói hoặc trang AI
const ROW=c=>[...c.b.map(x=>[x]),['One specific moment','Một lần cụ thể: khi nào, ở đâu, chuyện gì xảy ra'],['Last sentence','Câu kết']];
function plan(c){const v=(H.W.o||{})[c.i]||[],M=H.LS.find(l=>l.id===c.k);return`<h1><a class="back" href="#${c.k}">${esc(M.t)}</a>Lên dàn ý</h1><div class="say0">${cue(c)}${c.o?`<details class="ask"><summary>Dàn ý gợi ý</summary>${hint(c)}</details>`:''}<p>Ghi 2 đến 5 từ khoá cho mỗi ý, không viết cả câu. Tự lưu trong trình duyệt này.</p>
 ${ROW(c).map(([t,s],i)=>`<div><label for="o${i}"><b lang="en">${esc(t)}</b>${s?`<small>${s}</small>`:''}</label><textarea id="o${i}" data-o="${i}" rows="2" spellcheck="false">${esc(v[i]||'')}</textarea></div>`).join('')}
 <div class="row"><a class="btn fill" href="#noi=${c.i}">Nói thử theo dàn ý này</a>${AI?`<a class="btn" id="aid" href="${AI}#dan-${c.i}" target="_blank" rel="noopener">Nhờ AI lên dàn ý</a>`:''}</div>${AI?'<p class="dim" id="am" role="status">Trang AI cần đăng nhập tài khoản Claude.</p>':''}</div>`}
const notes=c=>((H.W.o||{})[c.i]||[]).map((x,i)=>x&&x.trim()?`${ROW(c)[i][0].replace(/^and /,'')}: ${x.trim()}`:'').filter(Boolean).join('\n');
function wirePlan(c){$('main').querySelectorAll('[data-o]').forEach(e=>e.oninput=()=>{((H.W.o??={})[c.i]??=[])[e.dataset.o]=e.value;H.save()});
 if($('aid'))$('aid').onclick=()=>{const t=notes(c);if(t)navigator.clipboard?.writeText(t).then(()=>$('am').textContent='Đã chép dàn ý của bạn. Dán vào ô Chuyện của bạn ở trang AI.',()=>{})}}
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const cue=(it,e=esc)=>`<blockquote lang="en" class="cue"><b>${e(it.q)}</b>${it.b?`<span>You should say:</span><ul class="dot">${it.b.slice(0,-1).map(x=>`<li>${e(x)}</li>`).join('')}</ul><span>${e(it.b.at(-1))}</span>`:''}</blockquote>`;
// Màn hình trước khi nói
function intro(id,S){const p2=S.items.some(i=>i.b),n=S.items.length;
 return`<h1><a class="back" href="#phong">Phòng nói</a>${esc(S.t)}</h1><div class="say0"><ul class="dot">${id==='thi'?'<li>Khoảng 11 đến 14 phút, gồm Part 1, thẻ đề Part 2 và Part 3.</li>':n>1?`<li>${n} câu hỏi. Trả lời xong thì bấm Câu tiếp theo.</li>`:''}${p2?'<li>Part 2: 1 phút chuẩn bị, nói tối đa 2 phút.</li>':''}<li>Trình duyệt sẽ hỏi quyền dùng micro. Chọn Cho phép.</li><li>Không có micro vẫn luyện được, chỉ không nghe lại được.</li></ul>
 ${n>1?`<label class="ck"><input type="checkbox" id="hq" ${H.W.hide?'checked':''}>Ẩn câu hỏi, chỉ nghe như thi thật</label>`:''}${canSR?`<label class="ck"><input type="checkbox" id="sr" ${H.W.sr?'checked':''}><span>Chép lời tôi nói thành chữ<small>Trình duyệt có thể gửi giọng nói tới máy chủ của hãng (Google, Microsoft) để chép.</small></span></label>`:''}
 <button type="button" class="fill" id="st">Bắt đầu</button></div>`}
function stop(){if(!run)return;const r=run;run=null;clearInterval(r.iv);clearTimeout(r.to);r.sr&&(r.sr.onend=null,r.sr.abort());try{r.mr?.state==='recording'&&r.mr.stop()}catch{}r.stream?.getTracks().forEach(t=>t.stop());r.live=false}
// Đọc câu hỏi. Không có giọng đọc thì đi tiếp sau thời gian vừa đủ để đọc bằng mắt
const speak=t=>new Promise(ok=>{const y=self.speechSynthesis,ms=1200+t.split(' ').length*420;let done=false;const end=()=>{if(!done){done=true;ok()}};if(!y||!y.getVoices().length)return setTimeout(end,Math.min(ms,3500));H.talk(t);setTimeout(()=>{const f=()=>done||(y.speaking?setTimeout(f,150):end());f()},500);setTimeout(end,ms*2+3000)});
async function start(id,S){const r=run={id,S,at:-1,out:[],hide:$('hq')?.checked,tr:$('sr')?.checked};if($('hq'))H.W.hide=r.hide?1:0;if($('sr'))H.W.sr=r.tr?1:0;H.save();$('st').disabled=true;$('st').textContent='Đang mở micro…';
 let why='';try{r.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});if(run!==r){r.stream.getTracks().forEach(t=>t.stop());return}}catch(e){why=e?.name==='NotAllowedError'?'Bạn chưa cho phép micro nên trang không thu giọng. Bạn vẫn nói và xem giờ được.':'Không tìm thấy micro nên trang không thu giọng. Bạn vẫn nói và xem giờ được.'}
 if(run!==r)return;$('main').innerHTML=`<h1><a class="back" href="#phong">Phòng nói</a>${esc(S.t)}</h1><div class="stage"><p class="dim" id="pos"></p>${why?`<p class="tipb">${why}</p>`:''}<div id="qb"></div><div id="nt" hidden><label for="nx"><b>Ghi từ khoá</b></label><textarea id="nx" rows="5" lang="en" spellcheck="false"></textarea></div><p class="clock" id="ck1" role="timer"></p><p id="ss" role="status"></p><div class="row"><button type="button" class="fill" id="nb"></button><button type="button" id="rq">Nghe lại câu hỏi</button><button type="button" id="qt">Dừng và xem kết quả</button></div></div>`;
 $('nb').onclick=()=>r.go?.();$('qt').onclick=()=>finish(r);$('rq').onclick=()=>H.talk(r.S.items[r.at].q);step(r)}
const tick=(r,f)=>{clearInterval(r.iv);const t0=Date.now();f(0);r.iv=setInterval(()=>f((Date.now()-t0)/1000),250)};
async function step(r){r.at++;const it=r.S.items[r.at];if(!it)return finish(r);r.go=null;clearInterval(r.iv);const N=r.S.items.length,p2=!!it.b,show=!r.hide||p2;
 $('pos').textContent=(N>1?`Part ${it.p}, câu ${r.at+1}/${N}`:'Part 2');$('qb').innerHTML=show?cue(it):'<blockquote class="cue"><b>Nghe câu hỏi</b><button type="button" id="sq">Hiện câu hỏi</button></blockquote>';if($('sq'))$('sq').onclick=()=>$('qb').innerHTML=cue(it);
 $('rq').hidden=p2;$('nt').hidden=true;$('nb').hidden=true;$('ck1').textContent='';$('ck1').className='clock';$('ss').textContent='Đang đọc câu hỏi.';const at=r.at;await speak(p2?'Now I\'m going to give you a topic. You have one minute to prepare.':it.q);if(run!==r||r.at!==at)return;
 if(p2){$('nt').hidden=false;$('nx').value=it.card?notes(CARDS.find(c=>c.i===it.card)):'';$('nx').focus({preventScroll:true});$('nb').hidden=false;$('nb').textContent='Nói luôn';$('ss').textContent='Chuẩn bị. Ghi 5 đến 6 từ khoá.';let gone=false;const go=r.go=()=>{if(gone||run!==r)return;gone=true;clearInterval(r.iv);talkNow(r,it)};tick(r,s=>{$('ck1').textContent=mmss(Math.max(0,Math.ceil(60-s)));if(s>=60)go()});return}
 talkNow(r,it)}
function talkNow(r,it){const o={it,url:'',text:'',sec:0},t0=Date.now(),last=r.at===r.S.items.length-1,ch=[];r.out.push(o);r.live=true;
 if(r.stream&&self.MediaRecorder)try{const m=r.mr=new MediaRecorder(r.stream);o.wait=new Promise(ok=>{m.onstop=()=>{if(ch.length)o.url=URL.createObjectURL(new Blob(ch,{type:m.mimeType}));ok()}});m.ondataavailable=e=>e.data.size&&ch.push(e.data);m.start()}catch{r.mr=null}
 if(r.tr)try{const s=r.sr=new SR();s.lang='en-GB';s.continuous=true;s.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)o.text+=(o.text?' ':'')+e.results[i][0].transcript.trim()};s.onend=()=>{if(run===r&&r.live&&r.sr===s)try{s.start()}catch{}};s.onerror=e=>{if(/not-allowed|service|network/.test(e.error)){s.onend=null;r.srErr=true}};s.start()}catch{r.sr=null}
 $('ss').textContent=(r.stream?'Đang thu. ':'')+'Mời bạn nói.';$('nb').hidden=false;$('nb').textContent=it.b?'Nói xong':last?'Xong':'Câu tiếp theo';
 let over=false;const end=r.go=async()=>{if(over||run!==r)return;over=true;clearInterval(r.iv);r.live=false;o.sec=(Date.now()-t0)/1000;$('nb').hidden=true;if(r.sr){const s=r.sr;r.sr=null;s.onend=null;try{s.stop()}catch{}await new Promise(k=>setTimeout(k,700))}if(r.mr?.state==='recording')r.mr.stop();if(o.wait)await o.wait;if(run!==r)return;r.ending?finish(r):step(r)};
 tick(r,s=>{const[a,b]=it.sec;$('ck1').textContent=mmss(s);$('ck1').className='clock '+(s>=a?s<=b||it.b?'enough':'late':'');if(it.b&&s>=120)end()})}
async function finish(r){if(run!==r)return;if(r.live){r.ending=true;return r.go()}
 const W=H.W;clearInterval(r.iv);r.stream?.getTracks().forEach(t=>t.stop());self.speechSynthesis?.cancel();run=null;const O=r.out.filter(o=>o.sec>=2);if(!O.length){location.hash='#phong';return}
 W.c??={};const key=r.id==='boc'?O[0].it.card:r.id;if(r.id!=='thi'||O.length>=r.S.items.length-1)W.c[key]=(W.c[key]||0)+1;H.save();result(r,O)}
const verdict=(o,[a,b]=o.it.sec)=>{const s=o.sec,m=(s<60?Math.round(s)+' giây':mmss(s)+' phút');return s<a?[m+'. Hơi ngắn, '+(o.it.b?'cố nói ít nhất 1 phút 30 giây.':'thêm lý do hoặc một ví dụ.'),'no']:!o.it.b&&s>b?[m+'. Hơi dài, giám khảo có thể ngắt lời.','no']:[m+'. Độ dài tốt.','yes']};
const words=t=>H.cnt(t);
function result(r,O){$('main').innerHTML=`<h1><a class="back" href="#phong">Phòng nói</a>Kết quả</h1><p class="lead">Nghe lại từng câu và tự kiểm tra. Bản thu mất khi bạn rời trang này${O.some(o=>o.url)?', muốn giữ thì bấm Tải bản thu':''}.</p>${r.srErr?'<p class="tipb">Trình duyệt không chép được lời nói. Bạn có thể tự gõ lại.</p>':''}
 <ol class="res">${O.map((o,i)=>{const[v,c]=verdict(o),n=words(o.text),w=n>=15?Math.round(n/o.sec*60):0;return`<li><p class="dim">Part ${o.it.p}</p><p class="qq" lang="en">${esc(o.it.q)}</p><p class="why ${c}">${v}${w?` Khoảng ${w} từ một phút${w<90?', hơi chậm':w>180?', hơi nhanh':''}.`:''}</p>${o.url?`<audio controls src="${o.url}"></audio><p><a href="${o.url}" download="speaking-${i+1}.${/mp4/.test(r.mr?.mimeType)?'m4a':'webm'}">Tải bản thu</a></p>`:''}
 <label for="t${i}">Bạn đã nói gì? ${r.tr?'Máy chép có thể sai, hãy sửa lại.':'Gõ lại nếu muốn nhờ AI chấm.'}</label><textarea id="t${i}" data-t="${i}" rows="${o.it.b?7:3}" lang="en" spellcheck="false">${esc(o.text)}</textarea>
 ${o.it.a?`<details class="ask"><summary>Xem câu trả lời mẫu</summary><p lang="en">${H.hi(o.it.a)}</p><p class="dim">${esc(o.it.v)}</p></details>`:`<p><a href="#${o.it.k}">Xem lại bài: ${esc(H.LS.find(l=>l.id===o.it.k).t)}</a></p>`}</li>`}).join('')}</ol>
 <h2 class="sec">Nghe lại và tự hỏi</h2><div class="self">${['Mình có trả lời đúng câu hỏi không?','Có lý do hoặc ví dụ trong mỗi câu không?','Có chỗ nào im lặng quá 3 giây không?','Kể chuyện đã qua có dùng thì quá khứ không?','Âm cuối s, t, d, ed có nghe rõ không?'].map(x=>`<label class="ck"><input type="checkbox">${x}</label>`).join('')}</div>
 <div class="go end"><button type="button" class="fill" id="re">Nói lại</button>${AI?`<a class="btn" id="aic" href="${AI}#cham${O.length===1&&O[0].it.card?'-'+O[0].it.card:''}" target="_blank" rel="noopener">Nhờ AI chấm</a>`:''}<button type="button" id="cp">Chép cho AI khác</button><a class="btn" href="#phong">Chọn đề khác</a></div><p id="cm" role="status"></p>`;
 scrollTo(0,0);$('re').onclick=()=>{O.forEach(o=>o.url&&URL.revokeObjectURL(o.url));open(r.id,r.S)};
 $('main').querySelectorAll('[data-t]').forEach(e=>e.oninput=()=>O[e.dataset.t].text=e.value);
 const text=T=>T.map(o=>`Part ${o.it.p}. ${o.it.q}${o.it.b?'\nYou should say: '+o.it.b.join('; '):''}\n(${Math.round(o.sec)} giây) ${o.text}`).join('\n\n');
 if($('aic'))$('aic').onclick=e=>{const T=O.filter(o=>words(o.text)>=5);if(!T.length){e.preventDefault();$('cm').textContent='Gõ lại ít nhất một câu trả lời vào ô bên trên rồi hãy nhờ AI chấm.';return}navigator.clipboard?.writeText(text(T)).then(()=>$('cm').textContent='Đã chép bài. Dán vào ô Bài nói của bạn ở trang AI.',()=>$('cm').textContent='Trình duyệt không cho chép. Hãy chép tay sang trang AI.')};
 $('cp').onclick=async()=>{const T=O.filter(o=>words(o.text)>=5);if(!T.length){$('cm').textContent='Gõ lại ít nhất một câu trả lời vào ô bên trên rồi hãy chép.';return}
  const s=`Bạn là giáo viên IELTS Speaking. Dưới đây là phần nói của tôi được chép lại thành chữ. Hãy nhận xét Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy và ước lượng band cho từng tiêu chí. Không chấm Pronunciation vì không có âm thanh. Sau đó liệt kê từng lỗi kèm cách sửa, giải thích ngắn bằng tiếng Việt, rồi viết lại câu trả lời hay hơn dựa trên ý của tôi.\n\n${text(T)}`;
  try{await navigator.clipboard.writeText(s);$('cm').textContent='Đã chép câu hỏi và câu trả lời. Mở Claude hoặc ChatGPT rồi dán vào. Điểm AI chỉ để tham khảo.'}catch{$('cm').textContent='Trình duyệt không cho chép. Hãy bôi đen và chép tay.'}}}
function open(id,S){$('main').innerHTML=intro(id,S);$('st').onclick=()=>start(id,S);scrollTo(0,0)}
return{key:'speaking',name:'Speaking',room:'Phòng nói',d:'k',do:'nói',kind:'Từng chủ đề',GR:{1:'Part 1',2:'Part 2',3:'Part 3'},
 INTRO:{1:'Part 1 hỏi về bản thân bạn, 4 đến 5 phút. Học phần nền trước, rồi học chủ đề dự đoán của quý này.',2:'Part 2 là nói một mình 1 đến 2 phút theo thẻ đề. Học theo module: chuẩn bị một câu chuyện, dùng cho cả nhóm đề.',3:'Part 3 là thảo luận về xã hội, 4 đến 5 phút. Mỗi chủ đề có ý tưởng, từ vựng, câu hỏi kèm câu trả lời mẫu và bài luyện.'},
 sects:{1:[['Forecast tháng 1 đến 4/2027',/^q-/,'Đề dự đoán do các trang luyện thi tổng hợp, không phải đề chính thức. Work, Home, Hometown và Shopping cũng có trong forecast, học ở phần dưới.'],['Chủ đề cơ bản',/^(?!q-)/]],2:[['Forecast tháng 1 đến 4/2027, theo module',/^f-/,'60 đề dự đoán do các trang luyện thi tổng hợp, không phải đề chính thức. Có 12 đề mới.'],['Cách làm từng dạng',/^(?!f-)/]]},
 cards:k=>cardsOf(k),after:(L,k,S)=>/^q-/.test(L.id)&&S.b.some(l=>l.startsWith('R '))?`<div class="go"><a class="btn fill" href="#noi=${L.id}/${k}">Nói thử chủ đề này</a></div>`:'',
 drill:'<h2>Tập với bài mẫu</h2><ol class="num1"><li>Bấm Nghe và nói theo từng đoạn, hai lần.</li><li>Quay lại bước Hướng dẫn nói, che câu tiếng Anh và tự nói.</li><li>Thay bằng chuyện thật của bạn rồi vào Phòng nói, nói đủ 2 phút.</li></ol>',
 link:k=>/^q-/.test(k)?`<div class="go"><a class="btn fill" href="#noi=${k}">Nói thử tất cả câu hỏi</a></div>`:CARDS.some(c=>c.k===k)?`<div class="go"><a class="btn fill" href="#noi=${CARDS.find(c=>c.k===k).i}">Nói thử đề mẫu</a><a class="btn" href="#phong=${k}">Đề khác cùng dạng</a></div>`:`<div class="go"><a class="btn fill" href="#noi=${k}">Nói thử các câu hỏi này</a></div>`,
 busy:()=>!!run,stop,
 route(h,m,x){H=x;if(h==='phong'||h.startsWith('phong=')){m.innerHTML=room(h.slice(6));return'Phòng nói'}
  if(h.startsWith('dan=')){const c=CARDS.find(c=>c.i===h.slice(4));if(c){m.innerHTML=plan(c);wirePlan(c);return'Lên dàn ý'}m.innerHTML=room('');return'Phòng nói'}
  if(h.startsWith('noi=')){const id=h.slice(4),S=setOf(id);if(S){open(id,S);return'Phòng nói'}m.innerHTML=room('');return'Phòng nói'}}}})();
