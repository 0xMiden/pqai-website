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
assert.deepEqual(names,["EMAIL","COMPANY","ROLE","MESSAGE"]);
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
assert.match(hero,/How exposed is your institution\?.*Five questions, one minute, and a clear list of where to start\./s);
const bans=html.match(/<section class="ban">.*?<\/section>/gs);
assert.equal(bans.length,1);
assert.ok(html.indexOf(bans[0])>html.indexOf('<nav class="toc"'));
assert.match(bans[0],/Five questions, one minute, and a clear list of where to start\..*href="readiness\.html"/s);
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

test("results can be saved as a PDF through the browser's print dialog, with the page's buttons left out",()=>{
const js=read("readiness.js"),css=read("styles.css");
assert.match(js,/<button id="pdf" type="button">Print or save as PDF<\/button>/);
assert.match(js,/\$\("pdf"\)\.onclick=\(\)=>print\(\)/);
assert.ok(!/Copy my results|clipboard|id="copied"/.test(js),"the copy button is still there");
const print=css.match(/@media print\{(.*)\}\s*$/s)?.[1]||"";
assert.match(print,/\.top,\.ea\{display:none\}/);
assert.match(print,/print-color-adjust:exact/);
});
