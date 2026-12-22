{
/* ================= SETUP ================= */
const CFG=window.APP_CONFIG||{admob:{}};
const AUD=window.AUDIO||{};
const CAP=window.Capacitor;
const NATIVE=!!(CAP&&CAP.isNativePlatform&&CAP.isNativePlatform());
const P=n=>NATIVE&&CAP.Plugins?CAP.Plugins[n]:null;
const HAS_AI=!!CFG.aiTeacherUrl;
const BN=n=>String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const I={
play:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
slow:'<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
mic:'<svg class="ic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
send:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2-6z"/></svg>',
chat:'<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5"/></svg>',
talk:'<svg viewBox="0 0 24 24"><path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/></svg>',
find:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
cards:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/></svg>',
share:'<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
book:'<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 8h6"/></svg>',
gym:'<svg viewBox="0 0 24 24"><path d="M12 3v3M12 18v3M4.2 7l2.6 1.5M17.2 15.5l2.6 1.5M4.2 17l2.6-1.5M17.2 8.5L19.8 7"/><circle cx="12" cy="12" r="4"/></svg>'};
const ALL=L.flatMap((l,i)=>l.w.map((w,j)=>({pt:w[0],bn:w[1],pr:w[2],k:i+"-"+j,li:i})));
const byK=k=>ALL.find(o=>o.k===k);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const view=document.getElementById("view");
let S={tab:"home",les:null,mode:"intro",step:0,done:{},known:{},rate:1,auto:true,fc:null,q:null,dlg:null,find:"",chat:[],sc:0};
function toast(t){const e=document.getElementById("toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",4200)}
function save(){try{localStorage.setItem("ptbn-app1",JSON.stringify({done:S.done,known:S.known,rate:S.rate,auto:S.auto,chat:S.chat.slice(-30),sc:S.sc}))}catch(e){}}

/* ================= VOICE =================
   ১. ElevenLabs দিয়ে আগে বানানো MP3 (audio ফোল্ডারে) বাজে।
   ২. না থাকলে ফোনের পর্তুগিজ (pt-PT) কণ্ঠ। */
const clean=t=>t.replace(/\.\.\.|…/g,"").replace(/\s\/\s/g,", ").replace(/Sr\./g,"senhor").trim();
let player=null,sayTok=0;
function playFile(file,slow){return new Promise(res=>{try{if(player)player.pause();player=new Audio("audio/"+file);player.preservesPitch=true;player.playbackRate=slow?0.72:S.rate;player.onended=()=>res(true);player.onerror=()=>res(false);player.play().catch(()=>res(false))}catch(e){res(false)}})}
async function ttsSay(t,slow){
  const tts=P("TextToSpeech");
  if(tts){try{await tts.speak({text:t,lang:"pt-PT",rate:(slow?0.6:0.9)*S.rate,queueStrategy:0});return}catch(e){}}
  if("speechSynthesis" in window)await new Promise(res=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="pt-PT";const v=speechSynthesis.getVoices().find(x=>/pt[-_]PT/i.test(x.lang));if(v)u.voice=v;u.rate=(slow?0.6:0.95)*S.rate;u.onend=u.onerror=res;speechSynthesis.speak(u)});
}
async function say(text,slow,voice){
  const t=clean(text),tok=++sayTok;
  if(rec)return;
  const f=AUD[(voice||"m")+"|"+t]||AUD["m|"+t]||AUD["a|"+t];
  if(f&&await playFile(f,slow))return;
  if(tok===sayTok)await ttsSay(t,slow);
}
function stopSay(){sayTok++;try{player&&player.pause()}catch(e){}try{P("TextToSpeech")&&P("TextToSpeech").stop()}catch(e){}if("speechSynthesis" in window)speechSynthesis.cancel()}

