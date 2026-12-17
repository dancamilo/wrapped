// Transiciones e interacciones
(() => {
const main=document.querySelector("main"), escena=document.getElementById("escena");
const quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;

const TRANSICIONES=[
  [{opacity:0,transform:"translateX(100%)"},{opacity:1,transform:"none"}],
  [{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],
  [{opacity:0,transform:"translateY(60px) rotate(6deg)"},{opacity:1,transform:"none"}],
  [{clipPath:"circle(0%)"},{clipPath:"circle(150%)"}],
];
const anima=(el,k,delay=0,dur=600)=>el.animate(k,{duration:dur,delay,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"});

function cuenta(el){ // los números suben desde 0
  const fin=el.textContent, n=Number(fin.replace(/\./g,""));
  if(!n) return;
  const t0=performance.now();
  (function paso(t){
    const a=Math.min(Math.max((t-t0)/1200,0),1);
    el.textContent=a<1 ? Math.round(n*a).toLocaleString("es-CO") : fin;
    if(a<1) requestAnimationFrame(paso);
  })(t0);
}

function lluvia(x,y,cantidad,emoji="❤️"){
  if(quieto) return;
  for(let k=0;k<cantidad;k++){
    const s=document.createElement("span");
    s.className="particula"; s.textContent=emoji;
    s.style.left=x+"px"; s.style.top=y+"px";
    document.body.append(s);
    s.animate([{opacity:1,transform:"none"},{opacity:0,transform:`translate(${(Math.random()-.5)*220}px,${-60-Math.random()*200}px) rotate(${Math.random()*90-45}deg)`}],
      {duration:900+Math.random()*600,easing:"ease-out"}).onfinish=()=>s.remove();
  }
}

let pagina=0;
function entra(){
  if(falta()>0 || quieto) return;
  const k=TRANSICIONES[pagina++%TRANSICIONES.length];
  [...escena.children].forEach((el,n)=>anima(el,k,n*150));
  escena.querySelectorAll(".album img, figure img, .lista li").forEach((el,n)=>
    anima(el,[{opacity:0,transform:`scale(.3) rotate(${n%2?12:-12}deg)`},{opacity:1,transform:"none"}],300+n*180));
  escena.querySelectorAll(".big").forEach(cuenta);
  if(escena.textContent.includes("Te amo") || escena.querySelector(".lienzo")) lluvia(innerWidth/2,innerHeight*.8,25);
}
new MutationObserver(entra).observe(escena,{childList:true});

// tocar una foto la amplía; tocar otra vez la cierra
main.addEventListener("click",e=>{
  if(e.target.tagName!=="IMG" || !e.target.closest(".album, figure")) return lluvia(e.clientX,e.clientY,6);
  e.stopPropagation();
  const v=document.createElement("div");
  v.className="visor";
  v.append(e.target.cloneNode());
  v.onclick=()=>v.remove();
  document.body.append(v);
  anima(v.firstChild,[{opacity:0,transform:"scale(.5)"},{opacity:1,transform:"none"}],0,350);
},true);
})();