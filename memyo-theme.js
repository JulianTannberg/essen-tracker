/* MEMYO – nur lokale Darstellungseinstellung, getrennt von allen App-Daten. */
(function(){
  "use strict";
  const KEY="memyo.essence.appearance.v1";
  const themes={nature:{name:"Essence / Natur"},petrol:{name:"Jahreskreis / Petrol & Gold",meta:"#10191C"}};
  const root=document.documentElement;
  const meta=document.querySelector('meta[name="theme-color"]');
  const originalMeta=meta?.getAttribute("content");
  let current="nature";
  const normalize=value=>Object.hasOwn(themes,value)?value:"nature";
  function apply(value){
    current=normalize(value);
    root.dataset.memyoTheme=current;
    if(meta&&originalMeta)meta.setAttribute("content",themes[current].meta||originalMeta);
    document.querySelectorAll('input[name="memyoAppearance"]').forEach(r=>{r.checked=r.value===current});
  }
  function read(){try{return normalize(localStorage.getItem(KEY))}catch{return "nature"}}
  apply(read());
  function mount(){
    apply(current);
    const options=document.getElementById("memyoAppearance");
    if(!options)return;
    options.addEventListener("change",event=>{
      const r=event.target;
      if(r.name!=="memyoAppearance"||!r.checked)return;
      apply(r.value);
      const status=document.getElementById("memyoThemeStatus");
      try{localStorage.setItem(KEY,current);if(status)status.textContent=""}
      catch{if(status)status.textContent="Design geändert; dauerhafte Speicherung ist in diesem Browser nicht verfügbar."}
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
  window.addEventListener("storage",e=>{if(e.key===KEY||e.key===null)apply(read())});
  window.addEventListener("pageshow",e=>{if(e.persisted)apply(read())});
})();
