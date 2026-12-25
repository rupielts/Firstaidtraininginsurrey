/* All site scripts in one file. Edit here; the old separate files are no longer loaded. */
/* Course-button email alerts (needs a Web3Forms key; skipped while the key is a placeholder) */
(function(){
/* Course-button alerts. Paste your free Web3Forms access key (created with info@rupielts.com) below. */
const KEY="PASTE_WEB3FORMS_KEY_HERE";
document.addEventListener("click",e=>{const a=e.target.closest("[data-course]");if(!a)return;const c=a.dataset.course;
if(KEY.indexOf("PASTE_")!==0)try{fetch("https://api.web3forms.com/submit",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({access_key:KEY,subject:"Course button clicked: "+c,from_name:"First aid website",course:c,page:location.pathname,time:new Date().toLocaleString("en-CA",{timeZone:"America/Vancouver"})})})}catch(_){}
if(window.gtag)gtag("event","course_click",{course:c});});
})();

(function(){
var EMBED="https://docs.google.com/forms/d/e/1FAIpQLSd6vaZjImw5oUv58NsYlstE_fEaAbzJ8Xz3VQoItz8GDVg2LA/viewform?embedded=true";
var OPEN="https://docs.google.com/forms/d/e/1FAIpQLSd6vaZjImw5oUv58NsYlstE_fEaAbzJ8Xz3VQoItz8GDVg2LA/viewform?usp=header";
var m,last;
function build(){
m=document.createElement("div");m.className="modal";m.hidden=true;
m.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="mbar"><b id="mt"></b><a href="'+OPEN+'" target="_blank" rel="noopener">Open in a new tab</a><button type="button" aria-label="Close">&times;</button></div><div class="mbody"></div></div>';
document.body.appendChild(m);
m.addEventListener("click",function(e){if(e.target===m)hide()});
m.querySelector("button").addEventListener("click",hide);}
function show(c,t,u){
if(!m)build();
m.querySelector("#mt").textContent="Register: "+c;
var b=m.querySelector(".mbody");b.innerHTML="<p>Loading the form...</p>";
var f=document.createElement("iframe");f.src=u||EMBED;f.title="Course registration form";b.appendChild(f);
m.hidden=false;document.body.style.overflow="hidden";last=t;m.querySelector("button").focus();}
function hide(){m.hidden=true;m.querySelector(".mbody").innerHTML="";document.body.style.overflow="";if(last)last.focus();}
document.addEventListener("click",function(e){var a=e.target.closest("[data-course]");if(!a||a.hasAttribute("data-newtab"))return;e.preventDefault();show(a.dataset.course,a,a.getAttribute("data-url"));});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m&&!m.hidden)hide();});
})();

/* Shows the text from message.txt as a flashing message in the blue top section. Leave message.txt empty to hide it. */
(function(){
fetch("/message.txt",{cache:"no-cache"}).then(function(r){return r.ok?r.text():""}).then(function(t){
t=(t||"").trim();if(!t||/^<(!doctype|html)/i.test(t))return;
var h=document.querySelector(".hero .wrap h1");if(!h)return;
var d=document.createElement("div");d.className="flash";d.textContent=t;h.parentNode.insertBefore(d,h);
}).catch(function(){});
})();

/* Class dates: read from the registration form's "Choose date" list (/api/dates).
   If the form has no upcoming dates (or can't be read), the dates in fallback-dates.txt are shown instead and
   register on the rupielts.com Book Now page. In that file put one class per line, with the year; past dates hide themselves.
   Shown inline wherever there is a [data-dates] box, and in a pop-up from the "Class dates" menu link on other pages. */
