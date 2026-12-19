/* Never-Ending Club Registration Portal. Demo only: nothing is stored anywhere. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const R=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const val=id=>$("#"+id).value;
const checked=sel=>$$(sel+" input:checked").map(i=>i.value);

/* ---------- state, rage, badges ---------- */
const S={};
function resetState(){Object.assign(S,{rage:0,errors:0,dodges:0,appeals:0,skipped:false,start:Date.now(),badges:new Set(),muted:S.muted||false,appeal:""});}
resetState();
const BADGES=[
 {id:"queue",i:"🎟️",n:"Queue Survivor",d:"Waited the whole line",x:"You waited out the whole waiting room without pressing Skip the line."},{id:"skipper",i:"🏃",n:"Line Jumper",d:"Tried to skip the queue",x:"You pressed Skip the line in the waiting room."},
 {id:"first",i:"🩹",n:"First Blood",d:"Your first form error",x:"You hit your first form error, by continuing with empty fields or an unsatisfied rule."},{id:"warrior",i:"⌨️",n:"Keyboard Warrior",d:"Three form errors",x:"You hit three form errors in total."},
 {id:"dodger",i:"🎯",n:"Dodge Veteran",d:"Chased the button 5 times",x:"You chased the Submit button until it had dodged you 5 times."},{id:"lawyer",i:"⚖️",n:"Appeal Lawyer",d:"Won an appeal",x:"You filed an appeal after the committee denied your application."},
 {id:"zen",i:"🧘",n:"Zen Master",d:"Finished with rage under 25",x:"You reached your receipt with a rage score under 25."},{id:"volcano",i:"🌋",n:"Volcano",d:"Finished with rage over 70",x:"You reached your receipt with a rage score over 70."}];
function renderHud(){
  const on=Math.ceil(S.rage/10);
  $$("#meter i").forEach((s,i)=>s.classList.toggle("on",i<on));
  $("#rageNum").textContent=S.rage;
  $$("#shelf span").forEach(b=>b.classList.toggle("got",S.badges.has(b.dataset.id)));
}
function addRage(n){S.rage=Math.min(100,S.rage+n);renderHud();}
function award(id){
  if(S.badges.has(id))return; S.badges.add(id);
  const b=BADGES.find(x=>x.id===id); toast(b.i+" "+b.n+": "+b.d,"badge"); renderHud();
}
/* ---------- passive-aggressive notices ---------- */
const PA={
 idle:["Still there? We were not waiting or anything.","No rush. The committee has simply aged a bit.","Take your time. Time is a social construct, and we are very busy.","We noticed you stopped. We noticed. That is all."],
 next:["Oh, you are moving on. Good for you.","Progress detected. Please do not let it go to your head.","Next step unlocked. We are thrilled. Visibly."],
 back:["Going back? Bold. We respect the commitment to confusion.","Reversing. Like our progress bar. Relatable."],
 err:["Per my last notice, fields are meant to be filled.","Great, another mistake. Love that for us.","No worries. We have all day. (We do not.)","That was a choice."],
 dodge:["The button is just shy. Be understanding.","So close. Almost. We said almost.","It is not avoiding you. It is avoiding your cursor."],
 deny:["Denied. Please do not take it personally. Take it professionally.","We are sorry for your loss of club."],
 skip:["Skipping is allowed. Judging is also allowed.","Wow, in a hurry? Everyone else here is also in a hurry. Quietly."]};
