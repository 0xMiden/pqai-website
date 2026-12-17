// The readiness report as a PDF, written by hand so the site needs no library.
// reportPdf(data, fontBytes) returns the file's bytes. Headings use Blot Sans (embedded), body text Helvetica.
// ponytail: text is limited to the Windows-1252 character set (anything else prints as "?"). Embed a wider font if names in other scripts matter.

// Advance widths per 1000 units for character codes 32 to 255 (Blot Sans) and 32 to 126 (Helvetica, Adobe's standard metrics).
const BLOT={w:[223,271,452,595,601,786,608,269,324,324,479,624,274,420,260,325,604,370,571,602,611,575,589,527,588,589,260,271,624,624,624,483,926,657,612,693,679,561,544,707,699,227,509,623,522,858,706,726,597,727,603,601,608,695,657,940,624,643,597,324,325,324,433,418,402,529,574,528,574,543,327,575,561,207,207,514,207,843,557,560,574,574,342,493,330,553,524,783,509,524,509,396,301,396,624,0,630,0,273,372,469,771,576,509,447,1020,601,328,964,0,597,0,0,273,273,472,469,445,500,1000,458,578,493,328,952,0,509,643,223,269,528,603,694,514,250,522,530,873,420,549,511,420,626,445,414,624,380,393,402,595,561,260,260,274,419,550,838,879,911,483,657,657,657,657,657,657,961,693,561,561,561,561,227,227,227,227,679,706,726,726,726,726,726,624,726,695,695,695,695,643,602,584,529,529,529,529,529,529,877,528,543,543,543,543,207,207,207,207,544,557,560,560,560,560,560,624,560,553,553,553,553,524,574,524],
bbox:"-177 -241 1000 983",ascent:969,descent:-241,cap:728};
const HELV=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
// Characters Windows-1252 keeps at codes 128 to 159 (curly quotes, dashes and so on).
const HIGH="€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ";

const ROADMAP="https://www.miden.xyz/blog/miden-pqai-roadmap";

