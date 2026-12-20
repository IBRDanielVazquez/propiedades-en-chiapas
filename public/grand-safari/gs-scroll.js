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
