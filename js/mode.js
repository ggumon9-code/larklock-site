/* Daylight / Lamplight switch. Order: #light or #dark in the address, then the visitor's saved choice, then the system setting. */
(function(){
  const root=document.documentElement;
  const LOOK={light:{amb:'.30',light:'#FFF3E2',shc:'rgba(40,24,12,',shadow:'.45'},dark:{amb:'.14',light:'#FFD6A0',shc:'rgba(0,0,0,',shadow:'.9'}};
  let saved=null;try{saved=localStorage.getItem('lk-mode');}catch(e){}
  const fromHash=/^#(light|dark)$/.test(location.hash)?location.hash.slice(1):null;
  let mode=fromHash||saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  function apply(m){
    mode=m;root.dataset.mode=m;
    document.querySelectorAll('canvas[data-relight]').forEach(c=>{Object.assign(c.dataset,LOOK[m]);c.relight&&c.relight.redraw();});
    document.querySelectorAll('.mode').forEach(b=>{b.setAttribute('aria-pressed',m==='dark');b.setAttribute('aria-label',m==='dark'?'Switch to daylight':'Switch to lamplight');});
  }
  apply(mode);
  document.addEventListener('click',e=>{const b=e.target.closest('.mode');if(!b)return;apply(mode==='dark'?'light':'dark');try{localStorage.setItem('lk-mode',mode);}catch(err){}});
  const lamp=document.querySelector('.lamp');
  if(lamp)addEventListener('pointermove',e=>{lamp.style.setProperty('--x',e.clientX+'px');lamp.style.setProperty('--y',e.clientY+'px');});
})();