let lastT=0;
function toast(msg,kind="pa"){
  if(kind==="pa"){if(S.muted||Date.now()-lastT<1500)return;lastT=Date.now();}
  const box=$("#toasts"); while(box.children.length>=3)box.firstChild.remove();
  const t=document.createElement("div"); t.className="toast "+kind;
  t.innerHTML="<b>"+(kind==="badge"?"ACHIEVEMENT UNLOCKED":"OFFICIAL NOTICE")+"</b><span>"+esc(msg)+"</span>";
  t.onclick=()=>t.remove(); box.appendChild(t);
  setTimeout(()=>{t.classList.add("out");setTimeout(()=>t.remove(),400)},5200);
}
/* ---------- waiting room ---------- */
const QMSG=["Your position is held by a very patient algorithm.","Someone ahead of you is reading the terms. All of them.","Our server hamster is stretching. Please respect the stretch.","A committee is deciding how to describe your wait.","Your place in line was lightly rearranged. For fairness.","Fun fact: this queue is entirely decorative.","Please do not refresh. We will know. We will do nothing, but we will know.","A man named Gary pressed the wrong button. Again.","We are experiencing unusually normal traffic.","The wait time is being estimated by someone who is estimating."];
const QETA=["3 minutes","4 minutes (revised)","2 minutes, probably","7 minutes (we blinked)"];
let live=false,last=Date.now();
function runQueue(){
  let n=38+Math.floor(Math.random()*14),start=n,mi=0,skips=0;
  const set=()=>{$("#qNum").textContent=n;$("#qFill").style.width=Math.round(100*(start-n)/start)+"%";
    $("#qEta").textContent=n<8?"any second now (legally non-binding)":QETA[mi%QETA.length];};
  $("#qMsg").textContent=QMSG[0]; set();
  const mt=setInterval(()=>{mi++;$("#qMsg").textContent=QMSG[mi%QMSG.length];set();},2300);
  const tick=()=>{
    if(n<=0){clearInterval(mt);return finishQueue();}
    const back=n>12&&Math.random()<.1;
    n=Math.max(0,n+(back?1:-(1+Math.floor(Math.random()*4)))); set(); setTimeout(tick,500);
  };
  $("#qSkip").onclick=()=>{
    S.skipped=true;skips++;award("skipper");addRage(4);n=Math.max(0,n-12);set();toast(R(PA.skip));
    $("#qSkip").textContent=skips>1?"Skip again (it works)":"Skip once more?";
  };
  setTimeout(tick,500);
}
function finishQueue(){
  const q=$("#queue"); q.classList.add("leaving"); $("#app").removeAttribute("inert");
  setTimeout(()=>q.remove(),560); live=true; S.start=Date.now(); last=Date.now();
  if(!S.skipped)award("queue"); toast("You are through. Please do not touch anything.");
}
["pointermove","keydown","pointerdown"].forEach(e=>addEventListener(e,()=>last=Date.now()));
setInterval(()=>{if(live&&Date.now()-last>22000){last=Date.now();addRage(1);toast(R(PA.idle));}},4000);

/* ---------- form data ---------- */
const stepInfo=[["Info","Step 3 of 2"],["Preferences","Step 0 of 2"],["Confirmation","Step 7 of 2"]];
const filledFns=[()=>val("email").trim(),()=>val("name").trim(),()=>val("roll").trim(),()=>val("dob").trim(),()=>val("color"),()=>val("club"),()=>checked("#ints").length,()=>checked("#avs").length,()=>checked("#fAg").length>0];
const S1=["email","name","roll","dob","color"];
const fieldFilled=f=>{const c=f.querySelector("input[type=text],select");if(c)return !!c.value.trim();return f.querySelectorAll("input:checked").length>0;};
const fixedMsgs=["This is not the progress you were looking for.","Almost nowhere!","Backwards is the new forwards.","We are going in the right direction (opposite).","The finish line is behind you.","Nearly un-started.","So close to zero."];

/* ---------- random validation messages ---------- */
const EMPTY={
 email:["No email? Bold. Carrier pigeons are not supported.","This field is emptier than the committee's calendar."],
 name:["We need a name. Even a bad one. Especially a bad one.","Nameless applicants are filed under 'Mysterious'. Not allowed."],
 roll:["A roll number is required. Rolls are optional, numbers are not.","Roll number missing. Check under the sofa."],
 dob:["Your birthday is missing. We cannot throw you a party.","This answer is blank. The form is hurt."],
 color:["Pick a colour. Beige counts as a feeling, not a colour."]};
const GENERIC=["Please enter something. Anything. We are very picky.","Nothing found here. Impressive, in a way.","This field is on strike until further notice."];
const TOP=["Form rejected. Reason: the vibes are off.","Application bounced. Last seen near the wastepaper bin.","Error 418: this form is a teapot, and it is incomplete.","The form looked at your answers and sighed."];
const RULEFAIL=["Rule {n} is not satisfied. It is not angry, just disappointed.","Rule {n} wants a word with you.","Rule {n} has been waiting for you. Patiently. Allegedly."];
const EMAILSOFT=["That does not look like an email. It looks like a wish.","Email detected? Unclear. Hope detected? Yes."];
function oops(n){
  S.errors++;addRage(n);if(S.errors===1)award("first");if(S.errors>=3)award("warrior");
  const c=$("#formCard");c.classList.remove("shake");void c.offsetWidth;c.classList.add("shake");toast(R(PA.err));
}

