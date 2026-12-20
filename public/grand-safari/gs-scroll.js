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
/* Galerías fijas (fauna y amenidades): el scroll vertical recorre las tarjetas, avanza y retrocede. */
(()=>{
"use strict";
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const head=()=>document.querySelector(".header")?.offsetHeight||68;
function pin(sec,navRoot,host){
  if(!sec)return;const rail=sec.querySelector(".gsr-rail");if(!rail)return;
  const stick=document.createElement("div");stick.className="gs-pin-stick";
  while(sec.firstChild)stick.appendChild(sec.firstChild);sec.appendChild(stick);
  sec.classList.add("gs-pin");host?.classList.add("gs-pin-host");
  let len=0,max=0,ticking=false;
  function measure(){max=Math.max(0,rail.scrollWidth-rail.clientWidth);len=max*1.15;sec.style.setProperty("--pin",len+"px");go()}
  function frame(){ticking=false;const t=sec.getBoundingClientRect().top-head();const pr=len?Math.min(1,Math.max(0,-t/len)):0;rail.scrollLeft=pr*max;sec.style.setProperty("--pr",pr.toFixed(4))}
  const go=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
  addEventListener("scroll",go,{passive:true});addEventListener("resize",measure);addEventListener("load",measure);
  navRoot.querySelectorAll("[data-gsr-prev],[data-gsr-next]").forEach(b=>b.addEventListener("click",e=>{e.stopImmediatePropagation();e.preventDefault();const n=rail.querySelectorAll(".gsr-card").length;scrollBy({top:(b.hasAttribute("data-gsr-next")?1:-1)*len/Math.max(1,n-1),behavior:"smooth"})},true));
  measure();setTimeout(measure,1200);
}
const fauna=document.querySelector(".gs-sanct .gs-fauna");pin(fauna,fauna,document.querySelector(".gs-sanct"));
const amen=document.querySelector(".gs-amen");pin(amen?.querySelector(".gs-amen-pin"),amen,amen);
})();
/* Videos controlados por el scroll: bajar avanza el video, subir lo regresa. */
(()=>{
"use strict";
const vids=[...document.querySelectorAll(".gs-vp video")];if(!vids.length)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const state=new Map(vids.map(v=>[v,{cur:0,ready:false}]));
function load(v){if(!v.dataset.src)return;v.preload="auto";v.src=v.dataset.src;v.removeAttribute("data-src");v.muted=true;v.load();
  v.addEventListener("loadeddata",()=>{st0(v);go()},{once:true})}
function st0(v){if(state.get(v).primed)return;state.get(v).primed=true;const p=v.play();if(p&&p.then)p.then(()=>{v.pause();go()}).catch(()=>{});}
if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){load(e.target);io.unobserve(e.target)}}),{rootMargin:"700px 0px"});vids.forEach(v=>io.observe(v))}else vids.forEach(load);
if(reduced)return;
let ticking=false;
function frame(){ticking=false;const vh=innerHeight;let again=false;
  for(const v of vids){const st=state.get(v);if(v.readyState<2||!v.duration)continue;
    const r=(v.closest(".gs-vp")||v).getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)continue;
    if(!v.paused&&st.primed)v.pause();
    const p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));const target=p*(v.duration-.08);
    st.cur+= (target-st.cur)*.35; if(Math.abs(target-st.cur)>.02)again=true; else st.cur=target;
    if(Math.abs(v.currentTime-st.cur)>.03){try{v.currentTime=st.cur}catch(e){}}
  }
  if(again)go();
}
const go=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
addEventListener("scroll",go,{passive:true});addEventListener("resize",go);go();
})();
/* Íconos de características: trazo dibujado por el scroll */
document.querySelectorAll('[data-sp~="feat"] svg path,[data-sp~="feat"] svg circle,[data-sp~="feat"] svg rect,[data-sp~="feat"] svg line,[data-sp~="feat"] svg polyline').forEach(el=>el.setAttribute("pathLength","100"));
