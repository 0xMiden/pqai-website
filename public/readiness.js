{
// Reading list: t title, s source, u url
const L={
nist:{t:"What is post-quantum cryptography?",s:"NIST",u:"https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography"},
ir8547:{t:"NIST's final transition plan",s:"NIST",u:"https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf"},
dec:{t:"What happened in December 2026, and what it means",s:"QuantaShield",u:"https://quantashield.org/pqc/december-2026-announcements/"},
nistdec:{t:"NIST urges a faster shift after new AI research",s:"NIST",u:"https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security"},
agile:{t:"Crypto-agility and FINMA's mid-2027 expectations",s:"Deloitte",u:"https://www.deloitte.com/ch/en/services/consulting/perspectives/post-quantum-readiness-for-swiss-financial-institutions.html"},
aws:{t:"Post-quantum signatures in AWS KMS",s:"AWS",u:"https://aws.amazon.com/blogs/security/how-to-create-post-quantum-signatures-using-aws-kms-and-ml-dsa"},
gcp:{t:"Quantum-safe signatures in Google Cloud KMS",s:"Google Cloud",u:"https://cloud.google.com/blog/products/identity-security/future-proofing-data-integrity-quantum-safe-digital-signatures-in-cloud-kms"},
falcon:{t:"Where Falcon (FN-DSA) stands",s:"Encryption Consulting",u:"https://www.encryptionconsulting.com/education-center/fn-dsa-fips-206/"},
banks:{t:"What regulators expect from banks now",s:"Elevate",u:"https://elevateconsult.com/insights/quantum-readiness-for-banks/"},
sama:{t:"SAMA's quantum circular and inventory deadline",s:"SAMA",u:"https://rulebook.sama.gov.sa/en/enhancement-operational-resilience-address-quantum-computing-risks"},
mas:{t:"MAS consultation on quantum-safe migration timelines",s:"Monetary Authority of Singapore",u:"https://www.mas.gov.sg/publications/consultations/2026/consultation-paper-on-quantum-safe-migration-guidance-and-timelines-for-the-financial-sector"},
miden:{t:"Miden's post-quantum and post-AI roadmap",s:"Miden",u:"https://www.miden.xyz/blog/miden-pqai-roadmap"}
};
// One question per area. a/b: gradient colours. o: options worth 0, 1, 2 points. r: reaction per option.
// l: the quick fact. m: its "read more" link. cta: optional offer. fix/fm: the step (and link) shown when the answer is below 2.
const Q=[
{area:"Visibility",a:"#d9551b",b:"#f3c9a0",t:"Do you know where your organization uses encryption keys?",h:"Payments, apps, cards, internal systems and supplier software.",o:["Not really","For some systems","Yes, we keep a full list"],r:["Honest answer. Most teams say the same.","A good start.","That puts you ahead of most banks."],l:"Keys hide in more places than people expect. A full list, called a <b>cryptographic inventory</b>, is step one: you can't replace what you can't find.",m:"sama",fix:"List where your organization uses encryption keys, starting with payments and customer data.",fm:"sama"},
{area:"Exposure",a:"#6b2a55",b:"#d9b3c8",t:"Could someone copy your encrypted data today and read it in ten years?",h:"Client records, contracts, messages between banks.",o:["Never thought about it","Possibly, we're looking into it","We know which data is at risk"],r:["You're not alone. This one surprises people.","Good instinct to look.","Exactly the right question to have answered."],l:"It's called <b>harvest now, decrypt later</b>: encrypted data copied today can be decrypted once quantum computers arrive. Anything that must stay secret for years is already at risk.",m:"nist",cta:"Want to know which of your data is most exposed? We can walk through it with your team.",fix:"Identify data that must stay secret for ten years or more, and protect it first.",fm:"nist"},
{area:"Agility",a:"#25386e",b:"#b4c1e0",t:"If a stronger algorithm came out tomorrow, could you switch easily?",h:"Could your systems change their cryptography without being rebuilt?",o:["We'd have to rebuild","Some systems could","Yes, with a settings change"],r:["Very common.","A solid base.","Rare and valuable."],l:"This is called <b>crypto-agility</b>. In December 2026, researchers testing new AI models found weaknesses in some of today's cryptography, so being able to switch quickly matters more than ever.",m:"dec",fix:"Make crypto-agility a requirement for new systems, and run one small pilot with the new standards.",fm:"agile"},
{area:"Vendors",a:"#c9741f",b:"#f6d9b0",t:"Have your key suppliers told you when they'll support post-quantum cryptography?",h:"Security hardware, cloud, core banking, custody and card providers.",o:["We haven't asked","Some have","All the critical ones have"],r:["Easy to fix. It starts with one email.","Chase the rest.","Now hold them to those dates."],l:"Suppliers set much of your timeline. The big clouds already offer the new standards, but many specialist suppliers don't have a date yet.",m:"gcp",cta:"Not sure what to ask your suppliers? We can share the questions we ask our own.",fix:"Send every critical vendor one question: what's your dated post-quantum plan?",fm:"aws"},
{area:"Governance",a:"#5f7f88",b:"#d3e0e3",t:"Is someone in charge of this, with a deadline?",h:"A named owner, a budget and a date to be done.",o:["Not yet","An owner, but no date","An owner, a budget and a date"],r:["That's the first thing to change.","Dates turn a plan into a project.","That's what moving looks like."],l:"NIST plans to retire today's public-key algorithms after 2030 and ban them after 2035, and says a faster schedule is coming. Some regulators, like Saudi Arabia's SAMA, already have deadlines for banks.",m:"mas",fix:"Name an owner, brief the board and put dates on the plan, working back from 2030 and 2035.",fm:"ir8547"}
];
const TIERS=[
{min:0,name:"Quantum curious",a:"#d9551b",b:"#f3c9a0",line:"You're at the start, like most institutions. The good news: the first steps are cheap, clear and don't need a big budget.",reads:["nist","dec","banks"]},
{min:4,name:"Getting there",a:"#6b2a55",b:"#d9b3c8",line:"The foundations are moving. A few gaps will decide how fast you can go, and they're usually vendors and dates.",reads:["ir8547","mas","gcp"]},
{min:8,name:"Ahead of the curve",a:"#3f6e3c",b:"#c6d9bb",line:"You're further along than most institutions. Keep the dates real, the vendors honest and the plan ready to move faster.",reads:["nistdec","falcon","miden"]}
];
// One more question after the scored five. It never changes the score: it picks the offer on the results page.
const ONCHAIN={t:"Is your institution working on anything onchain?",h:"Tokenized assets, stablecoins, payments or settlement.",o:["Not on our agenda","We're exploring it","Yes, building or live"]};
// Addresses of the two one-page documents. While one is empty its offer falls back to the roadmap post, so nobody meets a dead link.
const ONE_PAGER_URL="",ROADMAP_PAGE_URL="";
// Offer per onchain answer. h heading, p text, b button, u link. No u: the button opens the contact form.
const OFFERS=[
{h:"Miden in one page",p:"What Miden is, who it is for and what is live today, on a single page.",b:"Get the one-pager",u:ONE_PAGER_URL},
{h:"See what's live and what's next",p:"Our roadmap shows what is post-quantum on Miden today and what comes next.",b:"Read the roadmap",u:ROADMAP_PAGE_URL||L.miden.u},
{h:"Talk to the Miden team",p:"Tell us what you are building and we'll show you how it would run privately on Miden.",b:"Book a call"}
];
const offer=k=>k===0&&!OFFERS[0].u?OFFERS[1]:OFFERS[k];
// Key dates for the report: when, title, text, source. Copied from the guide's timeline (a test keeps them identical).
const DATES=[
["Dec 31, 2026","First bank deadline","Saudi Arabia's central bank wants banks, finance and payment firms to have procedures for listing all their cryptographic assets by the end of 2026, and a full risk assessment by March 2027.","https://rulebook.sama.gov.sa/en/enhancement-operational-resilience-address-quantum-computing-risks"],
["2030","Old algorithms phased out","Under NIST's plan, today's public-key algorithms are phased out after 2030. Singapore's central bank has proposed that financial institutions move their critical systems by the end of 2030.","https://www.mas.gov.sg/publications/consultations/2026/consultation-paper-on-quantum-safe-migration-guidance-and-timelines-for-the-financial-sector"],
["2035","Old algorithms banned","NIST bans today's public-key algorithms after 2035. Because migration takes years, the work has to start well before.","https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf"]
];
const score=ans=>ans.reduce((s,v)=>s+v,0);
const tier=pts=>TIERS.findLast(t=>pts>=t.min);
// Self-check: tier boundaries over the 0..10 point range.
console.assert(tier(0).name==="Quantum curious"&&tier(3).name==="Quantum curious"&&tier(4).name==="Getting there"&&tier(7).name==="Getting there"&&tier(8).name==="Ahead of the curve"&&tier(10).name==="Ahead of the curve"&&score([2,1,0,2,1])===6,"readiness scoring is broken");

let i=-1,ans=[],onchain,wait=0,company="";
const app=document.getElementById("app"),dlg=document.getElementById("pop"),meter=document.getElementById("meter");
const $=id=>document.getElementById(id);
const ext=(k,cls="")=>`<a ${cls&&`class="${cls}"`} href="${L[k].u}" target="_blank" rel="noopener">`;
meter.innerHTML=Q.map(()=>"<i></i>").join("");
const setProg=()=>[...meter.children].forEach((m,k)=>m.classList.toggle("on",ans[k]!==undefined));
const colors=c=>{document.documentElement.style.setProperty("--a",c.a);document.documentElement.style.setProperty("--b",c.b)};
// Decorative line drawing, seeded so each screen keeps its own pattern.
function lines(seed){let s=seed*9301+49297,out="";const r=()=>(s=s*16807%2147483647)/2147483647;
for(let k=0;k<5;k++){const x=20+r()*60,y=15+r()*55,rad=8+r()*22;out+=`<circle cx="${x}%" cy="${y}%" r="${rad}%" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1" stroke-dasharray="${k%2?"3 5":"0"}"/>`}
for(let k=0;k<4;k++){const y=20+k*18+r()*6;out+=`<line x1="8%" y1="${y}%" x2="92%" y2="${y+r()*10-5}%" stroke="rgba(255,255,255,.4)" stroke-width="1" stroke-dasharray="2 6"/>`}
return out+`<rect x="70%" y="12%" width="16%" height="14%" fill="none" stroke="rgba(255,255,255,.6)" stroke-dasharray="2 4"/>`}

function intro(){
i=-1;ans=[];onchain=undefined;setProg();colors(Q[0]);
app.innerHTML=`<section class="scr">
<div class="art"><svg aria-hidden="true">${lines(3)}</svg><div class="n">Q</div><div class="ar">Quantum readiness review</div></div>
<div class="body">
<h1>Is your institution <span class="hl nb">quantum-ready?</span></h1>
<p class="help">Six quick questions, about a minute. After each one, a short tip explains what it means. Updated December 2026.</p>
<p class="primer"><b>In short:</b> quantum computers are expected to break the public-key cryptography that protects banking today. Post-quantum standards exist, and migrating takes years, so institutions are starting now.</p>
<div><button class="go" id="start" type="button">Let's go <small class="kb">press Enter ↵</small></button></div>
</div></section>`;
$("start").onclick=()=>{i=0;question()};$("start").focus();
}
function question(){
const q=Q[i];colors(q);setProg();
app.innerHTML=`<section class="scr">
<div class="art"><svg aria-hidden="true">${lines(i+5)}</svg><div class="n">${String(i+1).padStart(2,"0")}</div><div class="ar">${q.area}</div></div>
<div class="body">
<h2 id="qt">${q.t}</h2>
<p class="help">${q.h}</p>
<div class="opts" role="group" aria-labelledby="qt">${q.o.map((o,v)=>`<button class="opt${ans[i]===v?" sel":""}" type="button"><kbd>${"ABC"[v]}</kbd><span>${o}</span></button>`).join("")}</div>
<p class="hint">Question ${i+1} of ${Q.length+1}<span class="kb"> · press A, B or C</span>${i>0?` · <a href="#" id="prev">Go back</a>`:""}</p>
</div></section>`;
const opts=[...app.querySelectorAll(".opt")];
opts.forEach((b,v)=>b.onclick=()=>pick(v));
if(i>0)$("prev").onclick=e=>{e.preventDefault();back()};
opts[0].focus();
}
function back(){if(i>0&&i<=Q.length&&!dlg.open&&!wait){i--;question()}}
function pick(v){
if(dlg.open||wait)return;
ans[i]=v;setProg();
app.querySelectorAll(".opt").forEach((b,k)=>b.classList.toggle("sel",k===v));
wait=setTimeout(()=>{wait=0;pop()},260);
}
function pop(){
const q=Q[i];
dlg.innerHTML=`<div class="band"><span>${q.cta?"Quick fact · and an offer":"Quick fact"}</span></div>
<div class="in">
<p class="react" id="pr">${q.r[ans[i]]}</p>
<p class="learn">${q.l}</p>
${ext(q.m,"more")}Read more: ${L[q.m].t} ↗</a>
${q.cta?`<p class="offer">${q.cta}</p>`:""}
<form method="dialog" class="pa"><button class="go" autofocus>Next question</button>${q.cta?`<a href="mailto:${CONTACT_EMAIL}" data-contact>Talk to us</a>`:""}</form>
</div>`;
dlg.showModal();
}
// Any way of closing the tip (button, Enter, Escape, click outside) moves on.
dlg.addEventListener("close",()=>{if(i<Q.length-1){i++;question()}else extra()});
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});

