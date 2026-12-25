/* All site scripts in one file. Edit here; the old separate files are no longer loaded. */
/* Course-button email alerts (needs a Web3Forms key; skipped while the key is a placeholder) */
(function(){
/* Course-button alerts. Paste your free Web3Forms access key (created with info@rupielts.com) below. */
const KEY="PASTE_WEB3FORMS_KEY_HERE";
document.addEventListener("click",e=>{const a=e.target.closest("[data-course]");if(!a)return;const c=a.dataset.course;
if(KEY.indexOf("PASTE_")!==0)try{fetch("https://api.web3forms.com/submit",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({access_key:KEY,subject:"Course button clicked: "+c,from_name:"First aid website",course:c,page:location.pathname,time:new Date().toLocaleString("en-CA",{timeZone:"America/Vancouver"})})})}catch(_){}
if(window.gtag)gtag("event","course_click",{course:c});});
})();

/* Shows the text from message.txt as a flashing message in the blue top section. Leave message.txt empty to hide it. */
(function(){
fetch("/message.txt",{cache:"no-cache"}).then(function(r){return r.ok?r.text():""}).then(function(t){
t=(t||"").trim();if(!t||/^<(!doctype|html)/i.test(t))return;
var h=document.querySelector(".hero .wrap h1");if(!h)return;
var d=document.createElement("div");d.className="flash";d.textContent=t;h.parentNode.insertBefore(d,h);
}).catch(function(){});
})();

/* Class dates: always the OFA 1 and OFA 2 dates on the rupielts.com Book Now page, read by /api/book-dates.
   Nothing to update here by hand. Every Register button opens that page.
   Shown inline wherever there is a [data-dates] box, and in a pop-up from the "Class dates" menu link on other pages. */
(function(){
var MO="jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
var BOOK="https://rupielts.com/book-now/";
var req,m,opener;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function load(){return req||(req=fetch("/api/book-dates").then(function(r){return r.json();}).then(rows).catch(function(){return null;}));}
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
return j.options.map(parse).filter(function(r){return !r.when||r.when>=t;}).sort(function(a,c){return(a.when||1e15)-(c.when||1e15);}).map(function(r){
var cal=r.when?'<span class="cal" aria-hidden="true"><i>'+MO[r.when.getMonth()]+'</i><b>'+r.when.getDate()+'</b></span>':"";
return '<div class="drow">'+cal+'<div class="dinfo"><b>'+esc(r.head)+'</b><span>'+esc(r.rest||"Surrey classroom, 112-8232 120 St")+'</span></div><a class="dreg" href="'+BOOK+'" target="_blank" rel="noopener" data-course="Course date: '+esc(r.head)+'">Register</a></div>';
});
}
var FALLBACK='<p class="note">See the dates on our <a href="'+BOOK+'" target="_blank" rel="noopener" data-course="Course dates (open booking page)">booking page</a>, or call <a href="tel:+16048258882">604-825-8882</a>.</p>';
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

