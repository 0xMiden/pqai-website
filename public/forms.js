// Brevo form endpoints (the "action" URL of each Brevo form's embed code).
// Empty one to switch that form off: contact links become plain email links,
// and the readiness check shows results without asking for an email.
const BREVO={
contact:"https://68670707.sibforms.com/serve/MUIFAMGwUN0zM6wbBRTmZplpuveMnh2PApLqqefcoJQSpSKYL_P0XOHlCCKmWmNH8DjEdUp5-jh8xH5ZNEYv7UFo4w2QfqlEAOG9UKxkTg1XAh1AexCbqtdJtEzEKEwOWOekttiBuSOMcwVXImtWccfPFYRySedwgso00O1Woh1JEjDk66yh-BUoRzJ3KfE0x38Etf-nfQkRmbZKjA==",
results:"https://68670707.sibforms.com/serve/MUIFAFUfmaRWZUI8_G31nvstQAiw3lF9q8v2OCzACV7oADG24xf3-_IEwSYQtSNGdWqkvep5jIICnVih0hD59HeLp96XGg6pc82LNNSrKUCCj5gfzkXKuRwyA31RKC32tioSvm8kzwayN5KBk731Vbv3Cd3eUmv2cY1Q3e9WyZ9zzJcmP3AQziML-u6VXFU0Newa0-dakqY3v9kzVg=="
};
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
<div class="two"><div><label for="cf">First name</label><input id="cf" name="FIRSTNAME" type="text" maxlength="200" autocomplete="given-name" required></div><div><label for="cl">Last name</label><input id="cl" name="LASTNAME" type="text" maxlength="200" autocomplete="family-name" required></div></div>
<label for="ce">Work email</label><input id="ce" name="EMAIL" type="email" maxlength="200" autocomplete="email" required>
<div class="two"><div><label for="cc">Company</label><input id="cc" name="COMPANY" type="text" maxlength="200" autocomplete="organization" required></div><div><label for="cr">Role <span>optional</span></label><input id="cr" name="ROLE" type="text" maxlength="200" autocomplete="organization-title"></div></div>
<label for="cm">How can we help?</label><textarea id="cm" name="MESSAGE" rows="4" maxlength="500" required></textarea>
<p class="note">We use your details to reply to you. <a href="https://www.miden.xyz/privacy" target="_blank" rel="noopener">Privacy policy</a></p>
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
