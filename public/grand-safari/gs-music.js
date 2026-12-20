/* Música de fondo: arranca con el primer toque (botón "Entrar"), se pausa cuando suena cualquier video y se reanuda al cerrarlo. */
(()=>{
"use strict";
const a=new Audio("assets/musica-fondo.mp3?v=1");window.__gsMusic=a;a.loop=true;a.preload="auto";a.volume=.55;
let wanted=true,started=false;const KEY="gs-music";
try{if(sessionStorage.getItem(KEY)==="off")wanted=false}catch(e){}
const btn=document.createElement("button");btn.type="button";btn.className="gs-music";
btn.innerHTML='<span class="gs-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="gs-music-t">Música</span>';
document.body.appendChild(btn);
const loud=()=>[...document.querySelectorAll("video")].some(v=>!v.muted&&!v.paused&&!v.ended);
function sync(){
  const on=wanted&&!loud()&&!document.hidden;
  if(on&&a.paused&&started)a.play().catch(()=>{});
  if(!on&&!a.paused)a.pause();
  btn.classList.toggle("is-on",wanted);btn.setAttribute("aria-pressed",String(wanted));
  btn.setAttribute("aria-label",wanted?"Silenciar música":"Activar música");
}
function start(){if(started)return;started=true;btn.classList.add("is-ready");sync()}
["pointerdown","keydown","touchend"].forEach(t=>addEventListener(t,start,{once:true,capture:true}));
btn.addEventListener("click",e=>{e.stopPropagation();started=true;btn.classList.add("is-ready");wanted=!wanted;try{sessionStorage.setItem(KEY,wanted?"on":"off")}catch(e){}sync()});
["play","playing","pause","ended","volumechange"].forEach(t=>document.addEventListener(t,e=>{if(e.target!==a&&e.target.tagName==="VIDEO")sync()},true));
document.addEventListener("close",e=>{if(e.target.tagName==="DIALOG")setTimeout(sync,60)},true);
document.addEventListener("visibilitychange",sync);
sync();
})();
