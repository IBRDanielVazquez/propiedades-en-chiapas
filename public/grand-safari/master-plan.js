/* GS-WEB-09, native responsive viewer; no external services or libraries. */
(()=>{
 "use strict";
 const el=id=>document.getElementById(id);
 const canvas=el("mp-canvas"),world=el("mp-world"),img=el("mp-image"),dialog=el("plan-dialog");
 if(!canvas||!world||!dialog)return;
 const panel=el("mp-experience"),inline=el("mp-inline"),full=el("mp-fullscreen"),gesture=el("mp-gestures");
 const ratio=1120/2110, maxZoom=4;
 let zoom=1,tx=0,ty=0,baseW=1,baseH=1,selected=null,enabled=false,highRequested=false,mediumLoaded=false,dragged=false;
 const pointers=new Map();
 let last=null;
 const markers=[...panel.querySelectorAll(".mp-marker")];
 const buttons=[...panel.querySelectorAll("[data-mp-point]")];
 const points=new Map(markers.map(m=>[m.dataset.mpPoint,{
   x:parseFloat(m.style.getPropertyValue("--x"))/100,
   y:parseFloat(m.style.getPropertyValue("--y"))/100,
   name:m.getAttribute("aria-label")
 }]));
 function constrain(){
   const maxX=Math.max(0,(baseW*zoom-canvas.clientWidth)/2+50);
   const maxY=Math.max(0,(baseH*zoom-canvas.clientHeight)/2+50);
   tx=Math.max(-maxX,Math.min(maxX,tx));ty=Math.max(-maxY,Math.min(maxY,ty));
   if(zoom<=1){tx=0;ty=0;}
 }
 function paint(){
   constrain();
   world.style.transform=`translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px)) scale(${zoom})`;
   world.style.setProperty("--mp-inverse",1/zoom);
   el("mp-scale").textContent=`${Math.round(zoom*100)} %`;
   el("mp-out").disabled=zoom<=1.001;el("mp-in").disabled=zoom>=maxZoom-.001;
 }
 function resize(){
   if(!canvas.clientWidth||!canvas.clientHeight)return;
   const old=baseW;
   baseW=Math.max(1,Math.min(canvas.clientWidth-44,(canvas.clientHeight-28)*ratio));
   baseH=baseW/ratio;
   world.style.width=baseW+"px";
   if(old>1){tx*=baseW/old;ty*=baseW/old;}
   paint();
 }
 function loadAsset(name,fallback,onComplete){
   const candidate=new Image();
   candidate.decoding="async";
   candidate.onload=()=>{if(onComplete())img.src=candidate.src;};
   candidate.onerror=()=>{if(fallback){loadAsset(fallback,null,onComplete);}};
   candidate.src="assets/master-plan/"+name;
 }
 function medium(){
   if(mediumLoaded||highRequested)return;mediumLoaded=true;
   loadAsset("master-plan-web-mobile.avif","master-plan-web-mobile.webp",()=>!highRequested);
 }
 function high(){
   if(highRequested)return;highRequested=true;img.loading="eager";
   loadAsset("master-plan-web-desktop.avif","master-plan-web-desktop.webp",()=>true);
 }
 function setEnabled(value){
   enabled=value;
   canvas.classList.toggle("mp-active",value);
   gesture.setAttribute("aria-pressed",String(value));
   gesture.querySelector("span").textContent=value?"Salir de exploración":"Explorar con gestos";
   if(value)high();
   else{pointers.clear();last=null;canvas.classList.remove("mp-drag");}
 }
 function setZoom(next,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
   next=Math.max(1,Math.min(maxZoom,next));
   const cx=x-canvas.clientWidth/2,cy=y-canvas.clientHeight/2;
   const k=next/zoom;tx=cx-(cx-tx)*k;ty=cy-(cy-ty)*k;zoom=next;
   if(zoom>1)high();paint();
 }
 function clearSelection(){
   selected=null;el("mp-active-label").hidden=true;buttons.forEach(b=>b.setAttribute("aria-pressed","false"));
   el("mp-selection").replaceChildren(Object.assign(document.createElement("p"),{textContent:"Seleccione un punto para localizarlo en el plano."}));
 }
 function reset(){zoom=1;tx=ty=0;clearSelection();paint();}
 function choose(id){
   const point=points.get(id);if(!point)return;
   selected=id;const activeLabel=el("mp-active-label");activeLabel.textContent=point.name;activeLabel.hidden=false;buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mpPoint===id)));
   high();zoom=Math.max(2.1,zoom);
   tx=-(point.x-.5)*baseW*zoom;ty=-(point.y-.5)*baseH*zoom;
   paint();
   if(!dialog.open){const r=canvas.getBoundingClientRect();if(r.top<80||r.bottom>innerHeight){const t=innerWidth<=800?panel:canvas;scrollTo({top:t.getBoundingClientRect().top+scrollY-78,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}
   const title=Object.assign(document.createElement("strong"),{textContent:point.name});
   const desc=Object.assign(document.createElement("p"),{textContent:id==="d"?"Área indicada en el plano del brochure.":"Ubicación proyectada, identificada en el brochure original."});
   el("mp-selection").replaceChildren(title,desc);
 }
 buttons.forEach(b=>b.addEventListener("click",e=>{if(dragged&&b.classList.contains("mp-marker")){e.preventDefault();return;}choose(b.dataset.mpPoint);if(b.classList.contains("mp-legend-item")&&matchMedia("(max-width:800px)").matches){canvas.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});}}));
 el("mp-in").onclick=()=>{setEnabled(true);setZoom(zoom*1.4);};
 el("mp-out").onclick=()=>setZoom(zoom/1.4);
 el("mp-reset").onclick=()=>{reset();if(!dialog.open)setEnabled(false);};
 gesture.onclick=()=>setEnabled(!enabled);
 el("mp-full").onclick=()=>{
   high();full.append(panel);dialog.showModal();setEnabled(true);requestAnimationFrame(resize);
 };
 dialog.addEventListener("close",()=>{
   inline.append(panel);setEnabled(false);requestAnimationFrame(()=>{resize();el("mp-full").focus({preventScroll:true});});
 });
 canvas.addEventListener("wheel",e=>{
   if(!enabled&&!e.ctrlKey)return;e.preventDefault();let r=canvas.getBoundingClientRect();
   setZoom(zoom*Math.exp(-e.deltaY*.0018),e.clientX-r.left,e.clientY-r.top);
 },{passive:false});
 function pointerStats(){
   const pp=[...pointers.values()];if(!pp.length)return null;
   if(pp.length===1)return {x:pp[0].x,y:pp[0].y,d:0};
   return {x:(pp[0].x+pp[1].x)/2,y:(pp[0].y+pp[1].y)/2,d:Math.hypot(pp[0].x-pp[1].x,pp[0].y-pp[1].y)};
 }
 canvas.addEventListener("pointerdown",e=>{
   if((e.pointerType==="mouse"&&e.button!==0)||e.target.closest("button")||(!enabled&&e.pointerType!=="mouse"))return;
   if(!enabled&&zoom<=1)return;
   dragged=false;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   canvas.setPointerCapture?.(e.pointerId);last=pointerStats();canvas.classList.add("mp-drag");
 });
 canvas.addEventListener("pointermove",e=>{
   if(!pointers.has(e.pointerId))return;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const cur=pointerStats();
   if(!last||!cur){last=cur;return;}
   if(Math.hypot(cur.x-last.x,cur.y-last.y)>2)dragged=true;
   if(cur.d>0&&last.d>0){
     let r=canvas.getBoundingClientRect();
     setZoom(zoom*cur.d/last.d,cur.x-r.left,cur.y-r.top);dragged=true;
   }
   tx+=cur.x-last.x;ty+=cur.y-last.y;paint();last=cur;
 });
 function end(e){pointers.delete(e.pointerId);last=pointerStats();if(!pointers.size){canvas.classList.remove("mp-drag");setTimeout(()=>dragged=false,0);}}
 ["pointerup","pointercancel","lostpointercapture"].forEach(name=>canvas.addEventListener(name,end));
 canvas.addEventListener("keydown",e=>{
   if(e.target!==canvas)return;
   const keys={ArrowLeft:[45,0],ArrowRight:[-45,0],ArrowUp:[0,45],ArrowDown:[0,-45]};
   if(e.key==="+"||e.key==="="){e.preventDefault();setZoom(zoom*1.4);}
   else if(e.key==="-"){e.preventDefault();setZoom(zoom/1.4);}
   else if(e.key==="Home"){e.preventDefault();reset();}
   else if(keys[e.key]&&zoom>1){e.preventDefault();tx+=keys[e.key][0];ty+=keys[e.key][1];paint();}
 });
 if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);
 else window.addEventListener("resize",resize);
 if("IntersectionObserver" in window){
   const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){if(!navigator.connection?.saveData)medium();io.disconnect();}},{rootMargin:"100px"});
   io.observe(canvas);
 }else medium();
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 if(!reduced.matches&&!navigator.connection?.saveData){
   canvas.addEventListener("pointermove",e=>{
     if(e.pointerType!=="mouse"||pointers.size)return;const r=canvas.getBoundingClientRect();
     canvas.style.setProperty("--mp-light",`${((e.clientY-r.top)/r.height-.5)*10}px`);
   });
 }
 resize();
})();
