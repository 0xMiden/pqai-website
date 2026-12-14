{
const $=id=>document.getElementById(id);

// Factoring demo: a real-size public number (617 digits, like an RSA-2048 key) made for this page from two primes.
const P=168897775650666163153437686222184867690842472330179098220626172547531915825964390897879791269321697507347083221664714755854016601686453867339397686497458588597189879335883257711744905242347788112767787497576205289546343042223881251063814790691914768975225542590584664520382252346974408978367804772212094302153n,
Q=164328915901519321847721370510503082492522785879103017204669065986637118921116955512108296552779101271545311888961565655088309050977878206019891243068252623483798637139101104991520522680371778469184973765880537932525514686456636397756838126982435730572129858854218306685732129197069117791490940825252425546861n;
$("num").textContent=P*Q;
$("normal").onclick=()=>{$("tn").style.transition="width 3s linear";$("tn").style.width="3%";$("rn").textContent="Still trying… with the best publicly known methods, this would take far longer than a lifetime."};
$("quantum").onclick=()=>{$("tq").style.transition="width 1.6s ease";$("tq").style.width="100%";$("rq").textContent="Working…";setTimeout(()=>{$("rq").textContent=`Found: ${P} × ${Q}`},1700)};

// Mosca's rule: secrecy years + switching years, compared with arrival years.
const upd=()=>{
const a=+$("s1").value,b=+$("s2").value,c=+$("s3").value,need=a+b,vd=$("vd"),bad=need>c;
$("o1").textContent=a+" years";$("o2").textContent=b+" years";$("o3").textContent=c+" years";
vd.className="verdict "+(bad?"bad":"ok");
vd.innerHTML=bad
?`<b>Already at risk</b>${a} years of secrecy plus ${b} years to migrate is ${need} years. A quantum computer in ${c} years would arrive first, so data copied today could be decrypted while it still matters.`
:`<b>Some room, for now</b>Secrecy plus migration takes ${need} years, under the ${c} years you picked. The arrival date is a guess, so the margin could shrink.`};
["s1","s2","s3"].forEach(k=>$(k).addEventListener("input",upd));upd();

// Timeline
const T=[["2024","Post-quantum standards published","NIST, the US standards body, published the first official post-quantum standards. They're ready to use today.","https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography"],
["Oct 2026","The plan gets dates","NIST's final plan phases out today's public-key algorithms after 2030 and bans them after 2035, at every key size.","https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf"],
["Dec 2026","Calls to move faster","US security agencies urged a faster migration. NIST said it remains confident in its new standards and that a faster timetable is coming. Anthropic and OpenAI then said their researchers, while testing new AI models, found weaknesses in some of today's cryptography.","https://www.anthropic.com/news/joint-statement-cryptography"],
["Dec 31, 2026","First bank deadline","Saudi Arabia's central bank wants banks, finance and payment firms to have procedures for listing all their cryptographic assets by the end of 2026, and a full risk assessment by March 2027.","https://rulebook.sama.gov.sa/en/enhancement-operational-resilience-address-quantum-computing-risks"],
["2030","Old algorithms phased out","Under NIST's plan, today's public-key algorithms are phased out after 2030. Singapore's central bank has proposed that financial institutions move their critical systems by the end of 2030.","https://www.mas.gov.sg/publications/consultations/2026/consultation-paper-on-quantum-safe-migration-guidance-and-timelines-for-the-financial-sector"],
["2035","Old algorithms banned","NIST bans today's public-key algorithms after 2035. Because migration takes years, the work has to start well before.","https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf"]];
$("dots").innerHTML=T.map(t=>`<button class="dot" type="button" role="tab"><i></i>${t[0]}</button>`).join("");
const dots=[...$("dots").children];
const showT=k=>{dots.forEach((d,j)=>d.setAttribute("aria-selected",j===k));$("panel").innerHTML=`<h3>${T[k][1]}</h3><p>${T[k][2]}</p><a href="${T[k][3]}" target="_blank" rel="noopener">Source ↗</a>`};
dots.forEach((d,k)=>d.onclick=()=>showT(k));showT(2);

// Public chain vs private Miden account
const N={pub:"On many public chains, these are permanent and visible to anyone.",mid:"With a private Miden account, the network checks a proof instead of the details."};
const showC=k=>{const hid=k==="mid";$("pub").setAttribute("aria-pressed",!hid);$("mid").setAttribute("aria-pressed",hid);$("see").classList.toggle("hid",hid);$("see").querySelectorAll("em").forEach(e=>e.textContent=hid?"Hidden":"Visible");$("cnote").textContent=N[k]};
$("pub").onclick=()=>showC("pub");$("mid").onclick=()=>showC("mid");showC("pub");
}