/* ---------- random rule generator ---------- */
function genRules(){
  const minLen=R([4,5,6,7]),letter=R(["z","q","x"]);
  const nm=()=>val("name").trim();
  const pool=[
   {t:"Your name must contain at least one vowel.",ok:()=>/[aeiou]/i.test(nm()),bad:"CLUB COMMITTEE IS CONFUSED"},
   {t:`Your name must be at least ${minLen} characters long. Spaces count, feelings do not.`,ok:()=>nm().length>=minLen,bad:"NAME DEEMED TOO SHORT BY A TALL COMMITTEE"},
   {t:"Your name must start with a capital letter. Lowercase names are being ignored.",ok:()=>/^[A-Z]/.test(nm()),bad:"NAME IS WHISPERING. NOBODY CAN HEAR"},
   {t:"Your name must not contain digits. Numbers have their own club.",ok:()=>nm().length>0&&!/\d/.test(nm()),bad:"DIGITS DETECTED. NUMBERS UNION NOTIFIED"},
   {t:"The box labelled as a phone number must contain an @ symbol. Do not ask.",ok:()=>val("email").includes("@"),bad:"EMAIL IS MISSING ITS AT"},
   {t:`Your roll number must not contain the letter ${letter.toUpperCase()}. It has a history.`,ok:()=>val("roll").trim().length>0&&!val("roll").toLowerCase().includes(letter),bad:`THE LETTER ${letter.toUpperCase()} IS ON PROBATION`},
   {t:"Your date of birth answer must contain at least one digit.",ok:()=>/\d/.test(val("dob")),bad:"DATE OF BIRTH LOOKS DATELESS"}];
  const random=shuffle(pool).slice(0,2).map((r,i)=>({...r,n:String(i+1)}));
  return [...random,
   {n:"3",h:"THE SUSPICIOUSLY SPECIFIC REQUIREMENT",t:"Applicants must have complained about at least one college event without actually attending it.",
    sub:"The committee considers this an essential qualification. Proof may be demanded at any time. Excuses will not be entertained.",
    ok:()=>$("#agree").checked,bad:"COMPLAINT ON FILE. ATTENDANCE NOT FOUND"},
   {n:"3.1",h:"THE PASSWORD OF LOYALTY",t:"You must agree that the committee's decisions are final, even when the committee has absolutely no idea what it is doing.",
    sub:"Disagreement is permitted. Agreement is mandatory. Both will be recorded.",
    ok:()=>$("#agree2").checked,bad:"LOYALTY NOT YET RECORDED"},
   {n:"4",h:"FRIDAY OR FORFEIT",t:"Your availability MUST include Friday.",
    sub:"Why Friday? Nobody knows. Who decided this? The committee. Can you opt out? Absolutely not.",
    ok:()=>checked("#avs").includes("Fri"),bad:"FRIDAY IS MISSING. THE COMMITTEE NOTICED"},
   {n:"5",h:"THE RESPONSE TIME POLICY",t:"Applicants must respond to all club messages within 60 seconds, regardless of the time or circumstances.",
    sub:"Seen without reply constitutes an official act of betrayal. The committee has screenshots.",
    ok:()=>$("#agree3").checked,bad:"RESPONSE CLOCK STARTED. 60 SECONDS AND COUNTING"}];
}
let rules=genRules(),step=1,dodges=0,dodging=false;

