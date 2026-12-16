/* MEMYO photo cards: catalog identity, local transfer and dependency-free ZIP. */
(function(){
"use strict";
const catalog=window.MEMYO_PUBLIC_RECIPES||{recipes:[],menus:[],blocks:[]};
const preview=location.hostname==="essence-design-test.pages.dev";
const base=preview?new URL("./rezeptkarte.html",location.href):new URL("https://juliantannberg.github.io/essen-tracker/rezeptkarte.html");
const norm=s=>String(s||"").trim().toLocaleLowerCase("de").replace(/\s+/g," ");
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>o?.[k]!==undefined).map(k=>[k,o[k]]));
const textFields=["subtitle","servings","time","category","ingredients","sections","notes"];
const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;
const eq=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
function partNames(db,entry){return (entry.parts||[]).map(id=>(db.blocks||[]).find(b=>b.id===id)?.name||id).map(norm).sort()}
function recipeContent(r){return {name:r.name,card:pick(r.card||{},textFields)}}
function standardId(db,kind,entry){
 if(!entry)return "";
 if(kind==="recipe"){
  const r=catalog.recipes.find(x=>x.id===entry.id);
  return r&&eq(recipeContent(r),recipeContent(entry))&&eq(partNames(catalog,r),partNames(db,entry))?r.id:"";
 }
 const candidates=catalog.menus.filter(m=>m.id===entry.id||norm(m.name)===norm(entry.name));
 const localIds=entry.recipeIds||[];
 for(const m of candidates){
  if(norm(m.name)!==norm(entry.name)||!eq(m.recipeIds||[],localIds)||!eq(pick(m.card||{},textFields),pick(entry.card||{},textFields))||String(m.recipe||"")!==String(entry.recipe||"")||!eq(partNames(catalog,m),partNames(db,entry)))continue;
  if(localIds.every(id=>!!standardId(db,"recipe",(db.recipes||[]).find(r=>r.id===id))))return m.id;
 }
 return "";
}
// Generated food photos v1; referenced only for matching standard recipes.
const generatedRecipeIds=new Set(["curry-veg-kokos","rosenkohl-tk","linsensuppe-mild","kartoffel-gemuese-pfanne","fertiger-dip","dez-2026-print-medbowl","dez-2026-print-proteinbowl","dez-2026-print-amc-risotto","dez-2026-print-amc-kartoffelsalat","dez-2026-print-tm-tomate","dez-2026-print-tm-suppe","dez-2026-print-tm-bolo","dez-2026-print-tm-quinoa","muerbeteig-universal-ohne-kuehlen","knoblauch-chili-erdnuesse-airfryer","tk-schnitzel-airfryer","tk-kroketten-airfryer","gurkensalat-suess-sauer","reis-beilage","rumpsteak-pfanne","pellkartoffeln","bratwurst-getrennt","lachs-airfryer-einzeln","riesengarnelen-pfanne-einzeln","dez-2026-print-amc-lachs"]);
function generatedImage(db,kind,entry){
 const id=standardId(db,kind,entry);
 if(kind==="recipe"&&generatedRecipeIds.has(id))return "./assets/recipe-"+id+".webp";
 if(kind==="menu"){
  if(id==="classic-schnitzel-kroketten-gurkensalat")return "./assets/recipe-"+id+".webp";
  const m=catalog.menus.find(x=>x.id===id);
  const rid=m?.recipeIds?.length===1?m.recipeIds[0]:"";
  if(generatedRecipeIds.has(rid))return "./assets/recipe-"+rid+".webp";
 }
 return "";
}
function qrTarget(db,kind,entry,explicitStandard=""){
 const id=explicitStandard||standardId(db,kind,entry);
 const u=new URL(base);u.search="";
 if(id)u.searchParams.set("standard",kind+":"+id);
 else if(entry?.id)u.searchParams.set(kind,entry.id);
 else throw Error("Keine feste Rezeptkennung. Bitte das Menü zuerst speichern.");
 return {url:u.href,standard:!!id,preview};
}
const spriteByRecipe={
 "tk-schnitzel-airfryer":[1,"kitchen-food-sprite.webp",3,3],
 "tk-kroketten-airfryer":[0,"kitchen-food-sprite.webp",3,3],
 "gurkensalat-suess-sauer":[4,"kitchen-food-sprite-3.webp",3,2],
 "reis-beilage":[3,"kitchen-food-sprite.webp",3,3],
 "rumpsteak-pfanne":[7,"kitchen-food-sprite-7.webp",4,4],
 "pellkartoffeln":[4,"kitchen-food-sprite.webp",3,3],
 "bratwurst-getrennt":[32,"kitchen-food-sprite-4.webp",9,5],
 "lachs-airfryer-einzeln":[2,"kitchen-food-sprite.webp",3,3],
 "riesengarnelen-pfanne-einzeln":[0,"kitchen-food-sprite-5.webp",8,6],
 "dez-2026-print-amc-lachs":[2,"kitchen-food-sprite.webp",3,3]
};
function loadImage(src,timeout=12000){
 if(!src)return Promise.resolve(null);
 return new Promise(resolve=>{
  let done=false;const img=new Image();
  const finish=v=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(v)};
  const timer=setTimeout(()=>finish(null),timeout);
  if(/^https?:/i.test(src))img.crossOrigin="anonymous";
  img.onload=()=>finish(img);img.onerror=()=>finish(null);img.src=src;
 });
}
async function spritePhoto(id){
 const spec=spriteByRecipe[id];if(!spec)return null;
 const [idx,file,cols,rows]=spec,img=await loadImage("./assets/"+file);if(!img)return null;
 const w=img.naturalWidth/cols,h=img.naturalHeight/rows;
 const c=document.createElement("canvas");c.width=Math.round(w);c.height=Math.round(h);
 c.getContext("2d").drawImage(img,(idx%cols)*w,Math.floor(idx/cols)*h,w,h,0,0,c.width,c.height);
 return loadImage(c.toDataURL("image/png"));
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
async function zip(files,onProgress=()=>{},isCancelled=()=>false){
 if(files.length>65535)throw Error("Zu viele Dateien");
 const enc=new TextEncoder(),locals=[],centrals=[];let offset=0,centralSize=0;
 for(const [i,f] of files.entries()){
  if(isCancelled())throw Error("Abgebrochen");
  onProgress(i+1,files.length);
  await new Promise(resolve=>setTimeout(resolve,0));
  let timer;let buffer;
  try{buffer=await Promise.race([f.blob.arrayBuffer(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Datei nicht lesbar: "+f.name)),15000)})]);}finally{clearTimeout(timer);}
  const n=enc.encode(f.name),bytes=new Uint8Array(buffer),size=bytes.length,crc=crc32(bytes);
  if(n.length>65535||offset+size+30+n.length>0xffffffff)throw Error("ZIP zu groß");
  const l=new Uint8Array(30+n.length),v=new DataView(l.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,size,true);v.setUint32(22,size,true);v.setUint16(26,n.length,true);l.set(n,30);
  const c=new Uint8Array(46+n.length),d=new DataView(c.buffer);
  d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,0x21,true);d.setUint32(16,crc,true);d.setUint32(20,size,true);d.setUint32(24,size,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);c.set(n,46);
  locals.push(l,f.blob);centrals.push(c);offset+=l.length+size;centralSize+=c.length;
 }
 if(offset+centralSize+22>0xffffffff)throw Error("ZIP zu groß");
 const end=new Uint8Array(22),e=new DataView(end.buffer);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 return new Blob([...locals,...centrals,end],{type:"application/zip"});
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function safeName(name){return String(name||"Rezept").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss").replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,75)||"Rezept"}
function transfer(db,entries){
 const recipes=new Set(),menus=new Set();
 for(const x of entries){
  if(x.kind==="recipe")recipes.add(x.id);
  else{menus.add(x.id);const m=(db.menus||[]).find(m=>m.id===x.id);for(const id of m?.recipeIds||[])recipes.add(id)}
 }
 const rs=(db.recipes||[]).filter(r=>recipes.has(r.id)),ms=(db.menus||[]).filter(m=>menus.has(m.id));
 const blockSet=new Set([...rs,...ms].flatMap(x=>x.parts||[]));
 const blocks=(db.blocks||[]).filter(b=>blockSet.has(b.id)).map(b=>pick(b,["id","name","category"]));
 const card=c=>pick(c||{},[...textFields,"image","imageSourceUrl","imageCredit"]);
 return {format:"memyo-recipe-transfer-v1",blocks,recipes:rs.map(r=>({...pick(r,["id","name","shortName","method","parts","source"]),card:card(r.card)})),menus:ms.map(m=>({...pick(m,["id","name","parts","recipeIds","recipe","sourceLinks"]),card:card(m.card)}))};
}
function importTransfer(db,input,newId,cats){
 if(input?.format!=="memyo-recipe-transfer-v1")throw Error("Keine MEMYO-Rezeptübertragung");
 for(const k of ["blocks","recipes","menus"])if(!Array.isArray(input[k])||input[k].length>1000)throw Error("Ungültige Liste: "+k);
 const str=(s,max=3000)=>typeof s==="string"&&s.length>0&&s.length<=max;
 const array=(x,max=200)=>Array.isArray(x)&&x.length<=max;
 const strings=x=>array(x)&&x.every(s=>str(s,3000));
 const identifier=s=>str(s,180)&&/^[A-Za-z0-9_-]+$/.test(s)&&!["__proto__","constructor","prototype"].includes(s);
 const validURL=s=>typeof s==="string"&&s.length<=2000&&/^https:\/\//.test(s);
 function card(c){
  if(!c||typeof c!=="object"||Array.isArray(c))throw Error("Ungültige Rezeptkarte");
  const o={};
  for(const k of ["subtitle","servings","time","category"])if(c[k]!==undefined){if(typeof c[k]!=="string"||c[k].length>3000)throw Error("Ungültiger Rezepttext");o[k]=c[k]}
  for(const [k,field] of [["ingredients","items"],["sections","steps"]]){
   if(c[k]===undefined)continue;
   if(!array(c[k],80))throw Error("Ungültige Rezeptabschnitte");
   o[k]=c[k].map(g=>{
    if(!g||!str(g.title))throw Error("Ungültige Überschrift");
    if(strings(g[field]))return {title:g.title,[field]:[...g[field]]};
    if(k==="sections"&&str(g.text))return {title:g.title,text:g.text};
    throw Error("Ungültiger Rezeptabschnitt");
   });
  }
  if(c.notes!==undefined){if(!strings(c.notes))throw Error("Ungültige Hinweise");o.notes=[...c.notes]}
  if(typeof c.image==="string"&&(/^\.\/assets\/recipe-[a-z0-9-]+\.webp$/.test(c.image)||/^https:\/\/images\.pexels\.com\/photos\/\d+\//.test(c.image)))o.image=c.image;
  if(validURL(c.imageSourceUrl))o.imageSourceUrl=c.imageSourceUrl;
  if(str(c.imageCredit))o.imageCredit=c.imageCredit;
  return o;
 }
 const next=JSON.parse(JSON.stringify(db)),map=new Map(),seen=new Set();let added=0,skipped=0,conflicts=[];
 for(const b of input.blocks){
  if(!b||!identifier(b.id)||!str(b.name,150)||!cats.includes(b.category)||seen.has(b.id))throw Error("Ungültiger Baustein");
  seen.add(b.id);let match=next.blocks.find(x=>norm(x.name)===norm(b.name));
  if(!match){match={id:newId(),name:b.name,category:b.category,store:"Offen",stock:"unbekannt",pantry:"normal",pinned:false,lastUsed:0,origin:"local-recipe-transfer"};next.blocks.push(match)}
  map.set(b.id,match.id);
 }
 function parts(x){if(!array(x)||x.some(id=>!map.has(id)))throw Error("Fehlende Bausteine");return [...new Set(x.map(id=>map.get(id)))]}
 const blocked=new Set();seen.clear();
 for(const r of input.recipes){
  if(!r||!identifier(r.id)||!str(r.name,200)||seen.has(r.id))throw Error("Ungültiges Rezept");seen.add(r.id);
  const row={id:r.id,name:r.name,shortName:str(r.shortName,200)?r.shortName:r.name,method:str(r.method,200)?r.method:"",parts:parts(r.parts||[]),card:card(r.card),ratings:{},count:0,origin:"local-recipe-transfer"};
  if(validURL(r.source))row.source=r.source;
  const old=next.recipes.find(x=>x.id===row.id);
  if(old){skipped++;if(!eq(recipeContent(old),recipeContent(row))||!eq(partNames(next,old),partNames(next,row))){blocked.add(row.id);conflicts.push(row.name)}continue}
  next.recipes.push(row);added++;
 }
 seen.clear();
 for(const m of input.menus){
  if(!m||!identifier(m.id)||!str(m.name,200)||seen.has(m.id)||!array(m.recipeIds||[])||(m.recipeIds||[]).some(id=>!identifier(id)))throw Error("Ungültiges Menü");seen.add(m.id);
  if((m.recipeIds||[]).some(id=>blocked.has(id)||!next.recipes.some(r=>r.id===id))){conflicts.push(m.name+" (Rezept fehlt/abweichend)");continue}
  const row={id:m.id,name:m.name,parts:parts(m.parts||[]),recipeIds:[...(m.recipeIds||[])],recipe:typeof m.recipe==="string"&&m.recipe.length<=50000?m.recipe:"",card:card(m.card),sourceLinks:(array(m.sourceLinks,50)?m.sourceLinks:[]).filter(x=>x&&validURL(x.url)).map(x=>({url:x.url,label:str(x.label,200)?x.label:"Quelle"})),ratings:{},count:0,status:"confirmed",origin:"local-recipe-transfer"};
  const old=next.menus.find(x=>x.id===row.id);
  if(old){skipped++;if(!eq(pick(old,["name","recipe","recipeIds"]),pick(row,["name","recipe","recipeIds"]))||!eq(pick(old.card||{},textFields),pick(row.card,textFields))||!eq(partNames(next,old),partNames(next,row)))conflicts.push(row.name);continue}
  next.menus.push(row);added++;
 }
 return {db:next,added,skipped,conflicts};
}
window.MemyoRecipeCards={catalog,preview,standardId,generatedImage,qrTarget,loadImage,spritePhoto,crc32,zip,download,safeName,transfer,importTransfer};
})();
