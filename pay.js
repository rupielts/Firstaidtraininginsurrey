/* Online payment with Stripe Checkout.
   Turns on by itself once the STRIPE_SECRET_KEY secret is set in Cloudflare (/api/checkout says enabled).
   Until then the Register buttons keep opening the Google Form as before. */
(function(){
var FORM="https://docs.google.com/forms/d/e/1FAIpQLSd6vaZjImw5oUv58NsYlstE_fEaAbzJ8Xz3VQoItz8GDVg2LA/viewform";
var MO="jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
var NAMES={ofa1:"OFA 1 / Basic / Emergency",ofa2:"OFA 2 / Standard / Intermediate"};
var cfg=null,datesReq,m,last,entry=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function courseOf(s){s=String(s||"");
var one=/\b(ofa|level)\s*-?\s*(1|i|one)\b|\bbasic\b|\bemergency\b/i.test(s),two=/\b(ofa|level)\s*-?\s*(2|ii|two)\b|\bintermediate\b|\bstandard\b/i.test(s);
return one&&!two?"ofa1":two&&!one?"ofa2":null;}
function when(o){var x=/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})/i.exec(o);if(!x)return null;
var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=new Date(t.getFullYear(),MO.indexOf(x[1].toLowerCase()),+x[2]);
if(d<t-15552000000)d=new Date(t.getFullYear()+1,d.getMonth(),d.getDate());return d;}
function upcoming(j){var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate());
return j.options.map(function(o){return{o:o,w:when(o)};}).filter(function(r){return!r.w||r.w>=t;}).sort(function(a,b){return(a.w||1e15)-(b.w||1e15);}).map(function(r){return r.o;});}
function dates(){return datesReq||(datesReq=fetch("/api/dates").then(function(r){return r.json();}).then(function(j){if(!j.ok)throw 0;entry=j.entry;return upcoming(j);}));}
function formUrl(date){return date&&entry?FORM+"?usp=pp_url&entry."+entry+"="+encodeURIComponent(date):FORM+"?usp=header";}

var css=".psheet{height:auto;max-height:92vh;max-width:520px}.psheet .mbody>p{position:static;inset:auto;padding:0}.psheet .mbody{padding:18px 20px 22px}.psheet fieldset{border:0;margin:0 0 16px;padding:0}.psheet legend{font-weight:700;margin-bottom:8px}"+
".popt{display:flex;align-items:center;gap:10px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;margin-bottom:8px;cursor:pointer}.popt:has(input:checked){border-color:var(--navy);background:var(--soft)}.popt b{flex:1}.popt.off{opacity:.45;cursor:not-allowed}"+
".psheet select{width:100%;padding:12px;border:2px solid var(--line);border-radius:12px;font:inherit;background:#fff}.ppay{display:block;width:100%;padding:14px;border:0;border-radius:12px;font:inherit;font-weight:800;font-size:1.05rem;background:var(--org);color:var(--on-org,#231300);cursor:pointer}.ppay:hover{background:var(--org-d);color:#fff}.ppay[disabled]{opacity:.6;cursor:wait}"+
".perr{color:var(--red-d);font-weight:600}.palt{margin:14px 0 0;font-size:.9rem;color:var(--muted);text-align:center}.psafe{margin:10px 0 0;font-size:.85rem;color:var(--muted);text-align:center}"+
"@media(max-width:700px){.psheet{height:auto;max-height:100%;align-self:flex-end;border-radius:20px 20px 0 0}}";