/* ---------- main update ---------- */
function update(){
  $$(".field").forEach(f=>{const d=fieldFilled(f);f.querySelector(".lab").textContent=d?f.dataset.l2:f.dataset.l1;f.querySelector(".hint").textContent=d?f.dataset.h2:f.dataset.h1;});
  $$(".field.bad").forEach(f=>{if(fieldFilled(f)){f.classList.remove("bad");f.querySelector(".err").textContent="";}});
  const em=$("#email").closest(".field").querySelector(".err");
  if(em.dataset.soft&&val("email").includes("@")){em.textContent="";delete em.dataset.soft;}
  const total=filledFns.length,filled=filledFns.filter(f=>!!f()).length;
  const pct=filled===0?100:filled>=total?0:Math.round(95*(total-filled)/(total-1));
  $("#fill").style.width=pct+"%";$("#pct").textContent=pct+"%";
  $("#fill").style.backgroundColor=pct>50?"var(--red)":pct>0?"var(--sun)":"var(--ink)";
  $("#pctNote").textContent=pct===0?"complete (finally, it says 0%)":(filled===0?"complete (we checked)":fixedMsgs[Math.min(filled-1,fixedMsgs.length-1)]);
  const res=rules.map(r=>r.ok()),firstBad=res.indexOf(false);
  $("#rules").innerHTML=rules.map((r,i)=>{
    if(!(firstBad===-1||i<=firstBad))return `<div class="rule lock"><span class="dot">?</span><div>Rule ${r.n}: hidden<small>Complete the previous rule to unlock this one.</small></div></div>`;
    return `<div class="rule ${res[i]?"ok":""}"><span class="dot">${res[i]?"✓":""}</span><div>${r.h?`<b>Rule ${r.n}: ${esc(r.h)}</b><br>${esc(r.t)}<small>${esc(r.sub)}</small>`:`<b>Rule ${r.n}:</b> ${esc(r.t)}`}${res[i]?"":"<small>Not satisfied yet.</small>"}</div></div>`;}).join("");
  $("#cnt").textContent=res.filter(Boolean).length+"/"+rules.length;
  const club=val("club"),name=val("name").trim();
  $("#pClub").textContent=club||"NO CLUB YET";$("#pWho").textContent=name||"Unnamed applicant";
  $("#pAv").textContent=(name[0]||"?").toUpperCase();
  const p=$("#pass");
  if(firstBad===-1){p.className="pass good";$("#pStat").textContent="READY. SUSPICIOUSLY READY.";}
  else{p.className="pass err";$("#pStat").textContent=rules[firstBad].bad;}
  return {res,firstBad};
}
function show(n){
  step=n;["s1","s2","s3"].forEach((id,i)=>$("#"+id).classList.toggle("hide",i+1!==n));
  $("#stepTitle").textContent=stepInfo[n-1][0];$("#stepOf").textContent=stepInfo[n-1][1];
  $("#msg").textContent="";$$(".pill").forEach((p,i)=>p.classList.toggle("on",i+1===n));
  if(n===3)buildStep3();
}
function buildStep3(){
  $("#sum").innerHTML=`<li><b>Name:</b> ${esc(val("name"))}</li><li><b>Club:</b> ${esc(val("club"))}</li><li><b>Interests:</b> ${esc(checked("#ints").join(", "))}</li><li><b>Free on:</b> ${esc(checked("#avs").join(", "))}</li>`;
  dodges=0;placeBtn(true);$("#sub").textContent="Submit";$("#dodgeInfo").textContent="Dodges left: 5";
}
function placeBtn(center){
  const a=$("#arena"),b=$("#sub");
  if(center){b.style.left="50%";b.style.top="80px";return;}
  const x=Math.random()*(a.clientWidth-b.offsetWidth-10)+5,y=Math.random()*(a.clientHeight-b.offsetHeight-10)+5;
  b.style.left=(x+b.offsetWidth/2)+"px";b.style.top=y+"px";
}
const lines=["Nope!","Too slow!","Whoops!","Almost!","Okay okay..."];
function dodge(){
  if(dodges>=5||dodging)return;dodging=true;dodges++;S.dodges++;addRage(7);
  const b=$("#sub");
  if(dodges===3){b.classList.add("gone");setTimeout(()=>{placeBtn();b.classList.remove("gone");dodging=false;},900);}
  else{placeBtn();setTimeout(()=>dodging=false,380);}
  b.textContent=dodges>=5?"Fine. Click me.":lines[dodges-1];
  $("#dodgeInfo").textContent=dodges>=5?"No dodges left. It has given up. Click it.":"Dodges left: "+(5-dodges);
  if(dodges===2)toast(R(PA.dodge));
  if(dodges===5)award("dodger");
}