function reportPdf(d,font){
const W=595,H=842,M=48,CW=W-2*M,INK="#2e2b27",MUTE="#5c5c5c",OR="#c4521c";
const enc=s=>[...String(s)].map(c=>{const u=c.codePointAt(0);if(u>=32&&u<127||u>=160&&u<256)return u;const i=HIGH.indexOf(c);return i<0?63:128+i});
const hex=b=>b.map(x=>x.toString(16).padStart(2,"0")).join("");
const width=(s,f,size)=>enc(s).reduce((t,c)=>t+(f==="B"?BLOT.w[c-32]:(HELV[c-32]??556)),0)*size/1000;
const rgb=c=>[1,3,5].map(i=>+(parseInt(c.slice(i,i+2),16)/255).toFixed(3)).join(" ");
const str=s=>"("+s.replace(/[\\()]/g,"\\$&")+")";

// Drawing: a cursor (y) moves down the page; a new page starts when a block would not fit.
const pages=[];let ops,links,y;
const page=()=>{ops=[];links=[];pages.push({ops,links});y=H-M};
const need=h=>{if(y-h<M+30)page()};
const rect=(x,yy,w,h,c)=>ops.push(`${rgb(c)} rg ${x} ${yy.toFixed(2)} ${w.toFixed(2)} ${h} re f`);
const put=(s,x,yy,f,size,c)=>ops.push(`BT /${f} ${size} Tf ${rgb(c)} rg ${x.toFixed(2)} ${yy.toFixed(2)} Td <${hex(enc(s))}> Tj ET`);
// Wrapped text at the cursor. With url, each line is a link.
const text=(s,{f="H",size=10.5,c=INK,x=M,url,gap=0}={})=>{
const max=W-M-x,lines=[];let line="";
for(const word of String(s).trim().split(/\s+/)){const t=line?line+" "+word:word;if(line&&width(t,f,size)>max){lines.push(line);line=word}else line=t}
lines.push(line);
for(const l of lines){need(size*1.45);y-=size*1.45;put(l,x,y,f,size,c);if(url)links.push({r:[x,y-2,x+width(l,f,size),y+size].map(v=>+v.toFixed(2)),url})}
y-=gap};
const h2=s=>{need(90);y-=16;rect(M,y,CW,.75,"#e3dccf");y-=6;text(s,{f:"B",size:16,gap:6})};

page();
// Cover band in the result's colour.
rect(0,H-168,W,168,d.color);
put("QUANTUM READINESS REPORT BY MIDEN",M,H-50,"H",8.5,"#ffffff");
put(d.tier,M,H-98,"B",34,"#ffffff");
put([d.date,d.company].filter(Boolean).join("  ·  "),M,H-124,"H",10.5,"#ffffff");
const sc=String(d.pct);
put(sc,W-M-width(sc,"B",54)-width(" / 100","H",12),H-98,"B",54,"#ffffff");
put(" / 100",W-M-width(" / 100","H",12),H-98,"H",12,"#ffffff");
y=H-168-14;
text(d.line,{size:12,gap:4});

h2("How you scored by area");
for(const a of d.areas){need(20);y-=18;
put(a.area,M,y,"H",10.5,INK);
rect(M+100,y+1,CW-150,6,"#eceee9");if(a.v)rect(M+100,y+1,(CW-150)*a.v/2,6,a.color);
const p=a.v*50+"%";put(p,W-M-width(p,"H",10.5),y,"H",10.5,MUTE)}
y-=6;

h2("Your answers");
for(const a of d.areas){need(86);
text(a.area,{f:"B",size:10,c:a.color});
text(a.q,{f:"B",size:12});
text("Your answer: "+a.a,{c:MUTE,gap:2});
text(a.tip);
text("Read more: "+a.more.t+" ("+a.more.s+")",{c:OR,url:a.more.u,gap:12})}

h2("Where to start");
if(!d.steps.length)text("You scored full marks in every area. Keep your inventory current, review vendor dates every quarter, and be ready for NIST's faster schedule.",{gap:8});
d.steps.forEach((s,k)=>{need(44);
text(k+1+".",{f:"B",size:12});y+=12*1.45;
text(s.s,{x:M+22,size:11.5});
text(s.link.t+" ("+s.link.s+")",{x:M+22,c:OR,url:s.link.u,gap:10})});

h2("Key dates");
for(const k of d.dates){need(60);
text(k.when+"  ·  "+k.title,{f:"B",size:12});
text(k.text);
text("Source: "+new URL(k.u).hostname.replace(/^www\./,""),{c:OR,url:k.u,gap:10})}

h2("Read next");
for(const r of d.reads){need(34);
text(r.t,{f:"B",size:11.5,c:OR,url:r.u});
text(r.s,{size:9.5,c:MUTE,gap:8})}

h2(d.offer.h);
text(d.offer.p,{gap:4});
if(d.offer.u)text(d.offer.b,{f:"B",size:11.5,c:OR,url:d.offer.u,gap:2});
text("Write to "+d.email,{f:"B",size:11.5,c:OR,url:"mailto:"+d.email,gap:2});
if(d.offer.u!==ROADMAP)text("Miden's post-quantum and post-AI roadmap",{c:OR,url:ROADMAP});

pages.forEach((p,k)=>{ops=p.ops;
put("Based on your own answers to five questions. Use it as a starting point.",M,34,"H",8,MUTE);
const n=`pqai.miden.xyz/readiness  ·  Page ${k+1} of ${pages.length}`;put(n,W-M-width(n,"H",8),34,"H",8,MUTE)});

// The file: numbered objects, then an index of where each one starts.
const out=[],offs=[];let len=0;
const te=new TextEncoder();
const push=x=>{const b=typeof x==="string"?te.encode(x):x;out.push(b);len+=b.length};
const obj=(n,body,stream)=>{offs[n]=len;push(`${n} 0 obj\n`);
if(stream){push(`<< ${body} /Length ${stream.length} >>\nstream\n`);push(stream);push("\nendstream\n")}else push(`<< ${body} >>\n`);
push("endobj\n")};
push("%PDF-1.4\n");
const kids=pages.map((_,k)=>8+2*k);
obj(1,"/Type /Catalog /Pages 2 0 R");
obj(2,`/Type /Pages /Count ${pages.length} /Kids [${kids.map(k=>k+" 0 R").join(" ")}]`);
obj(3,"/Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding");
obj(4,`/Type /Font /Subtype /TrueType /BaseFont /BlotSans-Medium /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 255 /Widths [${BLOT.w.join(" ")}] /FontDescriptor 5 0 R`);
obj(5,`/Type /FontDescriptor /FontName /BlotSans-Medium /Flags 32 /FontBBox [${BLOT.bbox}] /ItalicAngle 0 /Ascent ${BLOT.ascent} /Descent ${BLOT.descent} /CapHeight ${BLOT.cap} /StemV 110 /FontFile2 6 0 R`);
obj(6,`/Length1 ${font.length}`,font);
obj(7,`/Title ${str("Quantum readiness report by Miden")} /Producer ${str("pqai.miden.xyz")}`);
pages.forEach((p,k)=>{
const annots=p.links.map(l=>`<< /Type /Annot /Subtype /Link /Rect [${l.r.join(" ")}] /Border [0 0 0] /A << /S /URI /URI ${str(l.url)} >> >>`).join(" ");
obj(kids[k],`/Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /H 3 0 R /B 4 0 R >> >> /Contents ${kids[k]+1} 0 R /Annots [${annots}]`);
obj(kids[k]+1,"",te.encode(p.ops.join("\n")))});
const xref=len,count=7+2*pages.length;
push(`xref\n0 ${count+1}\n0000000000 65535 f \n`);
for(let n=1;n<=count;n++)push(String(offs[n]).padStart(10,"0")+" 00000 n \n");
push(`trailer\n<< /Size ${count+1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF`);
const file=new Uint8Array(len);let at=0;
for(const b of out){file.set(b,at);at+=b.length}
return file;
}
