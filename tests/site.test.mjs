// Run with: node --test
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync,existsSync,readdirSync} from "node:fs";
import {checkPrimeSync} from "node:crypto";

const pub=new URL("../public/",import.meta.url);
const read=f=>readFileSync(new URL(f,pub),"utf8");

// Loads forms.js with a stand-in for the browser and for Brevo's reply.
function loadForms(reply){
const calls=[];
const ctx=vm.createContext({FormData,document:{addEventListener(){}},
fetch:async(url,o)=>{calls.push({url,fields:Object.fromEntries(o.body)});return {json:async()=>reply}}});
vm.runInContext(read("forms.js"),ctx);
vm.runInContext('BREVO.contact="https://brevo.test/c"',ctx);
return {ctx,calls};
}

test("brevoSend posts the fields the way Brevo's embed does",async()=>{
const {ctx,calls}=loadForms({success:true});
await ctx.brevoSend("contact",{EMAIL:"a@b.co",MESSAGE:"hi"});
assert.equal(calls[0].url,"https://brevo.test/c?isAjax=1");
assert.deepEqual(calls[0].fields,{EMAIL:"a@b.co",MESSAGE:"hi",email_address_check:"",locale:"en"});
});

test("brevoSend throws when Brevo does not confirm",async()=>{
const {ctx}=loadForms({success:false});
await assert.rejects(ctx.brevoSend("contact",{EMAIL:"a@b.co"}));
});

test("both forms point at two different Brevo forms",()=>{
const [,contact,results]=read("forms.js").match(/const BREVO=\{\s*contact:"([^"]*)",\s*results:"([^"]*)"\s*\};/);
for(const u of [contact,results])assert.match(u,/^https:\/\/68670707\.sibforms\.com\/serve\/[\w-]+==$/);
assert.notEqual(contact,results);
});

test("the quiz email step only promises what happens: results on screen",()=>{
const js=read("readiness.js");
assert.doesNotMatch(js,/send your (full )?results/i);
assert.match(js,/<h2>Enter your work email to see your results<\/h2>/);
});