/* ================= SPEAKING CHECK ================= */
let rec=null;
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s-]/g," ").replace(/-/g," ").split(/\s+/).filter(Boolean);
function lev(a,b){const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function grade(target,heard){
  const words=clean(target).split(/\s+/).filter(w=>norm(w).length),h=norm(heard),used=new Set();
  const marks=words.map(w=>{const nw=norm(w).join("");let best=0,bi=-1;h.forEach((x,i)=>{if(used.has(i))return;const r=1-lev(nw,x)/Math.max(nw.length,x.length);if(r>best){best=r;bi=i}});const ok=best>=0.6;if(ok)used.add(bi);return [w,ok]});
  return {marks,p:Math.round(marks.filter(m=>m[1]).length/Math.max(1,marks.length)*100)};
}
function micBtnState(){document.querySelectorAll("[data-a=mic],[data-a=chatmic]").forEach(b=>{const on=rec&&b.dataset.id===rec.id;b.classList.toggle("rec",!!on);if(b.classList.contains("speak"))b.innerHTML=I.mic+(on?" শুনছি… এখন বলুন":" এবার আপনি বলুন")})}
async function listen(){
  const sr=P("SpeechRecognition");
  if(sr){
    let p=await sr.checkPermissions();
    if(p.speechRecognition!=="granted")p=await sr.requestPermissions();
    if(p.speechRecognition!=="granted")throw {code:"denied"};
    const r=await sr.start({language:"pt-PT",maxResults:5,partialResults:false,popup:false});
    return r.matches||[];
  }
  const W=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!W)throw {code:"none"};
  return new Promise((res,rej)=>{const r=new W();r.lang="pt-PT";r.maxAlternatives=5;let out=[];r.onresult=e=>{out=[...e.results[0]].map(x=>x.transcript)};r.onerror=e=>rej({code:e.error});r.onend=()=>res(out);rec.web=r;r.start()});
}
async function mic(target,id,kind,k){
  if(rec){try{rec.web?rec.web.stop():P("SpeechRecognition")&&P("SpeechRecognition").stop()}catch(e){}return}
  stopSay();
  rec={target,id,kind,k};micBtnState();
  const el=document.getElementById("sp-"+id);if(el&&kind!=="chat")el.innerHTML=`<div class="spbox">শুনছি… জোরে ও স্পষ্ট করে বলুন।</div>`;
  let matches=[];
  try{matches=await listen()}catch(e){
    rec=null;micBtnState();if(el&&kind!=="chat")el.innerHTML="";
    if(e&&e.code==="denied")return toast("মাইকের অনুমতি দেওয়া হয়নি। ফোনের Settings › Apps থেকে অনুমতি দিন।");
    if(e&&e.code==="none")return toast("এই ফোনে কথা শোনার ব্যবস্থা নেই। Google অ্যাপ আপডেট করে দেখুন।");
  }
  const r=rec;rec=null;micBtnState();if(!r)return;
  if(r.kind==="chat"){const ta=document.getElementById("cin");if(ta&&matches[0])ta.value=(ta.value?ta.value+" ":"")+matches[0];return}
  const box=document.getElementById("sp-"+r.id);if(!box)return;
  if(!matches.length){box.innerHTML=`<div class="spbox">কিছু শুনতে পাইনি। আবার লাল বোতাম চেপে জোরে বলুন।</div>`;return}
  let g=null,heard="";for(const m of matches){const x=grade(r.target,m);if(!g||x.p>g.p){g=x;heard=m}}
  const msg=g.p>=80?"চমৎকার! একদম ঠিক বলেছেন।":g.p>=50?"প্রায় হয়েছে! লাল শব্দগুলো আবার শুনে বলুন।":"আবার চেষ্টা করুন। আগে একবার শুনে নিন।";
  box.innerHTML=`<div class="spbox"><b>${msg}</b> (${BN(g.p)}%)<br>${g.marks.map(m=>`<span class="${m[1]?"g":"r"}">${esc(m[0])}</span>`).join(" ")}<br><small style="color:var(--mut)">যা শুনেছি: ${esc(heard)}</small></div>`;
  if(g.p>=80&&r.k){S.known[r.k]=1;save();stats()}
}

/* ================= ADS (AdMob) ================= */
const AD=()=>P("AdMob");
let adsOn=false,interReady=false,lastInter=Date.now(),privacyReq=false;
async function startAds(){
  const a=AD();if(!a||!CFG.admob||!CFG.admob.banner)return;
  let can=true;
  try{
    let c=await a.requestConsentInfo();
    if(c.isConsentFormAvailable&&c.status==="REQUIRED")c=await a.showConsentForm();
    privacyReq=c.privacyOptionsRequirementStatus==="REQUIRED";
    if(c.status==="REQUIRED"&&c.canRequestAds===false)can=false;
  }catch(e){/* consent তথ্য না পেলেও বিজ্ঞাপন চালু থাকবে */}
  if(!can)return;
  try{
    await a.initialize({initializeForTesting:!!CFG.admob.testing});
    a.addListener("bannerAdSizeChanged",info=>document.documentElement.style.setProperty("--adh",((info&&info.height)||0)+"px"));
    a.addListener("interstitialAdLoaded",()=>{interReady=true});
    a.addListener("interstitialAdDismissed",()=>{interReady=false;prepInter()});
    a.addListener("interstitialAdFailedToLoad",()=>{interReady=false;setTimeout(prepInter,60000)});
    const nav=document.querySelector("nav.bn");
    await a.showBanner({adId:CFG.admob.banner,adSize:"ADAPTIVE_BANNER",position:"BOTTOM_CENTER",margin:nav?nav.offsetHeight:64,isTesting:!!CFG.admob.testing});
    adsOn=true;prepInter();
  }catch(e){}
}
function prepInter(){const a=AD();if(a&&CFG.admob.interstitial)a.prepareInterstitial({adId:CFG.admob.interstitial,isTesting:!!CFG.admob.testing}).catch(()=>{})}
function maybeInter(){
  const a=AD();if(!a||!adsOn||!interReady)return;
  if(Date.now()-lastInter<(CFG.admob.every||4)*60000)return;
  lastInter=Date.now();interReady=false;stopSay();a.showInterstitial().catch(()=>prepInter());
}

/* ================= STATS ================= */
function nextLes(){for(let i=0;i<L.length;i++)if(S.done[i]==null)return i;return L.length-1}
function stats(){
  const d=Object.keys(S.done).length;
  document.getElementById("pbar").style.width=(d/L.length*100)+"%";
  document.getElementById("pgt").textContent=`${BN(d)} / ${BN(L.length)} পাঠ শেষ · ${BN(Object.keys(S.known).length)} শব্দ শেখা`;
}

