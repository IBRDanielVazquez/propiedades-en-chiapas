/* Scroll cinematográfico: cada [data-sp] recibe --e (entrada 0→1) y --p (recorrido 0→1). */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const els=[...document.querySelectorAll("[data-sp]")];
if(!els.length)return;
document.documentElement.classList.add("gs-sp");
const ease=t=>1-Math.pow(1-t,3);
let ticking=false;
function frame(){
  ticking=false;
  const vh=innerHeight;
  for(const el of els){
    if(reduced.matches){el.style.setProperty("--e","1");el.style.setProperty("--p",".5");continue}
    const r=el.getBoundingClientRect();
    if(r.bottom<-200||r.top>vh+200)continue;
    const e=Math.min(1,Math.max(0,(vh-r.top)/(vh*.62)));
    const p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));
    el.style.setProperty("--e",ease(e).toFixed(4));
    el.style.setProperty("--p",p.toFixed(4));
  }
}
const go=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
addEventListener("scroll",go,{passive:true});addEventListener("resize",go);
reduced.addEventListener?.("change",go);
go();
})();
/* Galería de fauna fija: el scroll vertical recorre las tarjetas (avanza y retrocede). */
(()=>{
"use strict";
const sec=document.querySelector(".gs-sanct .gs-fauna");
if(!sec||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const rail=sec.querySelector(".gsr-rail");if(!rail)return;
const stick=document.createElement("div");stick.className="gs-pin-stick";
while(sec.firstChild)stick.appendChild(sec.firstChild);sec.appendChild(stick);
sec.classList.add("gs-pin");document.querySelector(".gs-sanct")?.classList.add("gs-pin-host");
let len=0,max=0,ticking=false;
const head=()=>document.querySelector(".header")?.offsetHeight||68;
function measure(){max=Math.max(0,rail.scrollWidth-rail.clientWidth);len=max*1.15;sec.style.setProperty("--pin",len+"px");go()}
function frame(){ticking=false;const t=sec.getBoundingClientRect().top-head();const pr=Math.min(1,Math.max(0,-t/len||0));rail.scrollLeft=pr*max;sec.style.setProperty("--pr",pr.toFixed(4))}
const go=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
addEventListener("scroll",go,{passive:true});addEventListener("resize",measure);addEventListener("load",measure);
sec.querySelectorAll("[data-gsr-prev],[data-gsr-next]").forEach(b=>b.addEventListener("click",e=>{e.stopImmediatePropagation();e.preventDefault();const n=rail.querySelectorAll(".gsr-card").length;scrollBy({top:(b.hasAttribute("data-gsr-next")?1:-1)*len/Math.max(1,n-1),behavior:"smooth"})},true));
measure();setTimeout(measure,1200);
})();
