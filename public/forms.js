// Brevo form endpoints (the "action" URL of each Brevo form's embed code).
// While one is empty that form is off: contact links stay plain email links,
// and the readiness check shows results without asking for an email.
const BREVO={contact:"",results:""};
const CONTACT_EMAIL="bd@miden.team";

// Posts the way Brevo's own embed script does. Throws if Brevo does not confirm.
async function brevoSend(kind,fields){
const body=new FormData();
for(const [k,v] of Object.entries(fields))body.append(k,v);
body.append("email_address_check","");body.append("locale","en"); // Brevo's honeypot and language fields
const r=await fetch(BREVO[kind]+"?isAjax=1",{method:"POST",body});
if(!(await r.json()).success)throw new Error("Brevo rejected the form");
}

// Contact form: any <a data-contact> opens it in place, so visitors stay on the page.
{
let dlg;
const open=(title)=>{
if(!dlg){dlg=document.createElement("dialog");dlg.className="pop contact";dlg.setAttribute("aria-labelledby","ct");document.body.append(dlg);
dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".x"))dlg.close()})}
dlg.innerHTML=`<form class="gate">
<h2 id="ct">${title}</h2>
<label for="ce">Work email</label><input id="ce" name="EMAIL" type="email" maxlength="200" autocomplete="email" required>
<div class="two"><div><label for="cc">Company <span>optional</span></label><input id="cc" name="COMPANY" type="text" maxlength="200" autocomplete="organization"></div><div><label for="cr">Role <span>optional</span></label><input id="cr" name="ROLE" type="text" maxlength="200" autocomplete="organization-title"></div></div>
<label for="cm">How can we help?</label><textarea id="cm" name="MESSAGE" rows="4" maxlength="500" required></textarea>
<p class="err" role="alert"></p>
<div class="pa"><button class="go">Send</button><button class="x" type="button">Cancel</button></div>
</form>`;
const f=dlg.firstChild;
f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector(".go");b.disabled=true;b.textContent="Sending…";
try{await brevoSend("contact",{...Object.fromEntries(new FormData(f)),SOURCE:title});
dlg.innerHTML=`<div class="gate"><h2 id="ct" tabindex="-1">Thanks, message sent.</h2><p>We'll reply by email soon.</p><div class="pa"><button class="go x" type="button">Close</button></div></div>`;dlg.querySelector(".x").focus()}
catch{b.disabled=false;b.textContent="Send";f.querySelector(".err").innerHTML=`That didn't send. Please email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> instead.`}};
dlg.showModal();
};
document.addEventListener("click",e=>{const a=e.target.closest("a[data-contact]");if(!a||!BREVO.contact)return;e.preventDefault();open(a.dataset.contact||a.textContent.replace(/\s*›$/,""))});
}