// The unscored question. i sits at Q.length while it shows, one past the last scored question.
function extra(){
i=Q.length;setProg();
app.innerHTML=`<section class="scr">
<div class="art"><svg aria-hidden="true">${lines(11)}</svg><div class="n">+1</div><div class="ar">About you</div></div>
<div class="body">
<h2 id="qt">${ONCHAIN.t}</h2>
<p class="help">${ONCHAIN.h} This one doesn't change your score.</p>
<div class="opts" role="group" aria-labelledby="qt">${ONCHAIN.o.map((o,v)=>`<button class="opt${onchain===v?" sel":""}" type="button"><kbd>${"ABC"[v]}</kbd><span>${o}</span></button>`).join("")}</div>
<p class="hint">Question ${Q.length+1} of ${Q.length+1}<span class="kb"> · press A, B or C</span> · <a href="#" id="prev">Go back</a></p>
</div></section>`;
const opts=[...app.querySelectorAll(".opt")];
opts.forEach((b,v)=>b.onclick=()=>pickExtra(v));
$("prev").onclick=e=>{e.preventDefault();back()};
opts[0].focus();
}
function pickExtra(v){
if(wait)return;
onchain=v;
app.querySelectorAll(".opt").forEach((b,k)=>b.classList.toggle("sel",k===v));
wait=setTimeout(()=>{wait=0;if(BREVO.results)gate();else results()},260);
}
// Email step before the results. A failed save never blocks the results.
function gate(){
i=Q.length+1;setProg();
const pts=score(ans),T=tier(pts);colors(T);
app.innerHTML=`<section class="scr">
<div class="art"><svg aria-hidden="true">${lines(42)}</svg><div class="n" style="filter:blur(10px)">${pts*10}</div><div class="ar">Your result is ready</div></div>
<div class="body">
<p class="help" style="margin:0 0 8px">You're in the <b style="color:var(--a)">${T.name}</b> group.</p>
<h2>Enter your work email to see your results</h2>
<p class="help">Your score, how you did in each area, the three steps to start with, and reading picked for your level.</p>
<form class="gate" id="gf">
<div class="two"><div><label for="fn">First name</label><input id="fn" name="FIRSTNAME" type="text" maxlength="200" autocomplete="given-name" required></div><div><label for="ln">Last name</label><input id="ln" name="LASTNAME" type="text" maxlength="200" autocomplete="family-name" required></div></div>
<label for="em">Work email</label><input id="em" name="EMAIL" type="email" maxlength="200" autocomplete="email" placeholder="name@yourbank.com" required>
<div class="two"><div><label for="co">Company</label><input id="co" name="COMPANY" type="text" maxlength="200" autocomplete="organization" required></div><div><label for="ro">Role <span>optional</span></label><input id="ro" name="ROLE" type="text" maxlength="200" autocomplete="organization-title"></div></div>
<label class="chk"><input name="OPT_IN" value="1" type="checkbox" required> I agree that Miden can contact me about post-quantum readiness. I can unsubscribe anytime. <a href="https://www.miden.xyz/privacy" target="_blank" rel="noopener">Privacy policy</a></label>
<button class="go">Show my results ›</button>
</form>
</div></section>`;
const f=$("gf");$("fn").focus();
f.onsubmit=async e=>{e.preventDefault();f.querySelector(".go").disabled=true;company=f.elements.COMPANY.value.trim();
try{await brevoSend("results",{...Object.fromEntries(new FormData(f)),READINESS_SCORE:pts*10,READINESS_TIER:T.name,SOURCE:"Readiness check",ONCHAIN_BUILDING_STATUS:ONCHAIN.o[onchain]})}catch{}
results()};
}
function results(){
i=Q.length+1;setProg();
const pts=score(ans),pct=pts*10,T=tier(pts),O=offer(onchain);colors(T);
const steps=Q.map((q,k)=>({q,v:ans[k]})).filter(x=>x.v<2).sort((x,y)=>x.v-y.v).slice(0,3).map(x=>({s:x.q.fix,m:x.q.fm}));
const shown=steps.length?steps:[{s:"Keep your inventory current, review vendor dates every quarter, and be ready for NIST's faster schedule.",m:"nistdec"}];
app.innerHTML=`<section class="res">
<div class="rhero"><svg aria-hidden="true">${lines(42)}</svg>
<div class="rh">
<div><p class="k">Your result</p><h1 id="rt" tabindex="-1">${T.name}</h1><p>${T.line}</p></div>
<div class="score" role="img" aria-label="Score ${pct} out of 100"><div class="sc"><b>${pct}</b><span>out of 100</span></div>${ans.map(v=>`<i class="${["","h","f"][v]}"></i>`).join("")}<small>One dot per question: full, half or empty.</small></div>
</div></div>
<div class="rbody">
<div>
<h2>How you scored by area</h2>
<div class="bars">${Q.map((q,k)=>`<div class="brow"><span>${q.area}</span><div class="track"><div class="fill" style="width:0;background:${q.a}" data-w="${ans[k]*50}"></div></div><em>${ans[k]*50}%</em></div>`).join("")}</div>
<h2>${steps.length?"Where to start":"Keep it going"}</h2>
<div class="steps">${shown.map(x=>`<div class="step"><p>${x.s}</p>${ext(x.m)}${L[x.m].t} ↗</a></div>`).join("")}</div>
</div>
<aside class="side">
<div class="offer2"><h3>${O.h}</h3><p>${O.p}</p>${O.u?`<a class="go" href="${O.u}" target="_blank" rel="noopener">${O.b} ›</a>`:`<a class="go" href="mailto:${CONTACT_EMAIL}" data-contact>${O.b} ›</a>`}</div>
<div class="reads"><h3>Read next</h3>${T.reads.map(k=>`${ext(k)}${L[k].t} ↗<span>${L[k].s}</span></a>`).join("")}</div>
<div class="ea"><button id="pdf" type="button">Download my report (PDF)</button><button id="again" type="button">Start over</button><span id="pdfmsg" role="status"></span></div>
</aside>
</div></section>`;
window.scrollTo(0,0);$("rt").focus({preventScroll:true});
requestAnimationFrame(()=>app.querySelectorAll(".fill").forEach(f=>f.style.width=f.dataset.w+"%"));
$("again").onclick=intro;
// The tips carry <b> tags for the page; the report wants their text only. A template parses them without running anything.
const plain=h=>Object.assign(document.createElement("template"),{innerHTML:h}).content.textContent;
$("pdf").onclick=async()=>{const m=$("pdfmsg");m.textContent="Preparing…";
try{const r=await fetch("fonts/BlotSans-Medium.ttf");if(!r.ok)throw 0;
const pdf=reportPdf({date:new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),company,tier:T.name,color:T.a,line:T.line,pct,
areas:Q.map((q,k)=>({area:q.area,color:q.a,q:q.t,a:q.o[ans[k]],v:ans[k],tip:plain(q.l),more:L[q.m]})),
steps:Q.map((q,k)=>({q,v:ans[k]})).filter(x=>x.v<2).sort((x,y)=>x.v-y.v).map(x=>({s:x.q.fix,link:L[x.q.fm]})),
dates:DATES.map(([when,title,text,u])=>({when,title,text,u})),reads:T.reads.map(k=>L[k]),offer:O,email:CONTACT_EMAIL},new Uint8Array(await r.arrayBuffer()));
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([pdf],{type:"application/pdf"}));a.download="quantum-readiness-report-by-miden.pdf";a.click();m.textContent=""}
catch{m.textContent="That didn't work. Please try again."}};
}
document.addEventListener("keydown",e=>{
if(e.metaKey||e.ctrlKey||e.altKey||dlg.open)return;
if(i===-1&&e.key==="Enter"&&document.activeElement===document.body){e.preventDefault();$("start").click();return}
if(i>=0&&i<=Q.length){const m={a:0,b:1,c:2}[e.key.toLowerCase()];if(m!==undefined){e.preventDefault();i<Q.length?pick(m):pickExtra(m)}else if(e.key==="Backspace"){e.preventDefault();back()}}
});
intro();
}