test("every local file the pages point to exists",()=>{
for(const page of ["index.html","readiness.html","styles.css"]){
const refs=[...read(page).matchAll(/(?:src|href)="([^"#:]+)"|url\(([^)]+)\)/g)].map(m=>m[1]||m[2]);
assert.ok(refs.length>0,page+" has no local references");
for(const r of refs)assert.ok(existsSync(new URL(r,pub)),`${page} points to missing ${r}`);
}
});

test("in-page links on the guide have a target",()=>{
const html=read("index.html");
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes(`id="${id}"`),"no element with id "+id);
});

test("form fields stay within Brevo's limits (200 chars single line, 500 multi-line)",()=>{
const src=read("forms.js")+read("readiness.js");
const fields=[...src.matchAll(/<(input|textarea)\b[^>]*\bname="(?!OPT_IN)[A-Z_]+"[^>]*>/g)];
assert.ok(fields.length>=6,"expected the contact and readiness fields");
for(const [tag,kind] of fields){
const max=+(tag.match(/maxlength="(\d+)"/)||[])[1];
assert.ok(max<=(kind==="textarea"?500:200),"missing or too large maxlength: "+tag);
}
});

test("the contact form asks for the fields the Brevo contact form has",()=>{
const names=[...read("forms.js").matchAll(/<(?:input|textarea)\b[^>]*\bname="([A-Z_]+)"/g)].map(m=>m[1]);
assert.deepEqual(names,["FIRSTNAME","LASTNAME","EMAIL","COMPANY","ROLE","MESSAGE"]);
});

test("the contact form requires name and company, and keeps role optional",()=>{
const js=read("forms.js");
for(const n of ["FIRSTNAME","LASTNAME","COMPANY"])assert.match(js,new RegExp(`<input\\b[^>]*name="${n}"[^>]*\\brequired>`),n+" should be required");
assert.doesNotMatch(js,/<input\b[^>]*name="ROLE"[^>]*\brequired/);
assert.doesNotMatch(js,/Company <span>optional<\/span>/);
});

test("the readiness email step requires name and company, and keeps role optional",()=>{
const js=read("readiness.js");
const names=[...js.matchAll(/<input\b[^>]*\bname="([A-Z_]+)"/g)].map(m=>m[1]);
assert.deepEqual(names,["FIRSTNAME","LASTNAME","EMAIL","COMPANY","ROLE","OPT_IN"]);
for(const n of ["FIRSTNAME","LASTNAME","COMPANY"])assert.match(js,new RegExp(`<input\\b[^>]*name="${n}"[^>]*\\brequired>`),n+" should be required");
assert.doesNotMatch(js,/<input\b[^>]*name="ROLE"[^>]*\brequired/);
assert.doesNotMatch(js,/Company <span>optional<\/span>/);
});

test("the readiness email step sends the consent tick the way Brevo's opt-in field expects",()=>{
assert.match(read("readiness.js"),/<input name="OPT_IN" value="1" type="checkbox" required>/);
});

const content=()=>["index.html","guide.js","readiness.js"].map(read).join("\n");

test("claims link to the original source where one exists",()=>{
const c=content();
for(const secondary of ["qusecure.com","cybersecuritynews.com","cloudsecurityalliance.org","postquantum.com"])assert.ok(!c.includes(secondary),secondary+" is still linked");
for(const primary of ["nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf","nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security","anthropic.com/news/joint-statement-cryptography","rulebook.sama.gov.sa/en/enhancement-operational-resilience-address-quantum-computing-risks"])assert.ok(c.includes(primary),primary+" is missing");
});

test("the NIST and Mastercard point links to both of them",()=>{
const take=read("index.html").split('<li class="take">').find(t=>t.includes("Mastercard"));
assert.match(take,/href="https:\/\/www\.nist\.gov\/pqc\//);
assert.match(take,/href="https:\/\/www\.mastercard\.com\//);
});

test("PQAI is credited to Justin Drake's post the first time it appears",()=>{
const body=read("index.html").split("<main>")[1];
assert.match(body.slice(body.indexOf("PQAI")-200,body.indexOf("PQAI")+4),/Justin Drake.*<a href="https:\/\/x\.com\/drakefjustin\/status\/2127538864520671319"[^>]*>PQAI$/s);
});

// A stand-in page element that accepts anything.
const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.iterator?()=>[][Symbol.iterator]():k===Symbol.toPrimitive?()=>0:(t[k]??=el()),set:(t,k,v)=>(t[k]=v,true),apply:()=>el()});
// Loads guide.js against stand-in page elements.
function loadGuide(){
const els={};
vm.runInContext(read("guide.js"),vm.createContext({document:{getElementById:id=>els[id]??=el()},setTimeout:f=>f(),clearTimeout(){}}));
return els;
}
test("the factoring demo splits a real-size public number (617 digits) into its two primes, with no hash in sight",()=>{
const html=read("index.html");
assert.ok(!html.includes("Type something secret")&&!read("guide.js").includes("scramble"));
const els=loadGuide();
const n=BigInt(els.num.textContent);
assert.equal(String(n).length,617);
els.quantum.onclick();
const [p,q]=els.rq.textContent.match(/\d{300,}/g).map(BigInt);
assert.ok(checkPrimeSync(p)&&checkPrimeSync(q)&&p*q===n);
});

test("the factoring demo says which puzzles fall to a quantum computer and that Miden's lattice signatures rest on another",()=>{
const demo=read("index.html").split('<div class="toy factor">')[1].split("</section>")[0];
assert.match(demo,/elliptic curve/);
assert.match(demo,/Miden also supports lattice-based signatures[^<]*held up so far\./);
assert.ok(!content().includes("aren't known to")&&!content().includes("private data that's already public"));
});

test("the copy uses the field's own vocabulary",()=>{
const prose=content().replace(/https?:[^"]+/g,"").replace(/Quantum-safe signatures in Google Cloud KMS|MAS consultation on quantum-safe migration timelines/g,"");
for(const w of [/\blocks?\b/i,/\b(un)?locked\b/i,/secret key/i,/puzzle/i,/\bstamp\b/i,/code.breaking/i,/scrambl/i,/weak spots/i,/quantum-safe/i,/crypto wallets/i,/\bmaths\b/i])assert.ok(!w.test(prose),w+" is still in the copy: "+(prose.match(w)||[""])[0]);
assert.match(prose,/private key/);
});

test("the guide says which cryptography survives and why agility matters",()=>{
const html=read("index.html");
assert.match(html,/Hash functions and symmetric encryption[^<]*expected to hold/);
assert.match(html,/ncsc\.gov\.uk\/news\/ncsc-statement-on-recent-post-quantum-cryptography-research/);
});

test("the readiness check opens the guide as the hero's button, above the contents, and the banner repeats it further down",()=>{
const html=read("index.html");
const hero=html.match(/<div class="hero">.*?<nav class="toc"/s)[0];
assert.match(hero,/<a class="big" href="readiness\.html">Take the readiness check ›<\/a>/);
assert.match(hero,/How exposed is your institution\?.*Six questions, one minute, and a clear list of where to start\./s);
const bans=html.match(/<section class="ban">.*?<\/section>/gs);
assert.equal(bans.length,1);
assert.ok(html.indexOf(bans[0])>html.indexOf('<nav class="toc"'));
assert.match(bans[0],/Six questions, one minute, and a clear list of where to start\..*href="readiness\.html"/s);
});

test("both forms link to Miden's privacy policy",()=>{
for(const f of ["forms.js","readiness.js"])assert.match(read(f),/<a href="https:\/\/www\.miden\.xyz\/privacy" target="_blank" rel="noopener">Privacy policy<\/a>/,f);
});

test("the not-found page works from any address: every local reference is absolute and exists",()=>{
const refs=[...read("404.html").matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m=>m[1]);
assert.ok(refs.length>2);
for(const r of refs){assert.ok(r.startsWith("/"),r+" is relative");assert.ok(r==="/"||existsSync(new URL(r.slice(1),pub)),"missing "+r);}
});

test("other sites cannot show this one inside a frame",()=>{
assert.match(read("_headers"),/^\/\*\n  X-Frame-Options: DENY$/m);
});

test("the readiness scoring self-check passes",()=>{
let checked=0;
vm.runInContext(read("readiness.js"),vm.createContext({document:el(),window:el(),console:{assert:(ok,msg)=>{checked++;assert.ok(ok,msg)}}}));
assert.equal(checked,1);
});

test("contents tiles carry the same numbers as the sections; the Miden tile has a label in place of a number",()=>{
const html=read("index.html");
const tiles=[...html.match(/<nav class="toc".*?<\/nav>/s)[0].matchAll(/<li( class="(\w+)")?><a href="#?([\w.]+)"/g)];
let n=0;
for(const [,,cls,id] of tiles){if(cls)continue;n++;
assert.match(html,new RegExp(`<section class="sec[^"]*" id="${id}"[^>]*>\\s*<p class="no"><b>${String(n).padStart(2,"0")}</b>`),`tile ${n} (#${id}) does not match its section number`);}
assert.equal(n,10);
assert.match(html,/<li class="m"><a href="#miden">/);
const css=read("styles.css");
assert.match(css,/\.toc li\.rc,\.toc li\.m\{counter-increment:none\}/);
assert.match(css,/\.toc li\.m a::before\{content:"From Miden"/);
const all=html.match(/<nav class="toc".*?<\/nav>/s)[0].match(/<li/g).length;
assert.equal(all%4,0,`${all} tiles leave the four-column grid uneven`);
assert.match(html,/<li class="rc"><a href="readiness\.html">Take the readiness check&nbsp;›<\/a><\/li>\s*<\/ol>/);
});

test("every page asks for the same tagged stylesheet, so a redesign never meets styles a browser saved earlier",()=>{
const tags=["index.html","readiness.html","404.html"].map(f=>read(f).match(/href="\/?styles\.css\?v=(\d+)"/)?.[1]);
assert.ok(tags[0],"index.html links the stylesheet without a version tag");
assert.deepEqual(tags,[tags[0],tags[0],tags[0]]);
});

test("the stylesheet carries no font, font file or variable it does not use",()=>{
const css=read("styles.css");
for(const f of readdirSync(new URL("fonts/",pub)).filter(f=>f.endsWith(".woff2")))assert.ok(css.includes("fonts/"+f),f+" is not used");
for(const [,fam] of css.matchAll(/@font-face\{font-family:"?([^";]+)"?;/g))assert.ok(css.split(fam).length>2,fam+" is declared but never used");
for(const [,v] of css.matchAll(/(--[\w-]+):/g))assert.ok(css.includes(`var(${v}`),v+" is never read");
});

test("the question card in the hero shows the readiness check's real first question",()=>{
const card=read("index.html").match(/<a class="qcard".*?<\/a>/s)[0];
const [,area,t,h,o]=read("readiness.js").match(/\{area:"([^"]+)",[^\n]*?t:"([^"]+)",h:"([^"]+)",o:\[([^\]]+)\]/);
for(const text of [area,t,h,...JSON.parse(`[${o}]`)])assert.ok(card.includes(`>${text}<`),`the hero card is missing "${text}"`);
});

// Builds a report with the real writer and the real font, from made-up answers.
function sampleReport(over={}){
const ctx=vm.createContext({TextEncoder,Uint8Array,URL});
vm.runInContext(read("report.js"),ctx);
const link=n=>({t:"Source "+n,s:"Publisher "+n,u:"https://example.test/"+n+"?a=(1)"});
const data={date:"15 December 2026",company:"Banque Générale",tier:"Getting there",color:"#6b2a55",line:"The foundations are moving.",pct:40,
areas:["Visibility","Exposure","Agility","Vendors","Governance"].map((area,k)=>({area,color:"#25386e",q:"Question "+k+"?",a:"Answer "+k,v:k%3,tip:"It\u2019s a tip that runs long enough to wrap onto a second line of the page, so the writer has to break it somewhere sensible.",more:link("tip"+k)})),
steps:[0,1,2,3].map(k=>({s:"Step "+k+" to take.",link:link("step"+k)})),
dates:[{when:"2030",title:"Old algorithms phased out",text:"Text.",u:"https://example.test/date"}],
reads:[link("read0"),link("read1")],offer:{h:"Walk through your gaps",p:"A working session."},email:"bd@example.test",...over};
const bytes=ctx.reportPdf(data,new Uint8Array(readFileSync(new URL("fonts/BlotSans-Medium.ttf",pub))));
return {data,bytes,pdf:Buffer.from(bytes).toString("latin1")};
}
const hex=s=>Buffer.from(s,"latin1").toString("hex");

test("the readiness report is a well-formed PDF: every object sits where the index says",()=>{
const {pdf}=sampleReport();
assert.ok(pdf.startsWith("%PDF-1.4\n"));
assert.ok(pdf.endsWith("%%EOF"));
const at=+pdf.match(/startxref\n(\d+)\n%%EOF$/)[1];
assert.equal(pdf.slice(at,at+5),"xref\n");
const entries=[...pdf.slice(at).matchAll(/(\d{10}) 00000 n \n/g)].map(m=>+m[1]);
assert.ok(entries.length>=8);
entries.forEach((off,k)=>assert.ok(pdf.startsWith(`${k+1} 0 obj\n`,off),`object ${k+1} is not at ${off}`));
assert.equal(+pdf.match(/\/Size (\d+)/)[1],entries.length+1);
for(const [,n,body] of pdf.matchAll(/\/Length (\d+)[^>]*>>\nstream\n([\s\S]*?)\nendstream/g))assert.equal(body.length,+n);
const pages=pdf.match(/\/Type \/Page\b/g).length;
assert.equal(+pdf.match(/\/Count (\d+)/)[1],pages);
assert.ok(pages>=2,"the sample should need a second page");
});

test("the readiness report carries the result, every section and every link, with Blot Sans embedded",()=>{
const {data,pdf}=sampleReport();
assert.ok(pdf.includes("/Title (Quantum readiness report by Miden)"));
for(const s of ["QUANTUM READINESS REPORT BY MIDEN","Getting there","40","15 December 2026","Banque G\xe9n\xe9rale","How you scored by area","Your answers","Where to start","Key dates","Read next","Walk through your gaps","Answer 4","Step 3 to take.","It\x92s a tip"])
assert.ok(pdf.includes(hex(s)),`"${s}" is not in the report`);
const urls=[...data.areas.map(a=>a.more.u),...data.steps.map(x=>x.link.u),...data.dates.map(x=>x.u),...data.reads.map(x=>x.u),"mailto:"+data.email];
for(const u of urls)assert.ok(pdf.includes("/URI ("+u.replace(/[\\()]/g,"\\$&")+")"),u+" is not a link in the report");
assert.match(pdf,/\/FontFile2 \d+ 0 R/);
assert.ok(sampleReport({steps:[]}).pdf.includes(hex("You scored full marks in every area.")));
assert.match(pdf,/\/BaseFont \/BlotSans-Medium/);
});

test("no line of the report runs past the right margin",()=>{
const {pdf}=sampleReport({line:"word ".repeat(120)});
const ctx=vm.createContext({});vm.runInContext(read("report.js")+";this.m={BLOT,HELV}",ctx);
assert.equal(ctx.m.HELV.length,95);assert.equal(ctx.m.BLOT.w.length,224);
let n=0;
for(const [,f,size,x,h] of pdf.matchAll(/BT \/(\w) ([\d.]+) Tf [\d. ]+ rg ([\d.]+) [\d.]+ Td <([0-9a-f]*)> Tj ET/g)){n++;
const w=Buffer.from(h,"hex").reduce((t,c)=>t+(f==="B"?ctx.m.BLOT.w[c-32]:(ctx.m.HELV[c-32]??556)),0)*size/1000;
assert.ok(+x+w<=595-48+1,`a line ends at ${Math.round(+x+w)}pt`);}
assert.ok(n>40);
});

test("the results page offers the report as a PDF download and nothing to copy",()=>{
const js=read("readiness.js");
assert.match(js,/<button id="pdf" type="button">Download my report \(PDF\)<\/button>/);
assert.match(js,/a\.download="quantum-readiness-report-by-miden\.pdf"/);
assert.ok(!/Copy my results|clipboard|print\(\)/.test(js));
assert.ok(!read("styles.css").includes("@media print"));
assert.match(read("readiness.html"),/<script src="report\.js"><\/script>\s*<script src="readiness\.js">/);
});

test("the report's key dates say exactly what the guide's timeline says",()=>{
const guide=read("guide.js");
const dates=[...read("readiness.js").match(/const DATES=\[(.*?)\];/s)[1].matchAll(/\["([^"]+)","([^"]+)","([^"]+)","([^"]+)"\]/g)];
assert.ok(dates.length>=3);
for(const [,when,title,text,u] of dates)assert.ok(guide.includes(`["${when}","${title}","${text}","${u}"]`),`"${title}" differs from the guide's timeline`);
});

test("both pages share a preview image that exists, is 1200x630 and is light",()=>{
for(const p of ["index.html","readiness.html"]){
const img=read(p).match(/<meta property="og:image" content="https:\/\/pqai\.miden\.xyz\/([^"]+)">/)[1];
assert.equal(img,"img/preview.jpg",p);
const b=readFileSync(new URL(img,pub));
assert.ok(b.length<400_000,"preview image is "+b.length+" bytes");
// The size sits in the JPEG's start-of-frame block: FF C0 or FF C2, length, precision, height, width.
let i=2;while(b[i+1]!==0xc0&&b[i+1]!==0xc2)i+=2+b.readUInt16BE(i+2);
assert.deepEqual([b.readUInt16BE(i+7),b.readUInt16BE(i+5)],[1200,630]);
}
assert.ok(!existsSync(new URL("img/og.jpg",pub)),"the old preview image is still there");
});

// The sixth step: asked after the five scored questions, never scored.
const tables=()=>{const ctx=vm.createContext({document:el(),window:el(),console:{assert(){}}});
vm.runInContext(read("forms.js").replace(/\{\s*let dlg;[\s\S]*$/,"")+read("readiness.js").replace(/^\{/,"").replace(/\}\s*$/,"")+";this.t={Q,ONCHAIN,OFFERS,TIERS,offer}",ctx);return ctx.t};

test("the check asks whether the institution is working onchain, and the answer never touches the score",()=>{
const {Q,ONCHAIN,TIERS}=tables();
assert.equal(Q.length,5,"the score still rests on five questions");
assert.equal(ONCHAIN.t,"Is your institution working on anything onchain?");
assert.deepEqual([...ONCHAIN.o],["Not on our agenda","We're exploring it","Yes, building or live"]);
const js=read("readiness.js");
assert.match(js,/doesn't change your score/);
assert.match(js,/const score=ans=>ans\.reduce\(\(s,v\)=>s\+v,0\);/);
assert.ok(!js.includes("ans.push(onchain")&&!/ans\[Q\.length\]/.test(js),"the onchain answer is stored with the scored ones");
for(const t of TIERS)assert.equal(t.offer,undefined,"tiers no longer carry their own offer");
});

test("the results offer follows the onchain answer: one-pager, roadmap, or a call only for teams building onchain",()=>{
const {OFFERS,offer}=tables();
assert.equal(OFFERS.length,3);
const js=read("readiness.js");
for(const old of ["Book an intro","Book a working session","Book a technical session","Talk to our cryptographers","30-minute intro"])assert.ok(!js.includes(old),old+" is still offered");
assert.match(OFFERS[0].h,/one page/i);
assert.match(OFFERS[1].b,/roadmap/i);
assert.equal(OFFERS[2].b,"Book a call");
assert.equal(OFFERS[2].u,undefined,"the call opens the contact form, it is not a link");
assert.match(offer(1).u,/^https:\/\//);
assert.match(offer(2).h,/Miden team/);
// Until the one-pager has an address, people who are not onchain get the roadmap, never a dead link.
const o=offer(0);assert.ok(o.u&&/^https:\/\//.test(o.u));
assert.ok(js.includes('SOURCE:"Readiness check",ONCHAIN_BUILDING_STATUS:ONCHAIN.o[onchain]'),"the onchain answer is not sent with the lead");
assert.match(read("../README.md"),/`READINESS_TIER`, `ONCHAIN_BUILDING_STATUS`/);
assert.match(read("../README.md"),/`SOURCE`, `ONCHAIN_BUILDING_STATUS` \(readiness\)/,"the README list of fields sent leaves out the onchain answer");
});

test("the Miden section leads with the use case and keeps post-quantum as the reason it stays safe",()=>{
const sec=read("index.html").match(/<section class="miden" id="miden">.*?<\/section>/s)[0];
assert.match(sec,/<h2>Issue, trade and settle regulated assets privately\.<\/h2>/);
assert.ok(!sec.includes("built for the post-quantum era"));
assert.match(sec,/hash-based proofs/);assert.match(sec,/Falcon/);
assert.match(sec,/still in progress/);
assert.match(sec,/href="https:\/\/www\.miden\.xyz\/blog\/miden-pqai-roadmap"/);
});

test("the report prints the offer the visitor saw, with its link when it has one",()=>{
const {pdf}=sampleReport({offer:{h:"See what's live and what's next",p:"Roadmap text.",b:"Read the roadmap",u:"https://example.test/roadmap-one-page"}});
assert.ok(pdf.includes("/URI (https://example.test/roadmap-one-page)"));
assert.ok(pdf.includes(hex("Read the roadmap")));
});

test("the last tip leads to the onchain question, so its button does not promise results",()=>{
assert.ok(!read("readiness.js").includes("See my results"));
});

test("every place that counts the questions says six",()=>{
for(const f of ["index.html","readiness.html","readiness.js","report.js","../README.md"]){
assert.ok(!/five[- ](quick )?questions?/i.test(read(f)),f+" still says five");
}
assert.match(read("index.html"),/Question 1 of 6/);
const js=read("readiness.js");
assert.match(js,/Six quick questions/);
assert.match(js,/Question \$\{i\+1\} of \$\{Q\.length\+1\}/);
assert.match(js,/Question \$\{Q\.length\+1\} of \$\{Q\.length\+1\}/);
});