/* ---------- committee: vote, deny, appeal ---------- */
const DENY=["Handwriting could not be verified (it was typed).","Signature was suspiciously smooth.","Chair dislikes Thursdays. It is Thursday somewhere.","Quorum was a feeling, not a number.","Form was too complete. Raises questions.","Paperclip budget exceeded."];
function reveal(i,y,why){
  const m=$$(".member")[i];m.classList.add(y?"yes":"no");
  m.querySelector(".vote").innerHTML=`<span class="stamp ${y?"yes":"no"}">${y?"Approved":"Denied"}</span><em>${esc(why)}</em>`;
}
function round(n){
  $$(".member").forEach(m=>{m.className="member";m.querySelector(".vote").textContent="Deliberating...";});
  $("#cTitle").textContent=n===1?"The Committee is deliberating":"The Committee is reconsidering";
  $("#verdict").innerHTML="";
  const d=shuffle(DENY),a=S.appeal;
  const v=n===1?[[0,d[0]],[0,d[1]],[1,"I enjoyed watching you chase that button."]]
    :[[1,`Moved by your argument: "${a}"`],[1,"The budget allows one more member. Barely."],[1,"Snacks were mentioned. Approved."]];
  v.forEach((x,i)=>setTimeout(()=>reveal(i,x[0],x[1]),(i+1)*1300));
  setTimeout(()=>{
    if(n===1){addRage(8);toast(R(PA.deny));
      $("#verdict").innerHTML='<div class="stamp big no">Application denied</div><p>Vote: 1 to 2. You may file one appeal. Appeals are free, which is the only free thing here.</p>';
      $("#appealBox").classList.remove("hide");}
    else{$("#verdict").innerHTML='<div class="stamp big yes">Appeal granted 3 to 0</div><p>The committee has agreed to agree. Collect your receipt before it changes its mind.</p>';
      $("#toReceipt").classList.remove("hide");}
  },4*1300);
}
function startCommittee(){
  $("#main").classList.add("hide");$("#committee").classList.remove("hide");window.scrollTo(0,0);
  $("#appealBox").classList.add("hide");$("#toReceipt").classList.add("hide");round(1);
}
$("#appealBtn").onclick=()=>{
  S.appeal=(document.querySelector("input[name=ap]:checked")||{}).value||"I waited in your queue.";
  S.appeals++;addRage(5);award("lawyer");$("#appealBox").classList.add("hide");round(2);
};
$("#toReceipt").onclick=()=>{
  live=false;
  $("#rName").textContent=val("name");$("#rClub").textContent=val("club");
  $("#rid").textContent="#"+Math.floor(100000+Math.random()*900000)+"-ISH";
  $("#rPat").textContent=S.rage<20?"Monk":S.rage<40?"Saint":S.rage<60?"Mortal":S.rage<80?"Barely":"Expired";
  if(S.rage<25)award("zen");if(S.rage>70)award("volcano");
  $("#committee").classList.add("hide");$("#done").classList.remove("hide");window.scrollTo(0,0);
  buildReport();
};

/* ---------- psychological report + share card ---------- */
const ARCH=[
 {max:19,t:"The Zen Bureaucrat",d:"You filled out a form designed to hurt you and kept a calm pulse. The committee is impressed and slightly frightened.",rx:"Keep doing whatever you are doing. Possibly teach it."},
 {max:39,t:"The Polite Negotiator",d:"You sighed only on the inside and argued your case like a tiny, tidy lawyer. Dangerous in meetings.",rx:"One biscuit, one stretch, one firmly worded email."},
 {max:59,t:"The Loud Sigher",d:"Calm on the surface, a spreadsheet of grievances underneath. Your sighs have been logged as evidence.",rx:"A short walk, a glass of water, and a meeting that could have been an email."},
 {max:79,t:"The Boiling Kettle",d:"You held it together right up to the whistle. The button knew exactly what it was doing.",rx:"Two deep breaths and a snack. The button is not personal. (It is a little personal.)"},
 {max:100,t:"The Volcano in a Cardigan",d:"A cosy exterior, a tectonic interior. The committee has issued a mild warning and a very large biscuit.",rx:"Sit down, sip something warm, and forgive the button. It has forgiven you."}];