(function(){
var MO="jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
var FORM="https://docs.google.com/forms/d/e/1FAIpQLSd6vaZjImw5oUv58NsYlstE_fEaAbzJ8Xz3VQoItz8GDVg2LA/viewform";
var BOOK="https://rupielts.com/book-now/";
var req,m,opener;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function load(){return req||(req=fetch("/api/dates").then(function(r){return r.json();}).catch(function(){return{ok:false};}).then(function(j){
var r=rows(j);
return r&&r.length?r:backup().then(function(b){return b&&b.length?b:r;});
}));}
function backup(){
return fetch("/fallback-dates.txt",{cache:"no-cache"}).then(function(r){return r.ok?r.text():"";}).then(function(t){
if(/^\s*</.test(t))return null;
return rows({ok:true,book:BOOK,options:t.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean)});
}).catch(function(){return null;});
}
function parse(o){
var x=/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?!\d)(?:,?\s+(20\d\d))?/i.exec(o);
if(!x)return{label:o,when:null,head:o,rest:""};
var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=new Date(+x[3]||t.getFullYear(),MO.indexOf(x[1].toLowerCase()),+x[2]);
if(!x[3]&&d<t-15552000000)d=new Date(t.getFullYear()+1,d.getMonth(),d.getDate());
return{label:o,when:d,head:d.toLocaleDateString("en-CA",{weekday:"long",month:"long",day:"numeric"}),rest:o.replace(x[0],"").replace(/^[\s\-–:,]+|[\s\-–:,]+$/g,"")};
}
function rows(j){
if(!j||!j.ok||!j.options||!j.options.length)return null;
var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate());
return j.options.filter(function(o){return !/^\s*option\s*\d+\s*$/i.test(o);}).map(parse).filter(function(r){return !r.when||r.when>=t;}).sort(function(a,c){return(a.when||1e15)-(c.when||1e15);}).map(function(r){
var base=j.book?j.book:j.entry?FORM+"?usp=pp_url&entry."+j.entry+"="+encodeURIComponent(r.label):FORM;
var emb=base+(base.indexOf("?")>0?"&":"?")+"embedded=true";
var cal=r.when?'<span class="cal" aria-hidden="true"><i>'+MO[r.when.getMonth()]+'</i><b>'+r.when.getDate()+'</b></span>':"";
return '<div class="drow">'+cal+'<div class="dinfo"><b>'+esc(r.head)+'</b><span>'+esc(r.rest||"Surrey classroom, 112-8232 120 St")+'</span></div><a class="dreg" href="'+esc(base)+'" target="_blank" rel="noopener" data-course="Course date: '+esc(r.head)+'"'+(j.book?' data-newtab':' data-url="'+esc(emb)+'"')+'>Register</a></div>';
});
}
var FALLBACK='<p class="note">See the dates in our <a href="'+FORM+'" target="_blank" rel="noopener" data-course="Course dates (open form)">registration form</a>, or call <a href="tel:+16048258882">604-825-8882</a>.</p>';
function fill(box){
var lim=+box.getAttribute("data-limit")||6;
load().then(function(r){
if(!r){box.innerHTML=FALLBACK;return;}
if(!r.length){box.innerHTML='<p class="note">No upcoming dates are listed right now.</p>'+FALLBACK;return;}
box.innerHTML=r.slice(0,lim).join("");
if(r.length>lim&&!box.hasAttribute("data-compact")){var b=document.createElement("button");b.type="button";b.className="more";b.textContent="Show all "+r.length+" dates";b.onclick=function(){box.innerHTML=r.join("");b.remove();};box.after(b);}
});
}
function popup(){
if(!m){m=document.createElement("div");m.className="modal";m.hidden=true;
m.innerHTML='<div class="sheet dsheet" role="dialog" aria-modal="true" aria-labelledby="dt"><div class="mbar"><b id="dt">Upcoming class dates</b><button type="button" aria-label="Close">&times;</button></div><div class="mbody dl" data-limit="50"><p>Loading dates...</p></div></div>';
document.body.appendChild(m);
m.addEventListener("click",function(e){if(e.target===m||e.target.closest(".dreg"))hide();});
m.querySelector("button").addEventListener("click",hide);fill(m.querySelector(".mbody"));}
m.hidden=false;document.body.style.overflow="hidden";m.querySelector("button").focus();
if(window.dataLayer)dataLayer.push({event:"course_dates_open",page_path:location.pathname});
}
function hide(){m.hidden=true;document.body.style.overflow="";if(opener)opener.focus();}
[].forEach.call(document.querySelectorAll("[data-dates]"),fill);
document.addEventListener("click",function(e){
var a=e.target.closest("[data-dates-link]");if(!a)return;
var sec=document.getElementById("dates");
var menu=a.closest("details");if(menu)menu.open=false;
if(sec)return;
e.preventDefault();opener=a;popup();
});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m&&!m.hidden)hide();});
})();

/* Click heartbeat: a small heart pulses twice (slowly) where someone clicks or taps, then fades. Skipped when the device asks for reduced motion. */
(function(){
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var SVG='<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M16 29l-2.3-2.1C5.4 19.4 0 14.5 0 8.5 0 3.6 3.8 0 8.7 0c2.8 0 5.4 1.3 7.3 3.3C17.9 1.3 20.5 0 23.3 0 28.2 0 32 3.6 32 8.5c0 6-5.4 10.9-13.7 18.4z"/></svg>';
document.addEventListener("pointerdown",function(e){
if(e.button>0)return;
var h=document.createElement("span");h.className="beat";h.innerHTML=SVG;
h.style.left=e.clientX+"px";h.style.top=e.clientY+"px";
document.body.appendChild(h);setTimeout(function(){h.remove();},2000);
},{passive:true});
})();

(function(){
window.dataLayer=window.dataLayer||[];
document.addEventListener("click",function(e){
var a=e.target.closest("[data-course]");
if(a){dataLayer.push({event:"course_click",course:a.dataset.course,page_path:location.pathname});return;}
if(e.target.closest('a[href^="tel:"]')){dataLayer.push({event:"call_click",page_path:location.pathname});return;}
});
})();

