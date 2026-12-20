/* GS-WEB-07 · 08 · 10 — rails cinematográficos, revelados y visor del croquis. Sin dependencias. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
document.documentElement.classList.add("js-gsr");

/* ---- Rails horizontales (amenidades y fauna) ---- */
document.querySelectorAll("[data-gsr]").forEach(root=>{
  const rail=root.querySelector(".gsr-rail"),cards=[...rail.querySelectorAll(".gsr-card")];
  const prev=root.querySelector("[data-gsr-prev]"),next=root.querySelector("[data-gsr-next]");
  const cur=root.querySelector("[data-gsr-cur]"),bar=root.querySelector(".gsr-bar");
  const total=cards.length;let active=-1,ticking=false,visible=false;
  const pad=n=>String(n).padStart(2,"0");
  function setActive(i){
    if(i===active)return;active=i;
    cards.forEach((c,k)=>c.classList.toggle("is-active",k===i));
    if(cur)cur.textContent=pad(i+1);
    if(prev)prev.disabled=i<=0; if(next)next.disabled=i>=total-1;
    const c=cards[i];
    /* precarga solo la siguiente tarjeta */
    const n=cards[i+1]; n?.querySelectorAll("img[loading=lazy]").forEach(im=>im.loading="eager");
  }
  function frame(){
    ticking=false;
    const r=rail.getBoundingClientRect(),center=r.left+Math.min(r.width,innerWidth)*.38;
    let best=0,bd=1e9;
    cards.forEach((c,k)=>{
      const cr=c.getBoundingClientRect(),mid=cr.left+cr.width/2,d=Math.abs(cr.left-r.left-parseFloat(getComputedStyle(rail).scrollPaddingLeft||0));
      if(d<bd){bd=d;best=k}
      if(!reduced.matches&&cr.right>-50&&cr.left<innerWidth+50){
        const off=(mid-(r.left+r.width/2))/r.width; c.style.setProperty("--px",(-off*28).toFixed(2)+"px");
      }
    });
    if(rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4)best=total-1;
    setActive(best);
    if(bar){const max=Math.max(1,rail.scrollWidth-rail.clientWidth);bar.style.setProperty("--p",Math.max(1/total,Math.min(1,(rail.scrollLeft/max)*(1-1/total)+1/total)).toFixed(3))}
  }
  const schedule=()=>{if(!ticking&&visible){ticking=true;requestAnimationFrame(frame)}};
  rail.addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);
  const step=d=>{const c=cards[Math.max(0,Math.min(total-1,active+d))];rail.scrollTo({left:c.offsetLeft-cards[0].offsetLeft,behavior:reduced.matches?"auto":"smooth"})};
  prev?.addEventListener("click",()=>step(-1));next?.addEventListener("click",()=>step(1));
  rail.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){e.preventDefault();step(1)}else if(e.key==="ArrowLeft"){e.preventDefault();step(-1)}});
  if("IntersectionObserver" in window){
    new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;if(visible)schedule()}),{rootMargin:"200px 0px"}).observe(rail);
  }else visible=true;
  visible=true;frame();visible=false;
});

/* ---- Revelados (titulares con máscara, croquis) ---- */
const targets=document.querySelectorAll(".gs-reveal,.gsl-map,.gsw-head,.gsp-copy,.gsf-visual");
if("IntersectionObserver" in window&&!reduced.matches){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("is-in");io.unobserve(e.target)}}),{threshold:.18});
  targets.forEach(t=>io.observe(t));
}else targets.forEach(t=>t.classList.add("is-in"));

/* ---- Visor del croquis (pantalla completa con zoom y arrastre nativo) ---- */
const dlg=document.getElementById("gsl-dialog");
if(dlg){
  const pan=dlg.querySelector(".gsl-pan"),img=pan.querySelector("img");let z=1;
  const set=v=>{z=Math.max(1,Math.min(3.2,v));pan.style.setProperty("--zw",(z*100)+"%");dlg.querySelector("[data-gsl-out]").disabled=z<=1;dlg.querySelector("[data-gsl-in]").disabled=z>=3.2};
  document.querySelectorAll("[data-gsl-open]").forEach(b=>b.addEventListener("click",()=>{if(!img.src)img.src=img.dataset.src;dlg.showModal();set(innerWidth<700?2.2:1)}));
  dlg.querySelector("[data-gsl-in]").addEventListener("click",()=>set(z+.6));
  dlg.querySelector("[data-gsl-out]").addEventListener("click",()=>set(z-.6));
  let down=null;
  pan.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;down={x:e.clientX,y:e.clientY,l:pan.scrollLeft,t:pan.scrollTop};pan.setPointerCapture(e.pointerId);pan.style.cursor="grabbing"});
  pan.addEventListener("pointermove",e=>{if(!down)return;pan.scrollLeft=down.l-(e.clientX-down.x);pan.scrollTop=down.t-(e.clientY-down.y)});
  const up=()=>{down=null;pan.style.cursor=""};pan.addEventListener("pointerup",up);pan.addEventListener("pointercancel",up);
}
})();
/* Master plan: revelado al entrar */
(()=>{const s=document.getElementById("master-plan");if(!s)return;if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches){s.classList.add("mp-in");return}
const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){s.classList.add("mp-in");io.disconnect()}},{threshold:.2});io.observe(s)})();
/* Vistas previas de video: cargan y se reproducen en silencio solo cuando están en pantalla */
(()=>{const vids=[...document.querySelectorAll(".gs-vp video,video.gs-bgvid")];if(!vids.length)return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const load=v=>{if(v.dataset.src){v.src=v.dataset.src;v.removeAttribute("data-src")}};
if(reduced||!("IntersectionObserver" in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){load(v);v.muted=true;const p=v.play();p&&p.catch(()=>{})}else if(!v.paused)v.pause()}),{rootMargin:"150px 0px",threshold:.15});
vids.forEach(v=>io.observe(v));
document.addEventListener("visibilitychange",()=>{if(document.hidden)vids.forEach(v=>v.pause())});
})();