let REP=null;
const mmss=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
function buildReport(){
  const secs=Math.round((Date.now()-S.start)/1000),r=S.rage;
  let a=ARCH.find(x=>r<=x.max);
  if(S.skipped&&r<70)a={t:"The Line Jumper",d:"You looked at a queue and saw a suggestion. Brave, efficient, and slightly suspicious to everyone behind you.",rx:"Wait for one whole elevator. Just one. We will know."};
  const traits=[["Patience",100-r],["Chaos energy",Math.min(100,S.errors*12+S.dodges*7+(S.skipped?15:0))],["Paperwork tolerance",Math.max(10,100-S.errors*9)],["Snack dependency",60+(val("club").length*13)%40]];
  REP={a,r,secs,traits,id:$("#rid").textContent,club:val("club")};
  $("#rpTitle").innerHTML="<span>"+esc(a.t)+"</span>";$("#rpDesc").textContent=a.d;$("#rpRx").textContent="Prescription: "+a.rx;
  $("#stats").innerHTML=[["Rage score",r+"/100"],["Time on form",mmss(secs)],["Dodges",S.dodges],["Form errors",S.errors],["Appeals",S.appeals],["Queue",S.skipped?"Skipped":"Endured"]].map(x=>`<div class="stat"><b>${x[1]}</b>${x[0]}</div>`).join("");
  $("#traits").innerHTML=traits.map(t=>`<div class="trait"><span>${t[0]}</span><div class="tb"><i data-w="${t[1]}"></i></div><b>${t[1]}</b></div>`).join("");
  setTimeout(()=>$$("#traits i").forEach(i=>i.style.width=i.dataset.w+"%"),80);
  const got=BADGES.filter(b=>S.badges.has(b.id));
  $("#earned").innerHTML=got.map(b=>`<div><span>${b.i} ${esc(b.n)}</span><small>${esc(b.x)}</small></div>`).join("")||"<span>No badges. Suspiciously well behaved.</span>";
  drawCard(got);
}
function wrap(c,text,x,y,w,lh){let line="";for(const word of text.split(" ")){const t=line?line+" "+word:word;if(c.measureText(t).width>w&&line){c.fillText(line,x,y);line=word;y+=lh;}else line=t;}c.fillText(line,x,y);return y+lh;}
async function drawCard(got){
  const F="'Archivo Black',Impact,'Arial Black',sans-serif",M="'Space Mono','Courier New',monospace";
  if(document.fonts&&document.fonts.load){try{await Promise.all([document.fonts.load("100px 'Archivo Black'"),document.fonts.load("20px 'Space Mono'")]);}catch(e){}}
  const cv=$("#card"),c=cv.getContext("2d"),W=1080,H=1350;
  c.fillStyle="#f3f0e6";c.fillRect(0,0,W,H);
  c.fillStyle="#b0141e";c.fillRect(0,0,W,170);
  c.fillStyle="#fff";c.font="46px "+F;c.fillText("BUREAU OF CLUB AFFAIRS",60,82);
  c.font="700 28px "+M;c.fillText("PSYCHOLOGICAL REPORT  FORM 27-B",60,130);
  c.fillStyle="#ffd21f";c.fillRect(60,215,300,52);c.fillStyle="#0c0c0c";c.font="700 28px "+M;c.fillText("YOUR TYPE IS:",78,251);
  c.font="112px "+F;let y=wrap(c,REP.a.t.toUpperCase(),60,395,960,112);
  c.fillStyle="#b0141e";c.font="230px "+F;c.fillText(String(REP.r),60,y+190);
  const nw=c.measureText(String(REP.r)).width;c.fillStyle="#0c0c0c";c.font="48px "+F;c.fillText("/100 RAGE",60+nw+20,y+190);
  const by=y+235;for(let i=0;i<10;i++){c.fillStyle=i<Math.ceil(REP.r/10)?(i>=8?"#8a0d15":i>=5?"#b0141e":"#ffd21f"):"#fff";c.fillRect(60+i*96,by,86,56);c.strokeStyle="#0c0c0c";c.lineWidth=5;c.strokeRect(60+i*96,by,86,56);}
  const sy=by+110;[["DODGES",S.dodges],["ERRORS",S.errors],["APPEALS",S.appeals]].forEach((s,i)=>{const x=60+i*330;c.fillStyle="#fff";c.fillRect(x,sy,300,130);c.strokeRect(x,sy,300,130);c.fillStyle="#0c0c0c";c.font="64px "+F;c.fillText(String(s[1]),x+22,sy+72);c.font="700 24px "+M;c.fillText(s[0],x+22,sy+110);});
  c.font="56px "+F;c.fillText(got.map(b=>b.i).join(" ")||"No badges",60,sy+215);
  c.font="700 30px "+M;c.fillText("CLUB: "+REP.club.toUpperCase(),60,sy+275);
  c.save();c.translate(800,H-170);c.rotate(-.17);c.strokeStyle="#b0141e";c.fillStyle="#b0141e";c.lineWidth=6;c.strokeRect(-210,-48,420,96);c.lineWidth=2;c.strokeRect(-200,-38,400,76);c.font="38px "+F;c.textAlign="center";c.fillText("APPROVED (PROBABLY)",0,14);c.restore();
  c.fillStyle="#0c0c0c";c.font="700 22px "+M;c.fillText("Demo portal. Nothing stored. Not a real diagnosis. "+REP.id,60,H-50);
  c.lineWidth=14;c.strokeStyle="#0c0c0c";c.strokeRect(7,7,W-14,H-14);
}
const shareText=()=>`I got "${REP.a.t}" on the Never-Ending Club Registration Portal. Rage score: ${REP.r}/100. Dodges: ${S.dodges}. Can you beat that? (Demo only, nothing stored.)`;
function cardBlob(){return new Promise(r=>$("#card").toBlob(r,"image/png"));}
$("#dl").onclick=async()=>{const b=await cardBlob();const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download="club-report.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);};
$("#cp").onclick=async()=>{
  try{await navigator.clipboard.writeText(shareText());}catch(e){const t=document.createElement("textarea");t.value=shareText();document.body.appendChild(t);t.select();try{document.execCommand("copy");}catch(_){}t.remove();}
  $("#cp").textContent="Copied!";setTimeout(()=>$("#cp").textContent="Copy text",1800);
};
if(navigator.share){$("#sh").classList.remove("hide");$("#sh").onclick=async()=>{try{const b=await cardBlob(),f=new File([b],"club-report.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],text:shareText()});else await navigator.share({text:shareText()});}catch(e){}};}

/* ---------- wiring ---------- */
$$(".field").forEach(f=>{const e=document.createElement("div");e.className="err";f.appendChild(e);});
const sub=$("#sub");
sub.addEventListener("pointerenter",dodge);
sub.addEventListener("pointerdown",e=>{if(dodges<5){e.preventDefault();dodge();}});
sub.addEventListener("click",e=>{if(dodges<5){e.preventDefault();return;}startCommittee();});
$("#n1").onclick=()=>{
  const miss=S1.filter((id,i)=>!filledFns[i]());
  if(miss.length){
    miss.forEach(id=>{const f=$("#"+id).closest(".field");f.classList.add("bad");f.querySelector(".err").textContent=R(EMPTY[id]||GENERIC);});
    $("#msg").textContent=R(TOP)+" ("+miss.length+" field"+(miss.length>1?"s":"")+" still empty.)";oops(6);return;
  }
  toast(R(PA.next));show(2);
};
$("#n2").onclick=()=>{
  const {firstBad}=update();
  if(firstBad!==-1){$("#msg").textContent=R(RULEFAIL).replace("{n}",rules[firstBad].n);oops(5);return;}
  toast(R(PA.next));show(3);
};
$("#b2").onclick=()=>{addRage(1);toast(R(PA.back));show(1);};
$("#b3").onclick=()=>{addRage(1);toast(R(PA.back));show(2);};
$("#email").addEventListener("change",()=>{
  const v=val("email").trim(),e=$("#email").closest(".field").querySelector(".err");
  if(v&&!v.includes("@")){e.textContent=R(EMAILSOFT);e.dataset.soft="1";}
});
$("#mute").onclick=()=>{S.muted=!S.muted;$("#mute").setAttribute("aria-pressed",S.muted);$("#mute").textContent=S.muted?"Notices: OFF":"Notices: ON";};
$("#again").onclick=()=>{
  resetState();rules=genRules();live=true;last=Date.now();
  $$("input[type=text]").forEach(i=>i.value="");$$("select").forEach(s=>s.selectedIndex=0);
  $$("input[type=checkbox]").forEach(c=>c.checked=false);$$(".field").forEach(f=>{f.classList.remove("bad");f.querySelector(".err").textContent="";});
  $("#done").classList.add("hide");$("#main").classList.remove("hide");show(1);update();renderHud();
  toast("A fresh set of rules has been generated. You are welcome.");
};
$("#shelf").innerHTML=BADGES.map(b=>`<span data-id="${b.id}" title="${esc(b.n)}: ${esc(b.d)}" role="img" aria-label="${esc(b.n)}">${b.i}</span>`).join("");
document.addEventListener("input",update);document.addEventListener("change",update);
show(1);update();renderHud();runQueue();
