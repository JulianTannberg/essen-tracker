/* Essence Tracker: optionale Spracheingabe, ohne OpenAI-API. */
(function(){
"use strict";
function parseVoice(input){
 const chunks=String(input).trim().replace(/(\d),(\d)/g,"$1.$2").split(/[;\n!?]+|\.(?!\d)|\s+und\s+(?=(?:ich\s+|\d+(?:\.\d+)?\s*(?:ml|milliliter|l|liter|kg|kilo)\b|(?:einen?\s+)?halb(?:en|er|es)?\s+liter\b))/i).map(s=>s.trim()).filter(Boolean);
 let inherited="";
 return chunks.map(source=>{
 const own=/\bgestern\b/i.test(source)?"yesterday":/\bheute\b|\bgerade\b|\bjetzt\b/i.test(source)?"today":"";
 if(own)inherited=own;
 const meal=/(?:zum\s+)?frühstück|(?:heute|gestern) morgen/i.test(source)?"breakfast":/mittagessen|zum mittag\b|(?:heute|gestern) mittag/i.test(source)?"lunch":/abendessen|zum abend\b|(?:heute|gestern) abend/i.test(source)?"dinner":/snack|zwischenmahlzeit/i.test(source)?"snack":"";
 const c=source.match(/\bum\s+(\d{1,2})(?::(\d{2}))?\s*uhr\b/i);
 const time=c&&+c[1]<24&&+(c[2]||0)<60?c[1].padStart(2,"0")+":"+(c[2]||"00"):"";
 const s=source.replace(/\b(?:heute|gestern)(?:\s+(?:morgen|mittag|abend))?\b|\bgerade\b|\bjetzt\b|\bzum\s+(?:frühstück|mittagessen|mittag|abendessen|abend|snack|zwischenmahlzeit)\b|\bum\s+\d{1,2}(?::\d{2})?\s*uhr\b/gi," ").replace(/\s+/g," ").trim().replace(/^(?:ich\s+(?:habe|hatte|wiege|wog)\s+|(?:habe|hatte|wiege|wog)\s+ich\s+|ich\s+)/i,"").trim();
 const base={source,date:own||inherited,meal,time,type:"",value:"",amount:""};
 if(/\b(?:nicht|kein(?:e[nmrs]?)?|vielleicht|oder|möchte|will|würde|werde|wollte|sollte|könnte)\b/i.test(s))return base;
 const presentFood=s.match(/^(?:esse ich|ich esse|esse)\s+(.+)$/i);
 if(presentFood&&!/\b(?:später|morgen|nachher|gleich)\b/i.test(source.replace(/\b(?:heute|gestern) morgen\b/gi,"")))return {...base,type:"food",value:presentFood[1].trim()};
 const presentDrink=s.match(/^(?:trinke ich|ich trinke|trinke)\s+(.+)$/i);
 const drinkText=presentDrink&&!/\b(?:später|morgen|nachher|gleich)\b/i.test(source.replace(/\b(?:heute|gestern) morgen\b/gi,""))?presentDrink[1]:s;
 const w=s.match(/^(?:(?:mein\s+)?gewicht(?:\s+(?:ist|war|beträgt))?\s*:?\s*)?(\d{1,3}(?:\.\d+)?)\s*(?:kg|kilo(?:gramm)?)\s*(?:gewogen)?$/i);
 if(w&&+w[1]>0&&+w[1]<=500)return {...base,type:"weight",amount:w[1]};
 const d=drinkText.match(/^(\d+(?:\.\d+)?)\s*(ml|milliliter|l|liter)\s+(.+?)(?:\s+getrunken)?$/i);
 const h=drinkText.match(/^(?:einen?\s+)?halb(?:en|er|es)?\s+liter\s+(.+?)(?:\s+getrunken)?$/i);
 const drink=d?d[3]:h?h[1]:"";
 if(drink&&(presentDrink||/getrunken$/i.test(s)||/(?:wasser|tee|kaffee|saft|bier|cola|milch|limonade|schorle)$/i.test(drink))&&!/gegessen$/i.test(s)){
 const amount=h?500:Number(d[1])*(/^(l|liter)$/i.test(d[2])?1000:1);
 if(amount>0&&amount<=20000)return {...base,type:"drink",value:drink,amount:String(amount)};
 }
 if(presentDrink&&drinkText!==s)return {...base,type:"drink",value:drinkText};
 const no=s.match(/^(.+?)\s+getrunken$/i);if(no)return {...base,type:"drink",value:no[1]};
 const f=s.match(/^(.+?)\s+gegessen$/i);if(f)return {...base,type:"food",value:f[1]};
 const named=s.match(/^(?:es gab|gab es|hatte ich|zum essen gab es)\s+(.+)$/i);if(named&&meal)return {...base,type:"food",value:named[1]};
 const sym=s.match(/^(herzstolpern|herzklopfen|herzrasen|sodbrennen|durchfall|kopfschmerzen|übelkeit|bauchkrämpfe|blähungen)(?:\s+gehabt)?$/i);
 if(sym)return {...base,type:"symptom",value:sym[1][0].toUpperCase()+sym[1].slice(1)};
 return {...base,value:source};
 });
}
function formatFoods(raw,known=[]){
 const base=["Brot","Aufschnitt","Tomate","Tomaten","Brötchen","Butter","Käse","Wurst","Schinken","Salami","Gurke","Gurken","Möhre","Möhren","Karotten","Kartoffeln","Reis","Nudeln","Salat","Ei","Eier","Rührei","Apfel","Äpfel","Banane","Bananen","Joghurt","Quark","Haferflocken","Haferbrei","Hähnchen","Fisch","Matjes","Lachs","Paprika","Spaghetti Bolognese","Hähnchencurry","Kartoffel-Möhren-Stampf","Kartoffel-Möhrenstampf","Lasagne","Tomatensalat","Gurkensalat","Rührei mit Speck","Heringssalat","Nüsse","Gemischte Nüsse","Schokolade","Burger","Hähnchenschnitzel","Steak","Rindersteak","Weintrauben","Gyros","Krautsalat","Zaziki","Tsatsiki","Tzatziki","Kiwi","Obst","Süßigkeiten","Baguette","Fladenbrot"];
 const norm=s=>s.toLocaleLowerCase("de-DE");
 const dict=new Map();
 for(const x of [...base,...known]){const v=String(x||"").trim();if(v&&!v.includes(",")&&v.length<100)dict.set(norm(v),v);}
 return String(raw).split(/,|\bkomma\b/i).map(part=>{
  const tokens=part.trim().split(/\s+/).filter(Boolean);if(!tokens.length)return "";
  const full=dict.get(norm(tokens.join(" ")));
  if(full&&base.some(x=>norm(x)===norm(full)))return full;
  const memo=new Map();
  function find(i){
   if(i===tokens.length)return [];
   if(memo.has(i))return memo.get(i);
   let j=i; if(i>0&&/^(und|mit)$/i.test(tokens[j]))j++;
   if(j===tokens.length)return null;
   let prefix="";
   if(/^(?:ein|eine|einen|zwei|drei|vier|\d+)$/.test(norm(tokens[j]))){prefix=tokens[j]+" ";j++;}
   for(let end=Math.min(tokens.length,j+7);end>j;end--){
    const phrase=dict.get(norm(tokens.slice(j,end).join(" ")));
    if(!phrase)continue;
    const tail=find(end);if(tail!==null){const result=[prefix+phrase,...tail];memo.set(i,result);return result;}
   }
   memo.set(i,null);return null;
  }
  const parts=find(0);return parts&&parts.length>1?parts.join(", "):full||part.trim();
 }).filter(Boolean).join(", ");
}
const typeDialog=document.getElementById("typeDialog"),grid=typeDialog?.querySelector(".type-grid");
if(!grid||document.getElementById("voiceDialog"))return;
const dialog=document.createElement("dialog");dialog.id="voiceDialog";
dialog.innerHTML='<div class="dialog-wrap"><div class="dialog-head"><h2>Per Sprache eintragen</h2><button type="button" class="icon-btn" data-v="close" aria-label="Schließen">×</button></div><label>Was möchtest du eintragen?<textarea data-v="speech" inputmode="text" rows="4" maxlength="2000" placeholder="Ich habe Brot, Aufschnitt und Tomate gegessen."></textarea></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0"><button type="button" class="primary-btn" data-v="mic" data-state="idle"><span class="mic-icon" aria-hidden="true">🎙</span><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span data-v="micText">Diktieren</span></button><button type="button" class="secondary-btn" data-v="parse">Einträge erkennen</button></div><p data-v="status" role="status" aria-live="polite"></p><div data-v="results"></div><small>Keine OpenAI-API. Browser-Diktat kann Audio extern verarbeiten. Tastatur-Diktat und Texteingabe bleiben möglich.</small></div>';
document.body.append(dialog);
const style=document.createElement("style");style.textContent="#fab[data-voice-hold=ready]{font-size:26px;transform:scale(1.05);outline:3px solid var(--accent,#6f7b5d);outline-offset:3px}#voiceDialog [data-v=mic]{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px}#voiceDialog [data-v=mic] .wave{display:none;align-items:center;gap:3px;height:24px;flex-shrink:0}#voiceDialog [data-v=mic] .wave i{display:block;width:3px;height:6px;border-radius:4px;background:currentColor}#voiceDialog [data-v=mic][data-state=\"listening\"] .wave,#voiceDialog [data-v=mic][data-state=\"speaking\"] .wave{display:flex}#voiceDialog [data-v=mic][data-state=\"listening\"] .mic-icon,#voiceDialog [data-v=mic][data-state=\"speaking\"] .mic-icon{display:none}#voiceDialog [data-v=mic][data-state=\"listening\"] .wave i{animation:pulse .9s ease-in-out infinite alternate}#voiceDialog [data-v=mic][data-state=\"speaking\"] .wave i{animation:pulse .4s ease-in-out infinite alternate}#voiceDialog [data-v=mic] .wave i:nth-child(2){animation-delay:.15s}#voiceDialog [data-v=mic] .wave i:nth-child(3){animation-delay:.3s}#voiceDialog [data-v=mic] .wave i:nth-child(4){animation-delay:.1s}#voiceDialog [data-v=mic] .wave i:nth-child(5){animation-delay:.25s}@keyframes pulse{to{height:22px}}@media(prefers-reduced-motion:reduce){#voiceDialog [data-v=mic] .wave i{animation:none}}#voiceDialog [data-v=results] section{border:1px solid var(--line,#ddd);border-radius:14px;padding:12px;margin:10px 0;display:grid;gap:8px}#voiceDialog [hidden]{display:none!important}#voiceDialog textarea{width:100%;font:inherit}#voiceDialog [data-v=status]:empty{display:none}#voiceDialog small{display:block;line-height:1.4}#voiceDialog [data-v=mic]{font-size:inherit;min-width:0}#voiceDialog [data-v=parse]{min-width:0}" ;document.head.append(style);
const $=id=>dialog.querySelector('[data-v="'+id+'"]');
const types={"":"Bitte zuordnen",food:"Essen",drink:"Getränk",weight:"Gewicht",symptom:"Beschwerde",medicine:"Mittel",bowel:"Stuhlgang"};
const meals={breakfast:"Frühstück",lunch:"Mittagessen",dinner:"Abendessen",snack:"Snack"};
let rec=null,pendingCount=0,rows=[],returning=false,dictationConsent=false;
const CONSENT_KEY="essenceTracker.voiceConsent.v1";
function hasDictationConsent(){try{return localStorage.getItem(CONSENT_KEY)==="yes"||dictationConsent;}catch{return dictationConsent;}}
function rememberDictationConsent(){dictationConsent=true;try{localStorage.setItem(CONSENT_KEY,"yes");return true;}catch{return false;}}
function forgetDictationConsent(){dictationConsent=false;try{localStorage.removeItem(CONSENT_KEY);return true;}catch{return false;}}
const settingsView=document.getElementById("settingsView");
let consentStatus=null,consentReset=null;
function refreshConsentStatus(){if(!consentStatus)return;const allowed=hasDictationConsent();consentStatus.textContent=allowed?"Zustimmung erteilt.":"Noch keine Zustimmung gespeichert.";consentReset.disabled=!allowed;}
if(settingsView){
 const card=document.createElement("div");card.className="settings-card";
 card.innerHTML='<h3>Spracheingabe</h3><p>Beim Browser-Diktat kann Audio extern verarbeitet werden. Die App merkt sich deine Zustimmung auf diesem Gerät. Die Mikrofonfreigabe des Browsers bleibt davon unabhängig.</p><p data-consent-status role="status"></p><button type="button" class="secondary-btn" data-consent-reset>Zustimmung widerrufen</button>';
 consentStatus=card.querySelector("[data-consent-status]");consentReset=card.querySelector("[data-consent-reset]");
 consentReset.onclick=()=>{if(session){session.skipAuto=true;finishRecording(session,"Diktat beendet.");}const ok=forgetDictationConsent();refreshConsentStatus();if(!ok)consentStatus.textContent="Zustimmung konnte nicht dauerhaft gelöscht werden. Bitte Website-Einstellungen prüfen.";};
 const dataCard=settingsView.querySelector("#exportData")?.closest(".settings-card");if(dataCard)dataCard.before(card);else settingsView.append(card);
 refreshConsentStatus();
}
window.addEventListener("storage",e=>{if(e.key===CONSENT_KEY||e.key===null){dictationConsent=false;if(!hasDictationConsent()&&session){session.skipAuto=true;finishRecording(session,"Diktat beendet.");}refreshConsentStatus();}});

function status(s){$("status").textContent=s;}
function el(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;}
function label(txt,n){const l=el("label",txt);l.append(n);return l;}
function select(options,value){const s=el("select");for(const [v,t] of Object.entries(options)){const o=el("option",t);o.value=v;s.append(o);}s.value=value;return s;}
function clearDraft(){rows=[];pendingCount=0;$("results").replaceChildren();$("speech").value="";$("speech").readOnly=false;status("");}
function foodWords(){return state.entries.filter(e=>e.type==="food").map(e=>e.value);}
function yesterday(){const d=new Date();d.setDate(d.getDate()-1);return localDate(d);}
function renderRows(){const box=$("results");box.replaceChildren();pendingCount=rows.length;$("speech").readOnly=!!session;
for(const r of rows){
 const card=el("section");card.append(el("small",r.source));
 const type=select(types,r.type),value=el("input"),amount=el("input"),date=el("input"),time=el("input"),meal=select(meals,r.meal||guessMealKind(r.chosenTime));
 value.type="text";value.inputMode="text";value.readOnly=false;value.value=r.value;value.maxLength=1000;amount.type="number";amount.step="any";amount.min="0";amount.value=r.amount;date.type="date";date.value=r.chosenDate;date.max=localDate();time.type="time";time.value=r.chosenTime;
 let mealFixed=!!r.meal;
 const vl=label("Was?",value),al=label("Menge",amount),ml=label("Mahlzeit",meal);
 function fields(){vl.hidden=["weight","bowel"].includes(type.value);al.hidden=!["weight","drink"].includes(type.value);al.firstChild.textContent=type.value==="weight"?"Gewicht (kg)":"Menge (ml, optional)";ml.hidden=type.value!=="food";}
 type.onchange=()=>{r.type=type.value;fields();};value.oninput=()=>{r.value=value.value;};amount.oninput=()=>{r.amount=amount.value;};date.onchange=()=>{r.chosenDate=date.value;};time.onchange=()=>{r.chosenTime=time.value;if(!mealFixed)meal.value=guessMealKind(time.value);};meal.onchange=()=>{r.meal=meal.value;mealFixed=true;};
 fields();card.append(label("Kategorie",type),vl,al,ml,label("Datum",date),label("Uhrzeit",time));
 if(r.type==="food")card.append(el("small","Kommas trennen einzelne Lebensmittel. Bitte die vorgeschlagene Trennung prüfen."));
 const next=el("button","Weiter zum Eintrag"),discard=el("button","Verwerfen");next.type=discard.type="button";next.dataset.voiceNext="1";next.className="primary-btn";discard.className="secondary-btn";
 next.onclick=()=>{
  const t=type.value,v=value.value.trim(),a=amount.value.trim();
  if(!t||!date.value||date.value>localDate()||!time.value){status("Bitte Kategorie, Datum und Uhrzeit prüfen.");return;}
  if(["food","drink","symptom","medicine"].includes(t)&&!v){status("Bitte Inhalt ergänzen.");return;}
  if((t==="weight"||t==="drink"&&a)&&(!Number.isFinite(Number(a))||Number(a)<=0)){status("Bitte gültige Menge eingeben.");return;}
  r.type=t;r.value=v;r.amount=a;r.chosenDate=date.value;r.chosenTime=time.value;r.meal=t==="food"?meal.value:"";
  const oldDate=selectedDate,oldIds=new Set(state.entries.map(e=>e.id));returning=true;dialog.close();selectedDate=date.value;renderAll();
  openNewEntry(t);const entry=document.getElementById("entryDialog");
  if(!entry.open){returning=false;selectedDate=oldDate;renderAll();dialog.showModal();status("Eintrag konnte nicht geöffnet werden.");return;}
  const entryValue=document.getElementById("entryValue");entryValue.value=v;document.getElementById("entryAmount").value=a;document.getElementById("entryTime").value=time.value;
  // A plain editable field during voice handoff avoids Android datalist/IME conflicts.
  const previousList=entryValue.getAttribute("list");
  entryValue.removeAttribute("list");entryValue.readOnly=false;entryValue.disabled=false;entryValue.inputMode="text";
  const correctionTarget=t==="weight"?document.getElementById("entryAmount"):entryValue;
  let editButton=null;
  if(["food","drink","weight","symptom","medicine"].includes(t)){
   editButton=el("button","✎ "+(t==="weight"?"Gewicht korrigieren":"Text korrigieren"));editButton.type="button";editButton.className="secondary-btn";editButton.style.marginTop="6px";
   correctionTarget.closest("label")?.after(editButton);
   editButton.onclick=()=>{correctionTarget.readOnly=false;correctionTarget.disabled=false;correctionTarget.focus();if(correctionTarget.type==="text"){try{correctionTarget.setSelectionRange(correctionTarget.value.length,correctionTarget.value.length);}catch{}}};
  }
  if(t==="food")setMealKind(meal.value,true);
  entryValue.dispatchEvent(new Event("input",{bubbles:true}));entryValue.dispatchEvent(new Event("change",{bubbles:true}));
  entry.addEventListener("close",()=>{editButton?.remove();if(previousList!==null)entryValue.setAttribute("list",previousList);returning=false;const saved=state.entries.some(e=>!oldIds.has(e.id));if(saved){rows=rows.filter(x=>x!==r);$("speech").value=rows.map(x=>x.source).join(". ");}else{selectedDate=oldDate;renderAll();}
   if(!rows.length){clearDraft();return;}renderRows();dialog.showModal();status(saved?"Gespeichert. Weitere Vorschläge prüfen.":"Nicht gespeichert. Vorschlag bleibt erhalten.");},{once:true});
 };
 discard.onclick=()=>{rows=rows.filter(x=>x!==r);if(rows.length){$("speech").value=rows.map(x=>x.source).join(". ");renderRows();}else clearDraft();};
 card.append(next,discard);box.append(card);
}}
function recognizeEntries(direct=false){if(session||pendingCount||!dialog.open)return;if(!$("speech").value.trim()){status("Bitte etwas diktieren oder eingeben.");return;}rows=parseVoice($("speech").value).map(r=>({...r,value:r.type==="food"?formatFoods(r.value,foodWords()):r.value||(!r.type?r.source:""),chosenDate:r.date==="yesterday"?yesterday():r.date==="today"?localDate():selectedDate,chosenTime:r.time||localTime()}));renderRows();status(rows.length+(rows.length===1?" Vorschlag.":" Vorschläge.")+" Bitte prüfen.");if(direct&&rows.length===1&&rows[0].chosenDate===selectedDate&&["food","drink","weight","symptom"].includes(rows[0].type))$("results").querySelector("[data-voice-next]")?.click();}
$("parse").onclick=()=>recognizeEntries(false);
$("speech").addEventListener("input",()=>{if(session||!pendingCount)return;rows=[];pendingCount=0;$("results").replaceChildren();status("Text geändert. Bitte Einträge erneut erkennen.");});
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let session=null;
function recording(state,msg){$("mic").dataset.state=state;$("micText").textContent=msg;}
function finishRecording(s,msg){if(session!==s)return;clearTimeout(s.limit);clearTimeout(s.watch);if(rec){const old=rec;rec=null;try{old.abort();}catch{}}session=null;$("speech").readOnly=false;$("parse").disabled=false;recording("idle","Diktieren");status(msg);}
function stopRecording(s,msg="Diktat beendet. Jetzt Einträge erkennen."){if(session!==s||s.stopping)return;s.stopping=true;s.message=msg;recording("starting","Wird beendet …");if(rec){s.watch=setTimeout(()=>finishRecording(s,msg),2500);try{rec.stop();}catch{finishRecording(s,msg);}}else finishRecording(s,msg);}
function beginRecognition(s){let active;try{active=new Recognition();}catch{finishRecording(s,"Diktat konnte nicht gestartet werden.");return;}rec=active;active.lang="de-DE";active.interimResults=true;active.continuous=false;let finalText="",interim="";
const valid=()=>session===s&&rec===active;
active.onaudiostart=()=>{if(valid()&&!s.stopping){recording("listening","Ich höre zu …");status("");}};
active.onspeechstart=()=>{if(valid()&&!s.stopping)recording("speaking","Ich höre zu …");};
active.onspeechend=()=>{if(valid()&&!s.stopping)recording("starting","Wird erkannt …");};
active.onaudioend=()=>{if(valid())recording("starting","Wird erkannt …");};
active.onresult=e=>{if(!valid())return;finalText="";interim="";for(let i=0;i<e.results.length;i++){const t=e.results[i][0].transcript.trim();if(e.results[i].isFinal)finalText+=" "+t;else interim+=" "+t;}finalText=finalText.trim();interim=interim.trim();const t=[finalText,interim].filter(Boolean).join(" ");if(t)$("speech").value=t.slice(0,2000);};
active.onerror=e=>{if(!valid())return;finishRecording(s,e.error==="no-speech"?"Keine Sprache erkannt. Erneut diktieren.":"Diktat unterbrochen ("+e.error+"). Text prüfen oder erneut starten.");};
active.onend=()=>{if(!valid())return;rec=null;const t=[finalText,interim].filter(Boolean).join(" ");if(t)$("speech").value=t.slice(0,2000);finishRecording(s,(s.message||(t?"Diktat beendet. Jetzt Einträge erkennen.":"Keine Sprache erkannt. Erneut diktieren."))+(interim?" Vorläufigen Text bitte prüfen.":""));if(t&&finalText&&!interim&&!s.skipAuto&&dialog.open)recognizeEntries(!!s.direct);};
try{active.start();}catch{finishRecording(s,"Diktat konnte nicht gestartet werden.");}}
if(!Recognition){$("mic").disabled=true;recording("idle","Browser-Diktat nicht verfügbar");status("Bitte das Mikrofon der Handy-Tastatur verwenden.");}
function startDictation(direct=false){if(session){stopRecording(session);return;}if(!Recognition){status("Bitte das Mikrofon deiner Handy-Tastatur verwenden.");return;}if(pendingCount){status("Bitte offene Vorschläge zuerst speichern oder verwerfen.");return;}if($("speech").value.trim()&&!confirm("Vorherigen Text durch neues Diktat ersetzen?"))return;if(!hasDictationConsent()){if(!confirm("Das Browser-Diktat kann Audio extern verarbeiten. Zustimmung auf diesem Gerät speichern? Du kannst sie in den Einstellungen jederzeit widerrufen."))return;const persisted=rememberDictationConsent();refreshConsentStatus();if(!persisted&&consentStatus)consentStatus.textContent="Nur für diese Sitzung gespeichert (Browserspeicher nicht verfügbar).";}
const s={stopping:false,direct};session=s;$("speech").readOnly=true;$("parse").disabled=true;recording("starting","Startet …");status("");s.limit=setTimeout(()=>stopRecording(s,"Diktat nach 3 Minuten beendet. Text prüfen."),180000);beginRecognition(s);}
$("mic").onclick=()=>startDictation(false);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&session){session.skipAuto=true;stopRecording(session,"Diktat beim Verlassen der Seite beendet.");}});