/* ================= VIEWS ================= */
const wordBtns=(t,id,k,v)=>`<button class="play" data-a="say" data-t="${esc(t)}"${v?` data-v="${v}"`:""} aria-label="শুনুন">${I.play}</button><button class="play slow" data-a="slow" data-t="${esc(t)}"${v?` data-v="${v}"`:""} aria-label="ধীরে শুনুন">${I.slow}</button><button class="mic" data-a="mic" data-t="${esc(t)}" data-id="${id}"${k?` data-k="${k}"`:""} aria-label="নিজে বলুন">${I.mic}</button>`;
function vHome(){
  const n=nextLes(),l=L[n],d=Object.keys(S.done).length;
  return `<section class="hero"><h1>পর্তুগিজ শিখি</h1><p>বাংলা জানলেই চলবে। শুনুন, নিজে বলুন, শিখে ফেলুন। পর্তুগালের মানুষের মতো করে।</p>
  <div class="next"><small>${d?"পরের পাঠ":"আপনার প্রথম পাঠ"} · ${BN(n+1)} নম্বর</small><b>${l.t}</b><button class="big" data-a="open" data-i="${n}">${d?"চালিয়ে যান":"শুরু করুন"}</button></div></section>
  <div class="tiles">
  ${HAS_AI?`<button class="tile" data-a="tab" data-t="ai">${I.chat}<span><b>শিক্ষকের সাথে কথা বলুন</b><span>বাংলায় প্রশ্ন করুন, পর্তুগিজে অনুশীলন করুন</span></span></button>`:""}
  <button class="tile" data-a="tab" data-t="talk">${I.talk}<span><b>বাস্তব কথোপকথন</b><span>ক্যাফে, বাস, ডাক্তার, অফিস</span></span></button>
  <button class="tile" data-a="tab" data-t="practice">${I.cards}<span><b>ঝালাই করুন</b><span>কার্ড আর ছোট পরীক্ষা</span></span></button>
  <button class="tile" data-a="tab" data-t="dict">${I.find}<span><b>শব্দ খুঁজুন</b><span>বাংলা বা পর্তুগিজে লিখুন</span></span></button>
  <button class="tile" data-a="tab" data-t="set">${I.gear}<span><b>সেটিং</b><span>কথার গতি, গোপনীয়তা</span></span></button>
  <button class="tile" data-a="share">${I.share}<span><b>বন্ধুকে পাঠান</b><span>অ্যাপটা শেয়ার করুন</span></span></button>
  </div>
  <h2 class="sec">কীভাবে শিখবেন</h2>
  <ol class="how"><li>প্রতিদিন একটা পাঠ খুলুন। প্রতিটা শব্দ শুনুন, তারপর লাল মাইক চেপে নিজে বলুন।</li><li>পাঠ শেষে ছোট পরীক্ষা দিন। ১০টার মধ্যে ৭টা ঠিক হলে পাঠ শেষ।</li><li>"কথোপকথন" থেকে একটা আলাপ শুনুন, আর নিজের অংশটা বলুন।</li>${HAS_AI?`<li>শেষে "শিক্ষক"-এর সাথে ৫ মিনিট কথা বলুন। ভুল হলে উনি শুধরে দেবেন।</li>`:`<li>"ঝালাই করুন" থেকে কার্ড খেলে পুরনো শব্দ মনে রাখুন।</li>`}</ol>
  <p class="note">রোজ ১৫–২০ মিনিট। ${BN(L.length)}টা পাঠ শেষ হলে A2 পরীক্ষা দেওয়ার মতো ভিত তৈরি হবে।</p>`;
}
function vPath(){
  const nx=nextLes();
  return `<div class="top"><h2>সব পাঠ</h2></div>`+LV.map((lv,x)=>`<section class="lvl"><h2>${lv[0]}</h2><p>${lv[1]}</p><div class="grid">`+
  L.map((l,i)=>l.lv!==x?"":`<button class="les${S.done[i]!=null?" done":""}${i===nx?" now":""}" data-a="open" data-i="${i}"><span class="n">${S.done[i]!=null?"✓":BN(i+1)}</span><span><b>${l.t}</b><span>${BN(l.w.length)}টি শব্দ${S.done[i]!=null?" · পরীক্ষায় "+BN(S.done[i])+"%":i===nx?" · এখন এটা":""}</span></span></button>`).join("")+`</div></section>`).join("");
}
function vLesson(){
  const i=S.les,l=L[i],hd=`<div class="top"><button class="back" data-a="tab" data-t="path">← সব পাঠ</button><h2>${BN(i+1)}. ${l.t}</h2></div>`;
  if(S.mode==="intro")return hd+`<div class="tip">${l.tip}</div>
  <div style="display:grid;gap:10px;max-width:520px"><button class="big" data-a="steps">ধাপে ধাপে শিখুন (${BN(l.w.length)}টি শব্দ)</button><button class="sec2" data-a="list">সব শব্দ একসাথে দেখুন</button><button class="sec2" data-a="quiz">সরাসরি পরীক্ষা দিন</button></div>`;
  if(S.mode==="list")return hd+`<div class="acts"><button class="pri" data-a="drill">${I.play} শুনুন আর সাথে সাথে বলুন</button><button class="sec2" data-a="steps">ধাপে ধাপে</button><button class="sec2" data-a="quiz">পরীক্ষা দিন</button></div>
  ${l.w.map((w,j)=>`<div class="w" data-i="${j}"><div><div class="pt">${esc(w[0])}</div><div class="pr">${esc(w[2])}</div><div class="bn">${esc(w[1])}</div></div><div class="ctl">${wordBtns(w[0],"w"+j,i+"-"+j)}</div><div class="spres" id="sp-w${j}"></div></div>`).join("")}
  <p class="note">নীল বোতাম: শুনুন · হালকা নীল: ধীরে শুনুন · লাল: নিজে বলুন, অ্যাপ মিলিয়ে দেখবে।</p>`;
  if(S.step>=l.w.length)return hd+`<div class="res"><div class="bigt">শাবাশ!</div><p>এই পাঠের সব শব্দ দেখা হয়েছে। এবার ছোট একটা পরীক্ষা দিন।</p><div style="display:grid;gap:10px;max-width:420px;margin:auto"><button class="big" data-a="quiz">পরীক্ষা দিন</button><button class="sec2" data-a="steps">আবার শুরু থেকে</button></div></div>`;
  const w=l.w[S.step],k=i+"-"+S.step;
  return hd+`<div class="step"><div class="dots">${l.w.map((_,j)=>`<i class="${j<=S.step?"on":""}"></i>`).join("")}</div>
  <div class="scard"><div class="bn" style="font-size:15px">${BN(S.step+1)} / ${BN(l.w.length)}</div><div class="pt">${esc(w[0])}</div><div class="pr">${esc(w[2])}</div><div class="bn">মানে: ${esc(w[1])}</div>
  <div class="row" style="margin-top:8px"><button class="pri say" data-a="say" data-t="${esc(w[0])}">${I.play} শুনুন</button><button class="sec2 say" data-a="slow" data-t="${esc(w[0])}">${I.slow} ধীরে</button></div>
  <button class="speak" data-a="mic" data-t="${esc(w[0])}" data-id="st" data-k="${k}">${I.mic} এবার আপনি বলুন</button>
  <div class="spres" id="sp-st"></div></div>
  <div class="nav2"><button class="sec2" data-a="prev"${S.step?"":" disabled"}>← আগের</button><button class="pri" data-a="nextw">পরের শব্দ →</button></div></div>`;
}
function vFc(){
  const f=S.fc,it=f.items[f.i];
  if(!it)return `<div class="res"><div class="bigt">শেষ!</div><p>${BN(f.ok)}টি শব্দ আপনার জানা ছিল।</p><div class="acts" style="justify-content:center"><button class="pri" data-a="fcagain">আবার</button><button class="sec2" data-a="back">ফিরে যান</button></div></div>`;
  return `<div class="top"><button class="back" data-a="back">← ফিরে যান</button><h2>কার্ড দিয়ে মুখস্থ</h2></div>
  <div class="qmeta" style="max-width:560px;margin:0 auto 8px"><span>${BN(f.i+1)} / ${BN(f.items.length)}</span><span>জানা: ${BN(f.ok)}</span></div>
  <button class="fc" data-a="flip">${f.flip?`<div><div class="bigt">${esc(it.bn)}</div><div class="sm">${esc(it.pt)} · ${esc(it.pr)}</div></div>`:`<div><div class="bigt">${esc(it.pt)}</div><div class="sm">মানে মনে করুন, তারপর এখানে চাপুন</div></div>`}</button>
  <div class="acts" style="justify-content:center"><button class="play" data-a="say" data-t="${esc(it.pt)}" aria-label="শুনুন">${I.play}</button><button class="sec2" data-a="fcn" data-v="0">জানি না</button><button class="pri" data-a="fcn" data-v="1">জানি</button></div>`;
}
function mkQuiz(pool,src){
  const qs=shuf(pool).slice(0,10).map(it=>{const ty=["pt","bn","ear"][Math.random()*3|0];let o=pool.filter(x=>x.k!==it.k);if(o.length<3)o=ALL.filter(x=>x.k!==it.k);return {k:it.k,ty,opts:shuf([it,...shuf(o).slice(0,3)]).map(x=>x.k),a:null}});
  return {qs,i:0,src};
}
function vQuiz(){
  const q=S.q,cur=q.qs[q.i];
  if(!cur){const sc=q.qs.filter(x=>x.a===x.k).length,p=Math.round(sc/q.qs.length*100);
    return `<div class="res"><div class="bigt">${BN(sc)}/${BN(q.qs.length)}</div><p>${p>=70?"পাস! খুব ভালো করেছেন।":"আরেকটু অনুশীলন লাগবে। ৭টা ঠিক হলে পাঠ শেষ ধরা হবে।"}</p><div style="display:grid;gap:10px;max-width:420px;margin:auto">${q.src!=null&&p>=70&&q.src<L.length-1?`<button class="big" data-a="open" data-i="${q.src+1}">পরের পাঠে যান →</button>`:""}<button class="${p>=70?"sec2":"pri"}" data-a="${q.src==null?"mix":"quiz"}">আবার পরীক্ষা</button><button class="sec2" data-a="back">ফিরে যান</button></div></div>`}
  const it=byK(cur.k),ask={pt:"এর বাংলা মানে কী?",bn:"পর্তুগিজে কী বলে?",ear:"শুনুন, তারপর ঠিক শব্দটা বাছুন"}[cur.ty];
  const show=cur.ty==="pt"?`<div class="bigt">${esc(it.pt)}</div>`:cur.ty==="bn"?`<div class="bigt" style="color:var(--ink)">${esc(it.bn)}</div>`:`<button class="play" style="width:76px;height:76px;margin:auto" data-a="say" data-t="${esc(it.pt)}" aria-label="আবার শুনুন">${I.play}</button>`;
  return `<div class="qbox"><div class="top"><button class="back" data-a="back">← ফিরে যান</button><h2>পরীক্ষা</h2></div>
  <div class="qmeta"><span>প্রশ্ন ${BN(q.i+1)} / ${BN(q.qs.length)}</span><span>ঠিক: ${BN(q.qs.filter(x=>x.a&&x.a===x.k).length)}</span></div>
  <div class="qq"><p style="margin:0 0 10px;color:var(--mut)">${ask}</p>${show}${cur.a?`<p style="margin:12px 0 0">${esc(it.pt)} · <span style="color:var(--mut)">${esc(it.pr)}</span> · ${esc(it.bn)}</p>`:""}</div>
  <div class="opts">${cur.opts.map(k=>{const o=byK(k),lab=cur.ty==="pt"?o.bn:o.pt;let c="";if(cur.a){if(k===cur.k)c=" r";else if(k===cur.a)c=" x"}return `<button class="opt${c}" data-a="ans" data-k="${k}"${cur.a?" disabled":""}>${esc(lab)}</button>`}).join("")}</div>
  ${cur.a?`<button class="big" style="margin-top:14px" data-a="next">${q.i<q.qs.length-1?"পরের প্রশ্ন →":"ফলাফল দেখুন"}</button>`:""}</div>`;
}
function vTalk(){
  if(S.dlg!=null){const d=D[S.dlg];return `<div class="top"><button class="back" data-a="dlgx">← সব কথোপকথন</button><h2>${d.t}</h2></div>
  <div class="acts"><button class="pri" data-a="dlgall">${I.play} পুরোটা শুনুন</button></div>
  <div class="dl">${d.l.map((x,j)=>`<div class="line${x[0]==="B"?" b":""}" data-j="${j}"><span class="who">${x[0]==="A"?"ও":"আমি"}</span><div><div class="pt" style="font-size:18px">${esc(x[1])}</div>${x[3]?`<div class="pr">${esc(x[3])}</div>`:""}<div class="bn">${esc(x[2])}</div></div><div class="ctl">${wordBtns(x[1],"d"+j,"",x[0]==="A"?"a":"m")}</div><div class="spres" id="sp-d${j}" style="grid-column:2"></div></div>`).join("")}</div>
  <p class="note">হলুদ "আমি" লাইনগুলো আপনার। আগে পুরোটা শুনুন, তারপর নিজের লাইনে লাল মাইক চেপে বলুন।</p>`}
  return `<div class="top"><h2>বাস্তব কথোপকথন</h2></div><p style="color:var(--mut);margin-top:0">পর্তুগালে প্রতিদিন যেসব কথা হয়। শুনুন, তারপর নিজের অংশ বলুন।</p><div class="grid">${D.map((d,i)=>`<button class="les" data-a="dlg" data-i="${i}"><span class="n">${BN(i+1)}</span><span><b>${d.t}</b><span>${BN(d.l.length)}টি লাইন</span></span></button>`).join("")}</div>`;
}
function vPractice(){
  const dn=Object.keys(S.done).length,kn=Object.keys(S.known).length;
  return `<div class="top"><h2>ঝালাই করুন</h2></div>
  <div class="grid">
  <button class="les" data-a="mix"><span class="n">১</span><span><b>মিশ্র পরীক্ষা</b><span>${dn?"শেষ করা "+BN(dn)+"টি পাঠ থেকে":"প্রথম ৫টি পাঠ থেকে"} ১০টি প্রশ্ন</span></span></button>
  <button class="les" data-a="fcmix"><span class="n">২</span><span><b>না-জানা শব্দের কার্ড</b><span>যেগুলো এখনো শেখা হয়নি</span></span></button>
  <button class="les" data-a="fcknown"><span class="n">৩</span><span><b>শেখা শব্দ ঝালাই</b><span>${BN(kn)}টি শব্দ</span></span></button>
  ${HAS_AI?`<button class="les" data-a="tab" data-t="ai"><span class="n">৪</span><span><b>শিক্ষকের সাথে কথা</b><span>রোলপ্লে করে বলার অনুশীলন</span></span></button>`:""}
  </div>`;
}
function vDict(){
  const q=S.find.trim().toLowerCase(),r=q?ALL.filter(o=>(o.pt+" "+o.bn).toLowerCase().includes(q)).slice(0,60):[];
  return `<div class="top"><h2>শব্দ খুঁজুন</h2></div>
  <input id="find" type="search" placeholder="লিখুন: ভাড়া, ডাক্তার, bilhete…" value="${esc(S.find)}" autocomplete="off">
  <div id="fres" style="margin-top:10px">${q?(r.length?r.map(o=>`<div class="w"><div><div class="pt">${esc(o.pt)}</div><div class="pr">${esc(o.pr)}</div><div class="bn">${esc(o.bn)} · পাঠ ${BN(o.li+1)}</div></div><div class="ctl">${wordBtns(o.pt,"f"+o.k,o.k)}</div><div class="spres" id="sp-f${o.k}"></div></div>`).join(""):`<p class="note">পাওয়া যায়নি।</p>`):`<p class="note">মোট ${BN(ALL.length)}টি শব্দ ও বাক্য আছে।</p>`}</div>`;
}
function vSet(){
  return `<div class="top"><button class="back" data-a="tab" data-t="home">← হোম</button><h2>সেটিং</h2></div>
  <label for="rate"><b>কথার গতি: <span id="rv">${BN(Math.round(S.rate*100))}%</span></b></label>
  <input id="rate" type="range" min="0.7" max="1.2" step="0.05" value="${S.rate}" style="padding:0">
  <label style="display:flex;gap:10px;align-items:center;margin-top:14px"><input id="auto" type="checkbox" style="width:24px;min-height:24px"${S.auto?" checked":""}> ধাপে ধাপে শেখার সময় শব্দ নিজে থেকে বাজবে</label>
  <div class="acts" style="margin-top:16px"><button class="pri" data-a="say" data-t="Olá! Bem-vindo a Portugal.">${I.play} কণ্ঠ পরীক্ষা করুন</button><button class="sec2" data-a="share">অ্যাপ শেয়ার করুন</button>${CFG.appId?`<a class="sec2 btnlink" href="https://play.google.com/store/apps/details?id=${esc(CFG.appId)}">রেটিং দিন</a>`:""}</div>
  <div class="acts">${privacyReq?`<button class="sec2" data-a="adprivacy">বিজ্ঞাপনের গোপনীয়তা</button>`:""}${CFG.privacyUrl?`<a class="sec2 btnlink" href="${esc(CFG.privacyUrl)}">গোপনীয়তা নীতি</a>`:""}<button class="sec2" data-a="reset">অগ্রগতি মুছুন</button></div>
  <div class="tip">কোনো শব্দ না বাজলে ফোনের পর্তুগিজ কণ্ঠ ব্যবহার হয়। সেটা ঠিক করতে: Settings › Text-to-speech › Google › Install voice data › Português (Portugal)।</div>
  <p class="note">ভার্সন ${esc(CFG.versionName||"")}${CFG.contactEmail?` · যোগাযোগ: ${esc(CFG.contactEmail)}`:""}</p>`;
}
function vAI(){
  return `<div class="top"><h2>শিক্ষক</h2></div>
  <p style="color:var(--mut);margin-top:0">বাংলায় প্রশ্ন করুন, অথবা একটা পরিস্থিতি বেছে নিয়ে পর্তুগিজে কথা বলুন। লিখুন বা লাল মাইক চেপে বলুন।</p>
  <div class="chips">${SC.map((s,i)=>`<button class="chip${S.sc===i?" on":""}" data-a="scen" data-i="${i}">${s[0]}</button>`).join("")}<button class="chip" data-a="scen" data-i="${S.les??nextLes()}" data-rev="1">শেষ পাঠ ঝালাই</button></div>
  <div class="chat" id="chat"></div>
  <div class="compose"><textarea id="cin" rows="1" placeholder="এখানে লিখুন…"></textarea><button class="mic" data-a="chatmic" data-id="chat" aria-label="মাইকে বলুন">${I.mic}</button><button class="play" data-a="send" aria-label="পাঠান">${I.send}</button></div>`;
}
function aiBubble(text){
  const d=document.createElement("div");d.className="msg a";
  text.split("\n").map(s=>s.trim()).filter(Boolean).forEach(s=>{
    if(/^»/.test(s)){const pt=s.replace(/^»\s*/,""),r=document.createElement("div");r.className="ptl";const b=document.createElement("button");b.className="play";b.dataset.a="say";b.dataset.t=pt;b.setAttribute("aria-label","শুনুন");b.innerHTML=I.play;const t=document.createElement("span");t.className="pt";t.textContent=pt;r.append(b,t);d.append(r)}
    else{const p=document.createElement("p");p.textContent=s;if(/^মানে:/.test(s))p.className="bn";d.append(p)}
  });
  return d;
}
function drawChat(){
  const c=document.getElementById("chat");if(!c)return;c.textContent="";
  S.chat.forEach(m=>{if(m.h)return;if(m.r==="user"){const d=document.createElement("div");d.className="msg u";d.textContent=m.c;c.append(d)}else c.append(aiBubble(m.c))});
  if(!S.chat.length){const d=document.createElement("div");d.className="msg a";d.textContent="উপরে থেকে একটা বিষয় বেছে নিন, অথবা সরাসরি প্রশ্ন লিখুন। যেমন: \"বাড়িওয়ালাকে কীভাবে বলব যে পানির কল নষ্ট?\"";c.append(d)}
}
let busy=false;
async function ask(){
  if(busy||!HAS_AI)return;
  const msgs=[];
  S.chat.slice(-16).forEach((m,i)=>{const c=i===0&&m.ctx?"পরিস্থিতি: "+m.ctx+"\n\n"+m.c:m.c;const last=msgs[msgs.length-1];if(last&&last.role===m.r)last.content+="\n\n"+c;else msgs.push({role:m.r,content:c})});
  if(msgs.length&&msgs[0].role!=="user")msgs.unshift({role:"user",content:"পরিস্থিতি: "+SC[S.sc][1]});
  if(!msgs.length||msgs[msgs.length-1].role!=="user")return;
  const c=document.getElementById("chat"),live=document.createElement("div");live.className="msg a";live.textContent="ভাবছি…";c&&c.append(live);live.scrollIntoView({block:"end"});
  busy=true;
  try{
    const r=await fetch(CFG.aiTeacherUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:msgs})});
    if(r.status===429)throw {code:"rate"};
    if(!r.ok)throw {code:"err"};
    const j=await r.json();if(!j.text)throw {code:"err"};
    S.chat.push({r:"assistant",c:j.text});save();
  }catch(e){
    live.textContent=e&&e.code==="rate"?"আজকের মতো শিক্ষকের সময় শেষ। কাল আবার চেষ্টা করুন।":"উত্তর আনা গেল না। ইন্টারনেট চালু আছে কিনা দেখে আবার চেষ্টা করুন।";
    busy=false;return;
  }
  busy=false;
  if(S.tab==="ai"){drawChat();const ch=document.getElementById("chat");ch&&ch.lastElementChild&&ch.lastElementChild.scrollIntoView({block:"start"})}
}
function startScen(i,rev){
  let ctx;
  if(rev){const l=L[i];ctx=`ঝালাই: ছাত্র "${l.t}" পাঠ শিখেছে। শব্দগুলো: ${l.w.map(w=>w[0]).join("; ")}। এই শব্দ দিয়ে একটা একটা করে ছোট প্রশ্ন বা অনুবাদের কাজ দাও (বাংলা থেকে পর্তুগিজ), উত্তর যাচাই করো।`}
  else{S.sc=i;ctx=SC[i][1]}
  S.chat=[{r:"user",c:"শুরু করো।",h:1,ctx}];save();render();ask();
}
function sendChat(){
  const ta=document.getElementById("cin");const t=(ta.value||"").trim();if(!t)return;
  if(!S.chat.length)S.chat=[{r:"user",c:"শুরু করো।",h:1,ctx:SC[S.sc][1]},{r:"assistant",c:"বলুন, কী জানতে চান?"}];
  S.chat.push({r:"user",c:t});ta.value="";save();drawChat();ask();
}

