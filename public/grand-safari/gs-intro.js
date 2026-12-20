/* GS-INTRO: se muestra una vez por sesión; se abre con clic, Enter, Espacio o Escape. */
(()=>{
 const el=document.getElementById("gs-intro"); if(!el)return;
 let seen=false; try{seen=sessionStorage.getItem("gs-intro")==="1"}catch(e){}
 if(seen){el.remove();return}
 const root=document.documentElement; root.classList.add("gsi-lock");
 const btn=el.querySelector(".gsi-btn"); 
 let opened=false;
 function open(){
   if(opened)return; opened=true;
   try{sessionStorage.setItem("gs-intro","1")}catch(e){}
   el.classList.add("is-open"); root.classList.remove("gsi-lock");
   const hv=document.getElementById("hero-video"); if(hv){hv.currentTime=0;hv.play().catch(()=>{})}
   const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
   setTimeout(()=>el.remove(),reduced?450:2100);
   document.querySelector("#inicio .hero-content")?.animate?.([{opacity:0,transform:"translateY(30px) scale(.98)"},{opacity:1,transform:"none"}],{duration:reduced?0:1400,delay:reduced?0:700,easing:"cubic-bezier(.2,.7,.2,1)",fill:"backwards"});
 }
 ["pointerdown","touchstart","click"].forEach(t=>el.addEventListener(t,e=>{if(e.type!=="click")e.preventDefault();open()},{passive:false}));
 document.addEventListener("keydown",e=>{if(!opened&&["Enter"," ","Escape"].includes(e.key)){e.preventDefault();open()}});
})();
