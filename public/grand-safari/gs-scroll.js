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
/* Galerías (amenidades y fauna): el scroll vertical las recorre de lado, avanza y retrocede. Sin fijar la sección: no deja espacios en blanco. */
(()=>{
"use strict";
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const head=()=>document.querySelector(".header")?.offsetHeight||68;
function drive(root){
  const rail=root?.querySelector(".gsr-rail");if(!rail)return;
  rail.classList.add("gs-drive");let ticking=false,max=0,step=0;
  const n=rail.querySelectorAll(".gsr-card").length;
  function measure(){max=Math.max(0,rail.scrollWidth-rail.clientWidth);step=max/Math.max(1,n-1);go()}
  function frame(){ticking=false;const r=rail.getBoundingClientRect(),vh=innerHeight,h0=head();
    const start=vh*.92,end=h0+8;const t=Math.min(1,Math.max(0,(start-r.top)/(start-end)));
    const e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;rail.scrollLeft=e*max}
  const go=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
  addEventListener("scroll",go,{passive:true});addEventListener("resize",measure);addEventListener("load",measure);
  root.querySelectorAll("[data-gsr-prev],[data-gsr-next]").forEach(b=>b.addEventListener("click",e=>{e.stopImmediatePropagation();e.preventDefault();const r=rail.getBoundingClientRect(),span=innerHeight*.92-head()-8;scrollBy({top:(b.hasAttribute("data-gsr-next")?1:-1)*span/Math.max(1,n-1),behavior:"smooth"})},true));
  measure();setTimeout(measure,1200);
}
drive(document.querySelector(".gs-sanct .gs-fauna"));drive(document.querySelector(".gs-amen"));
})();
/* Videos: al llegar con el scroll, la vista previa se abre y se reproduce sola (en silencio); al salir se pausa. */
(()=>{
"use strict";
const vids=[...document.querySelectorAll(".gs-vp video")];if(!vids.length||!("IntersectionObserver" in window))return;
const load=v=>{if(v.dataset.src){v.src=v.dataset.src;v.removeAttribute("data-src")}v.muted=true;v.loop=true;v.playsInline=true};
const pre=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){load(e.target);pre.unobserve(e.target)}}),{rootMargin:"600px 0px"});
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target,b=v.closest(".gs-vp");if(e.isIntersecting){load(v);b?.classList.add("is-open");const p=v.play();p&&p.catch(()=>{})}else{b?.classList.remove("is-open");v.pause()}}),{threshold:.45});
vids.forEach(v=>{pre.observe(v);io.observe(v)});
/* el scroll es el play: al llegar a cada video se abre en pantalla completa (una vez por video) */
const opened=new Set();let lastY=scrollY,down=true;addEventListener("scroll",()=>{down=scrollY>lastY;lastY=scrollY},{passive:true});
const auto=new IntersectionObserver(es=>es.forEach(e=>{const b=e.target;
  if(!e.isIntersecting||!down||opened.has(b)||document.getElementById("gs-intro")||document.querySelector("dialog[open]"))return;
  opened.add(b);b.click();
  const pl=document.getElementById("film-video");setTimeout(()=>{if(pl&&pl.paused){pl.muted=true;const p=pl.play();p&&p.catch(()=>{})}},350);
}),{threshold:.85});
document.querySelectorAll(".gs-vp[data-film]").forEach(b=>auto.observe(b));
document.getElementById("film-dialog")?.addEventListener("close",()=>{const pl=document.getElementById("film-video");if(pl)pl.muted=false});
document.addEventListener("visibilitychange",()=>{if(document.hidden)vids.forEach(v=>v.pause())});
})();
/* Íconos de características: trazo dibujado por el scroll */
document.querySelectorAll('[data-sp~="feat"] svg path,[data-sp~="feat"] svg circle,[data-sp~="feat"] svg rect,[data-sp~="feat"] svg line,[data-sp~="feat"] svg polyline').forEach(el=>el.setAttribute("pathLength","100"));