/* ================= NAV ================= */
const TABS=[["home","হোম",I.home],["path","পাঠ",I.book],["talk","কথোপকথন",I.talk],HAS_AI?["ai","শিক্ষক",I.chat]:["dict","শব্দ",I.find],["practice","অনুশীলন",I.gym]];
document.getElementById("tabs").innerHTML=TABS.map(t=>`<button data-tab="${t[0]}">${t[2]}${t[1]}</button>`).join("");
function render(){
  stopDrill();
  const map={les:"path",quiz:S.q&&S.q.src==null?"practice":"path",fc:S.fc&&S.fc.src==null?"practice":"path",dict:HAS_AI?"home":"dict",set:"home"};
  const on=map[S.tab]||S.tab;
  document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab===on));
  if(S.tab==="ai"&&!HAS_AI)S.tab="home";
  view.innerHTML={home:vHome,path:vPath,les:vLesson,fc:vFc,quiz:vQuiz,talk:vTalk,practice:vPractice,dict:vDict,set:vSet,ai:vAI}[S.tab]();
  if(S.tab==="ai")drawChat();
  stats();
}
function go(tab){S.tab=tab;render();window.scrollTo({top:0,behavior:"instant"})}
function fcStart(items,src){S.fc={items:shuf(items).map(o=>({pt:o.pt,bn:o.bn,pr:o.pr,k:o.k})),i:0,ok:0,flip:false,src};go("fc")}
function autoSay(){if(S.auto&&S.tab==="les"&&S.mode==="steps"){const w=L[S.les].w[S.step];if(w)say(w[0])}}
function goBack(){
  stopSay();
  if(S.tab==="les"){if(S.mode!=="intro"){S.mode="intro";render()}else go("path");return true}
  if(S.tab==="quiz"){if(S.q.src==null)go("practice");else{S.mode="intro";go("les")}return true}
  if(S.tab==="fc"){if(S.fc.src==null)go("practice");else{S.mode="intro";go("les")}return true}
  if(S.tab==="talk"&&S.dlg!=null){S.dlg=null;render();return true}
  if(S.tab!=="home"){go("home");return true}
  return false;
}
async function shareApp(){
  const url=CFG.appId?"https://play.google.com/store/apps/details?id="+CFG.appId:"";
  const text="বাংলা থেকে পর্তুগালের পর্তুগিজ শিখুন, উচ্চারণসহ। ফ্রি অ্যাপ: "+url;
  const sh=P("Share");
  try{if(sh)await sh.share({title:"পর্তুগিজ শিখি",text,url,dialogTitle:"অ্যাপটা শেয়ার করুন"});else if(navigator.share)await navigator.share({title:"পর্তুগিজ শিখি",text});else{await navigator.clipboard.writeText(text);toast("লিংক কপি হয়েছে।")}}catch(e){}
}