$("close").onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{if(session){const s=session;finishRecording(s,"Diktat beendet.");}if(!returning)clearDraft();});
function openVoice(direct=false){if(typeDialog.open)typeDialog.close();if(!dialog.open)dialog.showModal();if(direct)startDictation(true);}
// Explicit touch handling prevents native Android long-press/context gestures.
const fab=document.getElementById("fab");
if(fab){
 const HOLD=450,MOVE=24;let press=null,suppressUntil=0;
 fab.style.touchAction="none";fab.style.userSelect="none";fab.style.webkitUserSelect="none";fab.style.webkitTouchCallout="none";fab.style.webkitTapHighlightColor="transparent";
 fab.removeAttribute("title");
 fab.setAttribute("aria-label","Eintrag hinzufügen. Kurz tippen: manuell; lange drücken: Sprache. Tastatur: Umschalt+Enter für Sprache.");
 const feedback=on=>{fab.dataset.voiceHold=on?"ready":"";fab.textContent=on?"🎙":"+";};
 const reset=()=>{if(press)clearTimeout(press.timer);press=null;feedback(false);};
 function begin(kind,id,x,y){
  if(press)return false;
  press={kind,id,x,y,start:performance.now(),ready:false};
  const p=press;p.timer=setTimeout(()=>{if(press===p){p.ready=true;feedback(true);}},HOLD);
  return true;
 }
 function moved(kind,id,x,y){if(press&&press.kind===kind&&press.id===id&&Math.hypot(x-press.x,y-press.y)>MOVE){suppressUntil=performance.now()+900;reset();}}
 function release(kind,id){
  if(!press||press.kind!==kind||press.id!==id)return;
  const long=press.ready||performance.now()-press.start>=HOLD;
  reset();suppressUntil=performance.now()+1100;
  if(long)openVoice(true);else if(!typeDialog.open&&!dialog.open)openTypeDialog();
 }
 function cancel(kind,id){if(press&&press.kind===kind&&press.id===id){reset();suppressUntil=performance.now()+900;}}
 fab.addEventListener("touchstart",e=>{if(e.cancelable)e.preventDefault();if(e.touches.length!==1){reset();return;}const t=e.changedTouches[0];if(t)begin("touch",t.identifier,t.clientX,t.clientY);},{passive:false});
 fab.addEventListener("touchmove",e=>{if(e.cancelable)e.preventDefault();for(const t of e.changedTouches)moved("touch",t.identifier,t.clientX,t.clientY);},{passive:false});
 fab.addEventListener("touchend",e=>{if(e.cancelable)e.preventDefault();for(const t of e.changedTouches)release("touch",t.identifier);},{passive:false});
 fab.addEventListener("touchcancel",e=>{for(const t of e.changedTouches)cancel("touch",t.identifier);},{passive:false});
 fab.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"||!e.isPrimary||e.button!==0)return;if(begin("pointer",e.pointerId,e.clientX,e.clientY)){try{fab.setPointerCapture(e.pointerId);}catch{}}});
 fab.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")moved("pointer",e.pointerId,e.clientX,e.clientY);});
 fab.addEventListener("pointerup",e=>{if(e.pointerType!=="touch"){if(press?.kind==="pointer"&&press.id===e.pointerId)e.preventDefault();release("pointer",e.pointerId);}});
 fab.addEventListener("pointercancel",e=>cancel("pointer",e.pointerId));
 fab.addEventListener("lostpointercapture",e=>cancel("pointer",e.pointerId));
 fab.addEventListener("contextmenu",e=>{e.preventDefault();});
 fab.addEventListener("click",e=>{if(performance.now()<suppressUntil&&(e.detail!==0||!!e.pointerType)){e.preventDefault();e.stopImmediatePropagation();}},true);
 fab.addEventListener("keydown",e=>{if(e.shiftKey&&e.key==="Enter"&&!e.repeat){e.preventDefault();openVoice(true);}});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)reset();});
}
})();
