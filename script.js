const rojo=["#a4243b","#fff6ee"], crema=["#fbf1df","#0d2b24"], verde=["#0d2b24","#fbf1df"], oro=["#f2b441","#2a1608"];
const nota = p => p.nota ? `<p class="nota">${p.nota}</p>` : "";
const pantallas = [
  { c:rojo, html:`<h1>${ELLA}, te preparé algo</h1><p>Toca para abrir 💌</p>` },
  { c:verde, ...INICIO, html:`<div class="big">2026</div><h1>Nuestro año</h1>${nota(INICIO)}` },
  ...CIFRAS.map((p,n)=>({ c:[oro,rojo,crema][n%3], ...p, html:`<div class="big">${p.numero}</div><h1>${p.texto}</h1>${nota(p)}` })),
  ...RECUERDOS.map((p,n)=>({ c:[crema,verde,rojo][n%3], ...p, html:`<figure><img src="fotos/${p.foto}" alt="${p.texto}"><figcaption>${p.texto}</figcaption></figure>${nota(p)}` })),
  { c:crema, ...CARTA, html:`<h1>Para ti</h1><p class="carta">${CARTA.texto}</p><p>Con amor, ${YO}</p>` },
  { c:verde, poema:true, html:`<div class="lienzo" style="background-image:url('fotos/${POEMA.imagen}')"><p class="poema"></p></div>` },
];

const lista = l => `<ul class="lista">${l.map(t=>`<li>${t}</li>`).join("")}</ul>`;
// los paneles nuevos van antes de la carta y el poema
pantallas.splice(-2, 0,
  ...ALBUMES.map((p,n)=>({ c:[verde,oro,rojo][n%3], html:`<h1>${p.titulo}</h1><div class="album">${p.fotos.map(f=>`<img src="fotos/${f}" alt="${f}">`).join("")}</div>${nota(p)}` })),
  { c:crema, html:`<h1>Donde hemos estado 🗺️</h1><div id="mapa"></div>` },
  { c:oro, html:`<h1>Frases patrimonio</h1>${typeof FRASE_IMAGEN!=="undefined"&&FRASE_IMAGEN?`<figure class="suelta"><img src="fotos/${FRASE_IMAGEN}" alt="Frase patrimonio"></figure>`:""}${lista(FRASES)}` },
  { c:verde, html:`<h1>Cosas que hemos aprendido</h1>${lista(APRENDIDO)}` },
);

// aviso de audífonos justo antes del poema (la última página)
pantallas.splice(-1, 0, { c:rojo, html:`<div class="big">🎧</div><h1>Antes de seguir, ${ELLA}</h1><p>Para la siguiente página, ponte tus audífonos para escuchar el mensaje que te dejé.</p><p>Cuando estés lista, toca la pantalla.</p>` });

function mapa(){
  const el=document.getElementById("mapa");
  if(!el) return;
  el.onclick=e=>e.stopPropagation(); // tocar el mapa no cambia de página
  if(!window.L){ el.innerHTML=lista(LUGARES.map(p=>p.nombre)); return; }
  const m=L.map(el);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap"}).addTo(m);
  const marcas=LUGARES.map(p=>L.circleMarker([p.lat,p.lng],{color:"#a4243b",fillOpacity:.8}).bindPopup(p.nombre).addTo(m));
  m.fitBounds(L.featureGroup(marcas).getBounds().pad(.2));
}

const main=document.querySelector("main"), escena=document.getElementById("escena"), barras=document.getElementById("barras");
const voz=new Audio();
let i=0, reloj;

function escribe(){
  const p=escena.querySelector(".poema"), t=POEMA.texto;
  const inicio=Date.now();
  voz.src="audio/"+POEMA.voz;
  voz.play().catch(()=>{});
  reloj=setInterval(()=>{
    // sigue el ritmo de tu voz; si no hay audio, escribe a velocidad fija
    const avance = voz.duration ? voz.currentTime/voz.duration : (Date.now()-inicio)/(t.length*70);
    p.textContent=t.slice(0, Math.ceil(t.length*avance));
    p.scrollTop=p.scrollHeight;
    if(avance>=1) clearInterval(reloj);
  },50);
}

function pinta(){
  const s=pantallas[i];
  clearInterval(reloj); voz.pause(); voz.removeAttribute("src"); voz.load();
  main.style.setProperty("--bg",s.c[0]); main.style.setProperty("--fg",s.c[1]);
  escena.innerHTML=s.html;
  mapa();
  barras.innerHTML=pantallas.map((_,n)=>`<i class="${n<=i?"on":""}"></i>`).join("");
  barras.style.zIndex=1;
}

function muestra(){
  pinta();
  if(pantallas[i].poema) escribe();
}

const falta=()=>ABRE ? new Date(ABRE)-Date.now() : 0;
function espera(){
  const s=Math.ceil(falta()/1000);
  if(s<=0) return pinta();
  main.style.setProperty("--bg",verde[0]); main.style.setProperty("--fg",verde[1]);
  escena.innerHTML=`<h1>Todavía no, ${ELLA} 🎁</h1><p>Se abre en ${Math.floor(s/86400)}d ${Math.floor(s/3600)%24}h ${Math.floor(s/60)%60}m ${s%60}s</p>`;
  setTimeout(espera,1000);
}

function avanza(atras){
  const n=i+(atras?-1:1);
  if(falta()>0 || n<0 || n>=pantallas.length) return;
  i=n; muestra();
}
main.onclick=e=>avanza(e.clientX-main.getBoundingClientRect().left < main.clientWidth*.3);
main.onkeydown=e=>{ if(["Enter"," ","ArrowRight","ArrowLeft"].includes(e.key)){e.preventDefault();avanza(e.key==="ArrowLeft")} };
espera();