/* drill: listen then repeat */
let drill=null;
function stopDrill(){if(drill){drill.stop=1;drill=null;stopSay()}document.querySelectorAll(".w.hot").forEach(e=>e.classList.remove("hot"))}
async function runDrill(){
  const me=drill={},l=L[S.les];
  for(let i=0;i<l.w.length;i++){
    if(me.stop)return;
    document.querySelectorAll(".w.hot").forEach(e=>e.classList.remove("hot"));
    const row=document.querySelector(`.w[data-i="${i}"]`);if(row){row.classList.add("hot");row.scrollIntoView({block:"center",behavior:"smooth"})}
    await say(l.w[i][0]);if(me.stop)return;
    await new Promise(r=>setTimeout(r,2600));if(me.stop)return;
    await say(l.w[i][0],true);if(me.stop)return;
    await new Promise(r=>setTimeout(r,2600));
  }
  stopDrill();const b=document.querySelector('[data-a="drill"]');if(b)b.innerHTML=I.play+" শুনুন আর সাথে সাথে বলুন";
}

/* ================= EVENTS ================= */
document.getElementById("tabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S.dlg=null;go(b.dataset.tab)});
view.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const a=b.dataset.a;
  if(a==="say"||a==="slow"){stopDrill();say(b.dataset.t,a==="slow",b.dataset.v)}
  else if(a==="mic"){stopDrill();mic(b.dataset.t,b.dataset.id,"word",b.dataset.k)}
  else if(a==="chatmic")mic("","chat","chat");
  else if(a==="send")sendChat();
  else if(a==="scen")startScen(+b.dataset.i,!!b.dataset.rev);
  else if(a==="open"){S.les=+b.dataset.i;S.mode="intro";S.step=0;go("les")}
  else if(a==="tab")go(b.dataset.t);
  else if(a==="share")shareApp();
  else if(a==="adprivacy"){const ad=AD();ad&&ad.showPrivacyOptionsForm().catch(()=>{})}
  else if(a==="steps"){S.mode="steps";S.step=0;render();autoSay()}
  else if(a==="list"){S.mode="list";render()}
  else if(a==="nextw"){S.step++;render();window.scrollTo({top:0});autoSay()}
  else if(a==="prev"){S.step=Math.max(0,S.step-1);render();autoSay()}
  else if(a==="drill"){if(drill){stopDrill();b.innerHTML=I.play+" শুনুন আর সাথে সাথে বলুন"}else{b.textContent="থামান";runDrill()}}
  else if(a==="flip"){S.fc.flip=!S.fc.flip;render();if(S.fc.flip)say(S.fc.items[S.fc.i].pt)}
  else if(a==="fcn"){const f=S.fc;if(b.dataset.v==="1"){f.ok++;S.known[f.items[f.i].k]=1;save()}else if(f.items.length<40)f.items.push(f.items[f.i]);f.i++;f.flip=false;render()}
  else if(a==="fcagain")fcStart(S.fc.items.slice(0,20),S.fc.src);
  else if(a==="quiz"){S.q=mkQuiz(ALL.filter(o=>o.li===S.les),S.les);go("quiz");const c=S.q.qs[0];if(c.ty==="ear")say(byK(c.k).pt)}
  else if(a==="mix"){const ls=Object.keys(S.done).map(Number);S.q=mkQuiz(ALL.filter(o=>ls.length?ls.includes(o.li):o.li<5),null);go("quiz");const c=S.q.qs[0];if(c.ty==="ear")say(byK(c.k).pt)}
  else if(a==="ans"){const c=S.q.qs[S.q.i];if(c.a)return;c.a=b.dataset.k;if(c.a===c.k)S.known[c.k]=1;render();say(byK(c.k).pt)}
  else if(a==="next"){const q=S.q;q.i++;if(q.i>=q.qs.length&&q.src!=null){const p=Math.round(q.qs.filter(x=>x.a===x.k).length/q.qs.length*100);if(p>=70)S.done[q.src]=Math.max(p,S.done[q.src]||0)}save();render();window.scrollTo({top:0});const c=q.qs[q.i];if(c&&c.ty==="ear")say(byK(c.k).pt);if(!c)setTimeout(maybeInter,900)}
  else if(a==="back")goBack();
  else if(a==="fcmix")fcStart(shuf(ALL.filter(o=>!S.known[o.k])).slice(0,20),null);
  else if(a==="fcknown"){const p=ALL.filter(o=>S.known[o.k]);if(!p.length)return toast("এখনো কোনো শব্দ শেখা হয়নি। আগে একটা পাঠ করুন।");fcStart(shuf(p).slice(0,20),null)}
  else if(a==="dlg"){S.dlg=+b.dataset.i;render();window.scrollTo({top:0})}
  else if(a==="dlgx"){S.dlg=null;render()}
  else if(a==="dlgall"){(async()=>{const d=D[S.dlg],my=++sayTok;for(let j=0;j<d.l.length;j++){document.querySelectorAll(".line.hot").forEach(x=>x.classList.remove("hot"));const el=document.querySelector(`.line[data-j="${j}"]`);if(!el)return;el.classList.add("hot");el.scrollIntoView({block:"center",behavior:"smooth"});await say(d.l[j][1],false,d.l[j][0]==="A"?"a":"m");if(sayTok!==my)break;await new Promise(r=>setTimeout(r,450))}document.querySelectorAll(".line.hot").forEach(x=>x.classList.remove("hot"))})()}
  else if(a==="reset"){if(b.dataset.c){S.done={};S.known={};S.chat=[];save();render()}else{b.dataset.c=1;b.textContent="নিশ্চিত? আবার চাপুন"}}
});
view.addEventListener("input",e=>{
  if(e.target.id==="find"){S.find=e.target.value;const p=e.target.selectionStart;render();const f=document.getElementById("find");f.focus();f.setSelectionRange(p,p)}
  if(e.target.id==="rate"){S.rate=+e.target.value;document.getElementById("rv").textContent=BN(Math.round(S.rate*100))+"%";save()}
});
view.addEventListener("change",e=>{if(e.target.id==="auto"){S.auto=e.target.checked;save()}});
view.addEventListener("keydown",e=>{if(e.target.id==="cin"&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendChat()}});

/* ================= BOOT ================= */
try{Object.assign(S,JSON.parse(localStorage.getItem("ptbn-app1")||"{}"))}catch(e){}
render();
const app=P("App");
if(app){
  app.addListener("backButton",()=>{if(!goBack())app.exitApp()});
  app.addListener("pause",()=>stopSay());
}
setTimeout(startAds,1500);
/* ================= আপডেট পপআপ (Google Play in-app update) ================= */
async function checkUpdate(){
  const u=P("AppUpdate");if(!u)return;
  try{
    const i=await u.getAppUpdateInfo();
    if(i.updateAvailability!==2)return;
    const box=document.getElementById("upd");box.style.display="flex";
    document.getElementById("updLater").onclick=()=>{box.style.display="none"};
    document.getElementById("updGo").onclick=async()=>{
      box.style.display="none";
      try{if(i.immediateUpdateAllowed){await u.performImmediateUpdate();return}}catch(e){}
      try{await u.openAppStore()}catch(e){}
    };
  }catch(e){}
}
setTimeout(checkUpdate,2500);

}
