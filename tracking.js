(function(){
window.dataLayer=window.dataLayer||[];
document.addEventListener("click",function(e){
var a=e.target.closest("[data-course]");
if(a){dataLayer.push({event:"course_click",course:a.dataset.course,page_path:location.pathname});return;}
if(e.target.closest('a[href^="tel:"]')){dataLayer.push({event:"call_click",page_path:location.pathname});return;}
if(e.target.closest(".dates-btn"))dataLayer.push({event:"course_dates_open",page_path:location.pathname});
});
})();