function build(){
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
m=document.createElement("div");m.className="modal";m.hidden=true;
m.innerHTML='<div class="sheet psheet" role="dialog" aria-modal="true" aria-labelledby="pt"><div class="mbar"><b id="pt">Book and pay online</b><button type="button" aria-label="Close">&times;</button></div><form class="mbody" novalidate>'+
'<fieldset><legend>Course</legend>'+
'<label class="popt"><input type="radio" name="course" value="ofa1"><b>'+NAMES.ofa1+'</b><span>$'+cfg.prices.ofa1+'</span></label>'+
'<label class="popt"><input type="radio" name="course" value="ofa2"><b>'+NAMES.ofa2+'</b><span>$'+cfg.prices.ofa2+'</span></label></fieldset>'+
'<fieldset><legend><label for="pdate">Class date</label></legend><select id="pdate" name="date"><option value="">Loading dates...</option></select></fieldset>'+
'<p class="perr" role="alert" hidden></p><button class="ppay" type="submit">Pay and book</button>'+
'<p class="psafe">Secure card payment by Stripe. Your receipt is emailed to you.</p>'+
'<p class="palt">Prefer to pay at the class? <a href="'+FORM+'?usp=header" target="_blank" rel="noopener">Register with the form instead</a></p></form></div>';
document.body.appendChild(m);
m.addEventListener("click",function(e){if(e.target===m)hide();});
m.querySelector(".mbar button").addEventListener("click",hide);
m.querySelector("form").addEventListener("change",sync);
m.querySelector("form").addEventListener("submit",pay);
}
function sel(){return m.querySelector("#pdate");}
function chosen(){var r=m.querySelector("input[name=course]:checked");return r?r.value:null;}
function sync(e){
var d=sel().value,fixed=courseOf(d),err=m.querySelector(".perr");err.hidden=true;
[].forEach.call(m.querySelectorAll("input[name=course]"),function(r){var off=!!fixed&&r.value!==fixed;r.disabled=off;r.parentNode.classList.toggle("off",off);if(fixed&&r.value===fixed)r.checked=true;});
var c=chosen();m.querySelector(".ppay").textContent=c?"Pay $"+cfg.prices[c]+" and book":"Pay and book";
m.querySelector(".palt a").href=formUrl(d);
}
function show(course,date,opener){
if(!m)build();last=opener;
m.querySelector(".perr").hidden=true;m.querySelector(".ppay").disabled=false;
[].forEach.call(m.querySelectorAll("input[name=course]"),function(r){r.checked=r.value===course;});
m.hidden=false;document.body.style.overflow="hidden";m.querySelector(".mbar button").focus();
dates().then(function(list){
var s=sel();s.innerHTML='<option value="">Choose a date</option>'+list.map(function(o){return'<option value="'+esc(o)+'">'+esc(o)+'</option>';}).join("");
if(date&&list.indexOf(date)<0){s.insertAdjacentHTML("beforeend",'<option value="'+esc(date)+'">'+esc(date)+'</option>');}
if(date)s.value=date;else if(course){var fit=list.filter(function(o){var c=courseOf(o);return!c||c===course;});if(fit.length===1)s.value=fit[0];}
sync();
}).catch(function(){sel().innerHTML='<option value="">Could not load dates</option>';fail("Could not load class dates. Please call 604-825-8882 or use the form below.");});
sync();
}
function hide(){m.hidden=true;document.body.style.overflow="";if(last)last.focus();}
function fail(t){var e=m.querySelector(".perr");e.textContent=t;e.hidden=false;}
function pay(e){
e.preventDefault();
var c=chosen(),d=sel().value,b=m.querySelector(".ppay");
if(!c)return fail("Please choose a course.");
if(!d)return fail("Please choose a class date.");
b.disabled=true;b.textContent="Opening secure payment...";
if(window.dataLayer)dataLayer.push({event:"begin_checkout",course:c,class_date:d,page_path:location.pathname});
fetch("/api/checkout",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({course:c,date:d})})
.then(function(r){return r.json();}).then(function(j){if(j.ok&&j.url){location.href=j.url;return;}throw new Error(j.error||"");})
.catch(function(x){b.disabled=false;sync();fail((x&&x.message)||"Payment could not start. Please try again or call 604-825-8882.");});
}

/* Take over the Register buttons (date rows and course buttons) before the form pop-up opens. */
function dateFromLink(a){try{var u=new URL(a.href);var v=null;u.searchParams.forEach(function(val,k){if(/^entry\.\d+$/.test(k))v=val;});return v;}catch(_){return null;}}
document.addEventListener("click",function(e){
if(!cfg||!cfg.enabled||e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey)return;
var a=e.target.closest("[data-course]");if(!a||(m&&m.contains(a)))return;
var label=a.getAttribute("data-course")||"",date=a.classList.contains("dreg")?dateFromLink(a):null,course=courseOf(date)||courseOf(label);
if(!date&&!course)return;
e.preventDefault();e.stopPropagation();
var dm=a.closest(".modal");if(dm&&dm!==m)dm.hidden=true;
if(window.dataLayer)dataLayer.push({event:"course_click",course:label,page_path:location.pathname});
show(course,date,a);
},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m&&!m.hidden)hide();});
fetch("/api/checkout").then(function(r){return r.json();}).then(function(j){cfg=j;}).catch(function(){});
})();
