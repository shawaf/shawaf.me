/* shawaf.me: the fun layer. Avatar reactions, easter eggs, career level map, app launches, Arabic, and "Ask me anything". */
(()=>{
const start=()=>{
const M=window.__mo;if(!M)return;
const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rig=M.mo,avatar=rig.closest('.avatar'),fly=avatar.parentElement,stage=$('.stage');
const bodySrc=(rig.querySelector('.av-body')||{}).src||'';

/* ---------- styles ---------- */
const css=`
.rig{transition:translate .5s cubic-bezier(.2,.8,.2,1),rotate .5s cubic-bezier(.2,.8,.2,1)}
.avatar{cursor:pointer}
.avatar.laugh{animation:laugh .7s ease both}
@keyframes laugh{0%{scale:1}25%{scale:1.07 .95}50%{scale:.97 1.04}75%{scale:1.03 .98}100%{scale:1}}
.bubble{position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);background:#fff;color:#121318;font-weight:700;font-size:15px;line-height:1.3;padding:9px 14px;border-radius:16px;white-space:nowrap;box-shadow:0 10px 30px rgba(8,14,90,.3);z-index:6;pointer-events:none;animation:bub .35s cubic-bezier(.2,.9,.3,1.3) both}
.bubble::after{content:"";position:absolute;left:50%;top:100%;margin-left:-7px;border:7px solid transparent;border-top-color:#fff}
.bubble.out{animation:bubout .25s ease both}
@keyframes bub{from{opacity:0;transform:translate(-50%,10px) scale(.7)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes bubout{to{opacity:0;transform:translate(-50%,-6px) scale(.9)}}
.burst{position:absolute;left:50%;top:40%;pointer-events:none;z-index:7}
.burst i{position:absolute;font-style:normal;font-size:22px;animation:fly 1s ease-out forwards}
@keyframes fly{from{opacity:1;transform:translate(0,0) scale(.6)}to{opacity:0;transform:translate(var(--x),var(--y)) scale(1.2) rotate(var(--r))}}
.avatar.sleepy .rig{animation-duration:9s;filter:brightness(.82) saturate(.8)}
.avatar.sleepy .av-arm{animation:none;transform:rotate(6deg)}
.zz{position:absolute;right:8%;top:6%;z-index:6;pointer-events:none;font-weight:800;color:#fff;font-size:22px}
.zz b{position:absolute;opacity:0;animation:zz 3s ease-in-out infinite}
.zz b:nth-child(2){animation-delay:1s;font-size:.8em}.zz b:nth-child(3){animation-delay:2s;font-size:.6em}
@keyframes zz{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(26px,-50px)}}
.cup{position:absolute;right:-6px;bottom:6%;z-index:6;font-size:34px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.3));pointer-events:none}
.cup::before,.cup::after{content:"";position:absolute;left:38%;top:-14px;width:5px;height:16px;border-radius:5px;background:rgba(255,255,255,.7);animation:steam 2.4s ease-in-out infinite}
.cup::after{left:56%;animation-delay:1.2s}
@keyframes steam{0%{opacity:0;transform:translateY(6px) scaleY(.6)}40%{opacity:.8}100%{opacity:0;transform:translateY(-14px) scaleY(1.2)}}
.who .night{font-size:13px;opacity:.85;margin-top:2px}
.langbtn{position:absolute;top:clamp(16px,3.4vh,30px);right:max(4vw,20px);z-index:4;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-weight:800;font-size:17px;cursor:pointer}
.langbtn:hover{background:rgba(255,255,255,.28)}
html[lang=ar] .chat,html[lang=ar] .chips,html[lang=ar] .ask,html[lang=ar] .who{font-family:"Noto Sans Arabic",Tahoma,system-ui,sans-serif}
.chat .msg{unicode-bidi:plaintext;text-align:start}
/* ask box */
.ask{display:flex;gap:8px;padding:0 max(4vw,16px) clamp(14px,2.6vh,24px)}
.ask input{flex:1;min-height:48px;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink);padding:0 18px;font:inherit;font-size:16px;outline:none}
.ask input:focus{border-color:var(--chip)}
.ask button{width:48px;height:48px;border-radius:50%;border:0;background:var(--chip);color:var(--chipt);font-size:20px;font-weight:800;cursor:pointer;flex:none}
.ask button:disabled{opacity:.5;cursor:default}
.chips{padding-bottom:10px}
/* level map */
.tl-classic.hide{display:none}
.lvl{margin:4px 0 16px}
.lvl-track{position:relative;height:96px;margin:0 6px}
.lvl-path{position:absolute;left:14px;right:14px;top:58px;height:6px;border-radius:6px;background:var(--scr)}
.lvl-fill{position:absolute;left:14px;top:58px;height:6px;border-radius:6px;background:linear-gradient(90deg,#3ddc84,var(--chip));transition:width .6s cubic-bezier(.2,.8,.2,1)}
.lvl-stop{position:absolute;top:50px;width:22px;height:22px;margin-left:-11px;border-radius:50%;border:3px solid var(--scr);background:var(--card);cursor:pointer;padding:0;transition:background .3s,border-color .3s,transform .2s}
.lvl-stop:hover{transform:scale(1.15)}
.lvl-stop.done{background:#3ddc84;border-color:#3ddc84}
.lvl-stop.on{border-color:var(--chip);background:var(--chip);transform:scale(1.2)}
.lvl-stop span{position:absolute;top:26px;left:50%;transform:translateX(-50%);font-size:11.5px;color:var(--mute);font-weight:700}
.lvl-hero{position:absolute;top:0;width:44px;height:44px;margin-left:-22px;border-radius:50%;border:3px solid #fff;box-shadow:0 6px 16px rgba(8,14,90,.3);background-color:#4057ff;background-repeat:no-repeat;background-size:250%;background-position:66% 22%;transition:left .6s cubic-bezier(.3,1.4,.5,1)}
.lvl-hero.hop{animation:hop .6s ease}
@keyframes hop{40%{translate:0 -14px}}
.lvl-card{border-radius:18px;background:var(--scr);padding:16px 18px;min-height:118px;animation:pop .35s ease both}
.lvl-card small{display:block;color:var(--mute);font-weight:700;font-size:12.5px;letter-spacing:.04em;text-transform:uppercase}
.lvl-card b{display:block;font-size:19px;letter-spacing:-.01em;margin:2px 0 4px}
.lvl-card p{margin:0;font-size:15px}
.lvl-card .xp{display:inline-block;margin-top:8px;font-size:13px;font-weight:800;color:#0f8a4d;background:rgba(61,220,132,.18);padding:3px 10px;border-radius:999px}
.lvl-nav{display:flex;align-items:center;gap:10px;margin-top:10px}
.lvl-nav .count{flex:1;text-align:center;font-size:13px;color:var(--mute);font-weight:700}
.confetti{position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden}
.confetti i{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;animation:fall linear forwards}
@keyframes fall{to{transform:translate(var(--dx),105vh) rotate(var(--r))}}
/* app launch */
.launch{position:absolute;z-index:20;overflow:hidden;border-radius:22%;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;transition:all .38s cubic-bezier(.2,.8,.2,1);box-shadow:0 20px 60px rgba(10,12,40,.3)}
.launch .ai{width:56px;height:56px;border-radius:24%;transition:all .38s cubic-bezier(.2,.8,.2,1)}
.launch.big .ai{width:96px;height:96px}
.launch h5{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em;opacity:0;transition:opacity .3s .2s}
.launch.big h5{opacity:1}
.launch .bars{position:absolute;top:12px;left:14px;right:14px;display:flex;gap:4px}
.launch .bars i{flex:1;height:3px;border-radius:3px;background:var(--line);overflow:hidden}
.launch .bars i b{display:block;height:100%;width:0;background:var(--chip)}
.launch .bars i.run b{animation:bar var(--d) linear forwards}
.launch .bars i.full b{width:100%}
@keyframes bar{to{width:100%}}
.launch .demo{min-height:64px;padding:0 24px;font-size:17px;font-weight:600;max-width:340px;opacity:0;transition:opacity .25s}
.launch .demo.on{opacity:1}
.launch .skip{position:absolute;bottom:14px;right:14px;border:0;background:var(--scr);color:var(--ink);font:inherit;font-weight:700;font-size:13px;padding:8px 14px;border-radius:999px;cursor:pointer}
/* dev mode */
.term{position:fixed;right:18px;bottom:18px;z-index:70;width:min(560px,calc(100vw - 36px));max-height:min(420px,70vh);display:flex;flex-direction:column;border-radius:14px;background:#0c0f14;color:#b6f5c8;font:13.5px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;box-shadow:0 30px 80px rgba(0,0,0,.5);animation:pop .3s ease both}
.term header{display:flex;align-items:center;gap:7px;padding:10px 12px;border-bottom:1px solid #1f2630;color:#7d8896}
.term header i{width:11px;height:11px;border-radius:50%;background:#ff5f57}.term header i:nth-child(2){background:#febc2e}.term header i:nth-child(3){background:#28c840}
.term header span{flex:1;text-align:center;font-size:12px}
.term header button{border:0;background:none;color:#7d8896;font-size:18px;cursor:pointer}
.term pre{margin:0;padding:12px 14px;overflow:auto;white-space:pre-wrap;word-break:break-word}
.term .p{color:#6ea8ff}
html.dev .stage{background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 4px)}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- small helpers ---------- */
let bubT;
const bubble=(text,ms=2200)=>{
  fly.querySelectorAll('.bubble').forEach(b=>b.remove());
  const b=document.createElement('div');b.className='bubble';b.textContent=text;fly.appendChild(b);
  clearTimeout(bubT);bubT=setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),260)},ms);
};
const talk=ms=>{rig.classList.add('talking');setTimeout(()=>rig.classList.remove('talking'),ms)};
const burst=(chars,n=10)=>{
  if(still)return;const w=document.createElement('div');w.className='burst';
  for(let i=0;i<n;i++){const e=document.createElement('i');e.textContent=chars[i%chars.length];
    const a=Math.random()*Math.PI*2,d=70+Math.random()*80;
    e.style.setProperty('--x',Math.cos(a)*d+'px');e.style.setProperty('--y',Math.sin(a)*d-40+'px');e.style.setProperty('--r',(Math.random()*80-40)+'deg');
    e.style.animationDelay=Math.random()*.15+'s';w.appendChild(e)}
  fly.appendChild(w);setTimeout(()=>w.remove(),1400);
};
const confetti=()=>{
  if(still)return;const c=document.createElement('div');c.className='confetti';
  const cols=['#2f45ff','#3ddc84','#ffb703','#ff4d6d','#8a97ff','#ffffff'];
  for(let i=0;i<90;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'vw';e.style.background=cols[i%cols.length];
    e.style.setProperty('--dx',(Math.random()*160-80)+'px');e.style.setProperty('--r',(Math.random()*900-450)+'deg');
    e.style.animationDuration=1.8+Math.random()*1.6+'s';e.style.animationDelay=Math.random()*.4+'s';c.appendChild(e)}
  document.body.appendChild(c);setTimeout(()=>c.remove(),4200);
};

/* ---------- language ---------- */
const EN={S:JSON.parse(JSON.stringify(M.S)),LABEL:JSON.parse(JSON.stringify(M.LABEL))};
const AR={
 S:{
  hello:['<b>أهلاً، أنا محمد الشواف.</b>','مدير هندسة برمجيات من القاهرة. بقالي أكتر من عشر سنين ببني منتجات في الصحة والفينتك والتجارة الإلكترونية، من التطبيق اللي في إيدك لحد السيرفر اللي وراه.','تحب تعرف إيه؟'],
  about:['احكيلي عنك',['أنا أول مهندس في <b>Oncoustics</b>. بنيت أول نموذج للتشخيص بالموجات فوق الصوتية بالذكاء الاصطناعي سنة 2018، ودلوقتي بدير فريق الهندسة.','وجنب Oncoustics قدت تطوير الموبايل في شركتين فينتك: Shahry في القاهرة وHakbah في الرياض. وقبل كل ده سلّمت سبع تطبيقات في جدة.','ودي مسيرتي كأنها لعبة. دوس <b>Next level</b> والعبها.']],
  more:['قولي أكتر عنك',['أكيد. ده أسلوبي في الشغل وشوية عن خلفيتي.']],
  work:['إيه اللي بنيته؟',['دي الشاشة الرئيسية بتاعتي. كل تطبيق عليها أنا بنيته ونزّلته.','دوس على أي واحد عشان يفتح.']],
  cv:['ممكن أشوف السيرة الذاتية؟',['أكيد. دي النسخة المختصرة، محدّثة لـ 2026.']],
  contact:['أوصلك إزاي؟',['سهلة. الإيميل أسرع حاجة.']]
 },
 LABEL:{about:['احكيلي عنك','قصتي تاني'],more:['اعرف أكتر','أسلوب شغلك تاني'],work:['إيه اللي بنيته؟','التطبيقات تاني'],contact:['أوصلك إزاي؟','التواصل تاني'],cv:['السيرة الذاتية','السيرة تاني']},
 who:['محمد الشواف','مهندس برمجيات | مدير هندسة | قائد تقني','متاح لمنتجات جديدة'],
 ask:'اسألني أي حاجة…'
};
const whoB=$('.who b'),whoS=$('.who span'),whoEm=$('.who em');
const EN_WHO=[whoB.textContent,whoS.innerHTML,whoEm?whoEm.lastChild.textContent:''];
const askq=$('#askq'),askEN=askq?askq.placeholder:'';
let lang='en';
const setLang=(l,announce)=>{
  lang=l;document.documentElement.lang=l;
  const src=l==='ar'?null:EN;
  for(const k of Object.keys(M.S)){
    if(l==='ar'&&AR.S[k]){if(k==='hello')M.S[k].mo=AR.S.hello.slice();else{M.S[k].you=AR.S[k][0];M.S[k].mo=AR.S[k][1].slice()}}
    else if(src&&src.S[k]){M.S[k].you=src.S[k].you;M.S[k].mo=src.S[k].mo.slice()}
  }
  for(const k of Object.keys(M.LABEL))M.LABEL[k]=(l==='ar'?AR.LABEL[k]:EN.LABEL[k]).slice();
  if(l==='ar'){whoB.textContent=AR.who[0];whoS.textContent=AR.who[1];if(whoEm)whoEm.lastChild.textContent=AR.who[2];if(askq)askq.placeholder=AR.ask;$('#chips').dir='rtl'}
  else{whoB.textContent=EN_WHO[0];whoS.innerHTML=EN_WHO[1];if(whoEm)whoEm.lastChild.textContent=EN_WHO[2];if(askq)askq.placeholder=askEN;$('#chips').dir=''}
  lb.textContent=l==='ar'?'EN':'ع';lb.setAttribute('aria-label',l==='ar'?'Switch to English':'التحويل للعربي');
  try{localStorage.setItem('mo-lang',l)}catch(e){}
  if(!M.isBusy())M.renderChips();
  if(announce&&!M.isBusy()){M.setBusy(true);M.say(l==='ar'?'تمام، هكلمك عربي من دلوقتي 😊':'Sure, back to English 👍').then(()=>{M.setBusy(false);M.renderChips()})}
};
const lb=document.createElement('button');lb.className='langbtn';lb.type='button';lb.textContent='ع';lb.setAttribute('aria-label','التحويل للعربي');
stage.appendChild(lb);lb.onclick=()=>setLang(lang==='ar'?'en':'ar',true);
try{if(localStorage.getItem('mo-lang')==='ar')setLang('ar',false)}catch(e){}

/* ---------- avatar: look at the cursor ---------- */
if(!still&&matchMedia('(pointer:fine)').matches){
  let raf=0,px=0,py=0;
  addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{raf=0;
    if(avatar.classList.contains('sleepy'))return;
    const r=avatar.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    const dx=Math.max(-1,Math.min(1,(px-cx)/(innerWidth/2))),dy=Math.max(-1,Math.min(1,(py-cy)/(innerHeight/2)));
    rig.style.translate=`${dx*7}px ${dy*5}px`;rig.style.rotate=`${dx*3.5}deg`;})},{passive:true});
  document.addEventListener('pointerleave',()=>{rig.style.translate='';rig.style.rotate=''});
}

/* ---------- avatar: tap to laugh ---------- */
const LAUGH=[['Haha, that tickles!','هاها، بتزغزغني!'],['Hey! 👋','أهلاً! 👋'],['Careful, I\'m held together by CSS.','براحة، أنا معمول CSS.'],['Okay okay, I\'m awake!','خلاص خلاص، صحيت!'],['Boop!','بووب!']];
let taps=0,tapT;
avatar.addEventListener('click',()=>{
  wake();taps++;clearTimeout(tapT);tapT=setTimeout(()=>taps=0,4000);
  avatar.classList.remove('laugh');void avatar.offsetWidth;avatar.classList.add('laugh');
  const line=taps>=5?['You found my secret spot. Try typing sudo 😉','لقيت المكان السري. جرب تكتب sudo 😉']:LAUGH[Math.floor(Math.random()*LAUGH.length)];
  bubble(lang==='ar'?line[1]:line[0],taps>=5?3600:1800);talk(900);burst(taps>=5?['🤫','✨','💻']:['😂','✨','😄'],9);
  if(taps>=5)taps=0;
});

/* ---------- avatar: falls asleep when idle ---------- */
let idleT,zz=null,asleep=false;
const sleep=()=>{if(document.hidden||M.isBusy())return arm();asleep=true;avatar.classList.add('sleepy');rig.style.translate='';rig.style.rotate='';
  zz=document.createElement('div');zz.className='zz';zz.innerHTML='<b>Z</b><b>Z</b><b>z</b>';fly.appendChild(zz)};
const wake=()=>{if(!asleep)return arm();asleep=false;avatar.classList.remove('sleepy');zz&&zz.remove();zz=null;
  bubble(lang==='ar'?'آه! أنا هنا 😅':'Oh! I\'m here 😅',1800);talk(700);M.wave();arm()};
const arm=()=>{clearTimeout(idleT);idleT=setTimeout(sleep,30000)};
['pointermove','pointerdown','keydown','scroll','touchstart'].forEach(ev=>addEventListener(ev,wake,{passive:true}));
arm();

/* ---------- night shift: coffee after dark ---------- */
const h=new Date().getHours();
const dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);
if(h>=22||h<6||dark){
  const c=document.createElement('div');c.className='cup';c.textContent='☕';c.setAttribute('aria-hidden','true');fly.appendChild(c);
  if(h>=22||h<6)setTimeout(()=>bubble(lang==='ar'?'سهران؟ وأنا كمان ☕':'Up late? Me too ☕',2600),3500);
}

/* ---------- easter egg: sudo dev mode ---------- */
let buf='';
const term=async()=>{
  if($('.term')){$('.term').remove();document.documentElement.classList.remove('dev');return}
  document.documentElement.classList.add('dev');
  const t=document.createElement('div');t.className='term';t.setAttribute('role','dialog');t.setAttribute('aria-label','Developer mode');
  t.innerHTML='<header><i></i><i></i><i></i><span>mohamed@shawaf.me: ~</span><button type="button" aria-label="Close">×</button></header><pre></pre>';
  document.body.appendChild(t);t.querySelector('button').onclick=()=>{t.remove();document.documentElement.classList.remove('dev')};
  const pre=t.querySelector('pre');
  let src='';try{const r=await fetch(location.pathname==='/'?'/home.html':location.href,{cache:'force-cache'});src=await r.text()}catch(e){}
  const peek=src?src.split('\n').filter(l=>l.trim()).slice(0,14).map(l=>l.slice(0,90)).join('\n'):'<!DOCTYPE html>\n<html lang="en">\n  … hand-written, no framework, one HTML file …';
  const lines=[['$ ','sudo whoami'],['','mohamed: builds products, breaks nothing (mostly)'],['$ ','cat stack.txt'],['','kotlin · flutter · node · nestjs · mongodb · aws · gcp · ci/cd'],
    ['$ ','uptime'],['','12 years shipping, 13 apps on the home screen, 0 regrets'],['$ ','curl -s shawaf.me | head'],['',peek],['$ ','echo $NEXT'],['','Your product? → '+M.EMAIL]];
  for(const [p,l] of lines){
    if(!document.body.contains(t))return;
    const row=document.createElement('div');if(p){const s=document.createElement('span');s.className='p';s.textContent=p;row.appendChild(s)}
    const tx=document.createElement('span');row.appendChild(tx);pre.appendChild(row);
    if(p&&!still){for(let i=0;i<=l.length;i++){tx.textContent=l.slice(0,i);await M.wait(28)}}else tx.textContent=l;
    pre.scrollTop=pre.scrollHeight;await M.wait(p?180:320);
  }
  bubble(lang==='ar'?'وضع المطوّر شغال 😎':'Dev mode on 😎',2000);
};
addEventListener('keydown',e=>{
  if(e.target.closest('input,textarea'))return;
  if(e.key==='Escape'&&$('.term')){$('.term').remove();document.documentElement.classList.remove('dev');return}
  if(e.key.length!==1)return;buf=(buf+e.key.toLowerCase()).slice(-4);if(buf==='sudo'){buf='';term()}
});
// on phones: tap the logo five times
let lt=0,ltT;const logo=$('.logo');if(logo){logo.style.cursor='pointer';logo.addEventListener('click',()=>{lt++;clearTimeout(ltT);ltT=setTimeout(()=>lt=0,2500);if(lt>=5){lt=0;term()}})}

/* ---------- career as a game ---------- */
const LV=[
 {y:'2014',n:'Hindawi',t:'Level 1: Hello, world',p:'My first shipped app: a Windows Phone magazine with animated pages, in Cairo.',x:'+1 app shipped'},
 {y:'2015',n:'Sdot Media',t:'Level 2: Going international',p:'Apps for Canadian and US clients, including a therapy platform with audio streaming and in-app purchases.',x:'+Toronto unlocked'},
 {y:'2017',n:'Waqood',t:'Level 3: Seven-app combo',p:'Seven production apps for government and enterprise clients across the Gulf, from architecture to launch.',x:'+7 apps'},
 {y:'2018',n:'Oncoustics',t:'Level 4: Founding engineer',p:'Built the AI ultrasound prototype that won early investor funding.',x:'+Funding round'},
 {y:'2020',n:'Hakbah',t:'Level 5: PM power-up',p:'Stepped in as project manager for six months and shipped the two milestones behind the pre-seed round.',x:'+Pre-seed'},
 {y:'2022',n:'Shahry',t:'Level 6: 100K downloads',p:'Led mobile for a buy now, pay later app: OCR ID scanning, face liveness and a full redesign.',x:'+100K users'},
 {y:'2025',n:'Oncoustics',t:'Boss level: Engineering manager',p:'Running engineering for a platform used by hospitals on three continents, HIPAA compliant.',x:'Level complete 🏆'}
];
const level=p=>{
  const box=p.querySelector('[data-lvl]');if(!box)return;
  const old=p.querySelector('.tl-classic');if(old)old.classList.add('hide');
  const pos=i=>`calc(14px + (100% - 28px) * ${i/(LV.length-1)})`;
  box.innerHTML=`<div class="lvl-track"><div class="lvl-path"></div><div class="lvl-fill"></div>${LV.map((l,i)=>`<button class="lvl-stop" type="button" style="left:${pos(i)}" aria-label="${l.y} ${M.esc(l.n)}"><span>${l.y}</span></button>`).join('')}<div class="lvl-hero" aria-hidden="true"></div></div>
   <div class="lvl-card" aria-live="polite"></div>
   <div class="lvl-nav"><button class="chip" type="button" data-prev>◀</button><span class="count"></span><button class="chip p" type="button" data-next>Next level ▶</button></div>`;
  const hero=box.querySelector('.lvl-hero'),fill=box.querySelector('.lvl-fill'),card=box.querySelector('.lvl-card'),cnt=box.querySelector('.count'),
    stops=[...box.querySelectorAll('.lvl-stop')],next=box.querySelector('[data-next]'),prev=box.querySelector('[data-prev]');
  if(bodySrc)hero.style.backgroundImage=`url("${bodySrc}")`;
  let i=-1,won=false;
  const go=n=>{
    n=Math.max(0,Math.min(LV.length-1,n));if(n===i)return;i=n;const l=LV[i];
    hero.style.left=pos(i);hero.classList.remove('hop');void hero.offsetWidth;hero.classList.add('hop');
    fill.style.width=`calc((100% - 28px) * ${i/(LV.length-1)})`;
    stops.forEach((s,j)=>{s.classList.toggle('done',j<i);s.classList.toggle('on',j===i)});
    card.innerHTML=`<small>${l.y} · ${M.esc(l.n)}</small><b>${M.esc(l.t)}</b><p>${M.esc(l.p)}</p><span class="xp">${M.esc(l.x)}</span>`;
    card.style.animation='none';void card.offsetWidth;card.style.animation='';
    cnt.textContent=`${i+1} / ${LV.length}`;prev.disabled=i===0;
    next.textContent=i===LV.length-1?'Play again ↺':'Next level ▶';
    if(i===LV.length-1&&!won){won=true;confetti();bubble(lang==='ar'?'خلصت اللعبة! 🏆':'Game complete! 🏆',2400);talk(900);M.wave()}
  };
  next.onclick=()=>{if(i===LV.length-1){won=false;go(0)}else go(i+1)};prev.onclick=()=>go(i-1);
  stops.forEach((s,j)=>s.onclick=()=>go(j));
  box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)});
  go(0);
};
window.__moPanel=(k,p)=>{if(k==='about')level(p)};
document.querySelectorAll('.chat .panel').forEach(p=>{if(p.querySelector('[data-lvl]'))level(p)});

/* ---------- apps open with a launch and a mini demo ---------- */
window.__moLaunch=(a,b,ph)=>new Promise(res=>{
  bubble(lang==='ar'?'👍 اختيار حلو!':'👍 Nice pick!',1600);M.wave();
  if(still)return res();
  const r=b.querySelector('.ai').getBoundingClientRect(),pr=ph.getBoundingClientRect();
  const L=document.createElement('div');L.className='launch';
  const steps=[a.t,...(a.m||[]).slice(0,2)];
  L.innerHTML=`<div class="bars">${steps.map(()=>'<i><b></b></i>').join('')}</div>${M.icon(a.k)}<h5>${M.esc(a.n)}</h5><div class="demo"></div><button class="skip" type="button">Skip ▸</button>`;
  Object.assign(L.style,{left:r.left-pr.left+'px',top:r.top-pr.top+'px',width:r.width+'px',height:r.height+'px'});
  ph.appendChild(L);
  let done=false;const finish=()=>{if(done)return;done=true;L.style.opacity='0';L.style.transform='scale(1.04)';setTimeout(()=>L.remove(),260);res()};
  L.querySelector('.skip').onclick=e=>{e.stopPropagation();finish()};L.onclick=finish;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{Object.assign(L.style,{left:'0px',top:'0px',width:ph.clientWidth+'px',height:ph.clientHeight+'px',borderRadius:'28px'});L.classList.add('big')}));
  const demo=L.querySelector('.demo'),bars=[...L.querySelectorAll('.bars i')],D=1500;
  (async()=>{
    await M.wait(520);
    for(let j=0;j<steps.length&&!done;j++){
      bars[j].style.setProperty('--d',D+'ms');bars[j].classList.add('run');
      demo.classList.remove('on');await M.wait(120);demo.textContent=steps[j];demo.classList.add('on');
      await M.wait(D);bars[j].classList.replace('run','full');
    }
    finish();
  })();
});

/* ---------- ask me anything ---------- */
const form=$('#ask');
if(form){
  const btn=form.querySelector('button');const hist=[];
  form.addEventListener('submit',async e=>{
    e.preventDefault();const q=askq.value.trim();if(!q||M.isBusy())return;
    if(/^sudo\b/i.test(q)){askq.value='';term();return}
    M.setBusy(true);askq.value='';btn.disabled=true;M.chips.innerHTML='';wake();
    const y=document.createElement('div');y.className='msg you';y.textContent=q;M.chat.append(y);M.scroll(y);M.curious();
    const d=document.createElement('div');d.className='msg mo dots';d.innerHTML='<i></i><i></i><i></i>';M.chat.append(d);M.scroll(d);
    let ans='',ok=false;
    try{
      const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),45000);
      const r=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q,lang,history:hist.slice(-6)}),signal:ctl.signal});
      clearTimeout(to);const j=await r.json().catch(()=>({}));
      if(r.ok&&j.answer){ans=j.answer;ok=true}else if(r.status===402)ans=lang==='ar'?'جاوبت على كل اللي أقدر عليه في الزيارة دي 😄 ابعتلي إيميل وهكمل معاك بنفسي.':'I\'ve answered all I can for this visit 😄 Email me and the real me will take it from here.';else if(r.status===429)ans=lang==='ar'?'أسئلة كتير شوية 😅 استنى دقيقة وجرب تاني.':'That\'s a lot of questions 😅 Give me a minute and try again.';
    }catch(err){}
    d.remove();
    if(!ans)ans=lang==='ar'?'نسختي الذكية نايمة دلوقتي. ابعتلي إيميل والنسخة الحقيقية هترد عليك.':'My AI twin is offline right now. Email me and the real me will answer.';
    await M.say(M.esc(ans).replace(/\n/g,'<br>'));
    if(ok){hist.push({q,a:ans})}else{const m=document.createElement('div');m.className='msg mo';m.innerHTML=`<a href="mailto:${M.EMAIL}">${M.EMAIL}</a>`;M.chat.append(m);M.scroll(m)}
    btn.disabled=false;M.setBusy(false);M.renderChips();
  });
}
};
if(window.__mo)start();else document.addEventListener('mo:ready',start,{once:true});
})();
