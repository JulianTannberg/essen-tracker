/* Essence Tracker – experimentelle Spracheingabe ohne OpenAI-API. */
(function initVoicePreview(parseVoice){
  "use strict";
  const grid=document.getElementById("quickGrid");
  if(!grid||document.getElementById("voiceEntryButton"))return;
  const button=document.createElement("button");
  button.type="button";button.id="voiceEntryButton";button.className="quick-btn";button.style.cssText="width:100%;margin:8px 0";
  button.textContent="🎙 Per Sprache eintragen";grid.before(button);
  const dialog=document.createElement("dialog");dialog.id="voiceEntryDialog";
  dialog.innerHTML='<div class="dialog-wrap"><div class="dialog-head"><h2>Per Sprache eintragen</h2><button type="button" data-v="close" class="icon-btn" aria-label="Schließen">×</button></div><p>Testversion ohne KI. Diktiere oder schreibe einfache Sätze.</p><label>Deine Eingabe<textarea data-v="text" rows="4" placeholder="Ich habe zwei Brötchen gegessen und 300 ml Wasser getrunken."></textarea></label><div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button type="button" class="secondary-btn" data-v="mic">🎙 Diktieren</button><button type="button" class="primary-btn" data-v="parse">Einträge prüfen</button></div><p data-v="status" role="status" aria-live="polite"></p><div data-v="results" style="display:grid;gap:10px"></div><small>Browser-Diktat kann Audio an den Browseranbieter übertragen. Du kannst stattdessen Text eingeben. Nichts wird automatisch gespeichert.</small></div>';
  document.body.append(dialog);
  const q=k=>dialog.querySelector('[data-v="'+k+'"]');
  const input=q("text"),status=q("status"),results=q("results"),mic=q("mic");
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  let rec=null,rows=[],returning=false;
  const el=(tag,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;return n;};
  const label=(txt,node)=>{const n=el("label",txt);n.append(node);return n;};
  function render(){
    results.replaceChildren();
    rows.forEach((r,i)=>{
      const card=el("section");card.style.cssText="padding:12px;border:1px solid var(--line,#ddd);border-radius:14px;display:grid;gap:8px";
      card.append(el("strong","Vorschlag "+(i+1)),el("small",r.source));
      if(r.done){card.append(el("p","Gespeichert"));results.append(card);return;}
      const type=el("select");
      for(const [value,title] of [["","Bitte zuordnen"],["weight","Gewicht"],["food","Essen"],["drink","Getränk"],["symptom","Beschwerde"],["bowel","Stuhlgang"],["medicine","Medikament"]]){
        const o=el("option",title);o.value=value;type.append(o);
      }
      type.value=r.type;card.append(label("Kategorie",type));
      const val=el("input");val.value=r.value;
      const amount=el("input");amount.type="number";amount.min="0";amount.step="any";amount.value=r.amount;
      const vf=label("Was?",val),af=label("Menge",amount);
      function update(){
        vf.hidden=["weight","bowel"].includes(type.value);
        af.hidden=!["weight","drink"].includes(type.value);
        af.firstChild.textContent=type.value==="weight"?"Gewicht (kg)":"Menge (ml, optional)";
      }
      type.onchange=()=>{r.type=type.value;r.value="";r.amount="";val.value="";amount.value="";update();};
      val.oninput=()=>{r.value=val.value;};amount.oninput=()=>{r.amount=amount.value;};
      card.append(vf,af);update();
      const date=el("input");date.type="date";date.max=localDate();date.value=r.chosenDate||(r.date==="yesterday"?addDays(localDate(),-1):r.date==="today"?localDate():selectedDate);
      date.onchange=()=>{r.chosenDate=date.value;};
      const time=el("input");time.type="time";time.value=r.chosenTime??r.time;time.onchange=()=>{r.chosenTime=time.value;};
      card.append(label("Datum",date),label("Uhrzeit (bitte ergänzen)",time));
      const open=el("button","Eintrag prüfen und speichern");open.type="button";open.className="primary-btn";
      open.onclick=()=>{
        if(!type.value||!date.value||date.value>localDate()){status.textContent="Bitte Kategorie und gültiges Datum auswählen.";return;}
        if(type.value==="weight"&&!(Number(amount.value)>0)){status.textContent="Bitte Gewicht eingeben.";return;}
        if(["food","drink","symptom","medicine"].includes(type.value)&&!val.value.trim()){status.textContent="Bitte Inhalt ergänzen.";return;}
        r.chosenDate=date.value;r.chosenTime=time.value;
        selectedDate=date.value;renderAll();
        const oldIds=new Set(state.entries.map(e=>e.id));
        returning=true;dialog.close();openNewEntry(type.value);
        const entry=document.getElementById("entryDialog"),entryValue=document.getElementById("entryValue");
        entryValue.value=val.value.trim();document.getElementById("entryAmount").value=amount.value;document.getElementById("entryTime").value=time.value;
        if(type.value==="food"&&r.meal)setMealKind(r.meal,true);
        entryValue.dispatchEvent(new Event("input",{bubbles:true}));entryValue.dispatchEvent(new Event("change",{bubbles:true}));
        entry.addEventListener("close",()=>{
          returning=false;
          r.done=state.entries.some(e=>!oldIds.has(e.id));
          render();status.textContent=r.done?"Gespeichert. Weitere Vorschläge können geprüft werden.":"Nicht gespeichert. Vorschlag bleibt erhalten.";
          dialog.showModal();
        },{once:true});
      };
      const remove=el("button","Vorschlag verwerfen");remove.type="button";remove.className="secondary-btn";remove.onclick=()=>{rows.splice(i,1);render();};
      card.append(open,remove);results.append(card);
    });
  }
  q("parse").onclick=()=>{
    if(rec){status.textContent="Bitte Diktat zuerst beenden.";return;}
    if(!input.value.trim()){status.textContent="Bitte zuerst etwas eingeben.";return;}
    if(rows.some(r=>r.done)&&!confirm("Neue Vorschläge erstellen? Bereits gespeicherte Einträge bleiben bestehen."))return;
    rows=parseVoice(input.value).map(r=>({...r,chosenDate:r.date==="yesterday"?addDays(localDate(),-1):r.date==="today"?localDate():selectedDate}));render();status.textContent=rows.length+" Vorschlag/Vorschläge. Bitte alle Angaben prüfen.";
  };
  mic.onclick=()=>{
    if(rec){rec.stop();return;}
    if(!Recognition){status.textContent="Bitte nutze das Mikrofon deiner Tastatur.";return;}
    if(!confirm("Der Browser kann Audio an seinen Spracherkennungsanbieter senden. Diktat starten?"))return;
    const active=new Recognition();rec=active;active.lang="de-DE";active.interimResults=false;
    active.onresult=e=>{if(rec!==active)return;let t="";for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)t+=e.results[i][0].transcript+" ";}input.value=(input.value.trim()+" "+t).trim();};
    active.onerror=()=>{status.textContent="Diktat fehlgeschlagen. Text oder Tastatur-Diktat verwenden.";};
    active.onend=()=>{if(rec===active)rec=null;mic.textContent="🎙 Diktieren";if(status.textContent==="Ich höre zu …")status.textContent="Diktat beendet. Bitte Text prüfen.";};
    try{active.start();mic.textContent="Diktat beenden";status.textContent="Ich höre zu …";}catch{rec=null;status.textContent="Diktat konnte nicht gestartet werden.";}
  };
  if(!Recognition){mic.disabled=true;mic.textContent="Browser-Diktat nicht verfügbar";}
  q("close").onclick=()=>dialog.close();
  dialog.addEventListener("close",()=>{if(rec){const active=rec;rec=null;try{active.abort();}catch{}mic.textContent="🎙 Diktieren";}});
  button.onclick=()=>{if(!returning)dialog.showModal();};
})(function parseVoice(input) {
  const clean=String(input).trim().replace(/(\d),(\d)/g,"$1.$2");
  const chunks=clean.split(/[;\n!?]+|\.(?!\d)|\s+und\s+(?=(?:ich\s+|\d+(?:\.\d+)?\s*(?:ml|milliliter|liter|kg|kilo)\b))/i).map(s=>s.trim()).filter(Boolean);
  return chunks.map(source=>{
    const date=/\bgestern\b/i.test(source)?"yesterday":/\bheute\b|\bgerade\b/i.test(source)?"today":"";
    const meal=/\bfrühstück\b|(?:heute|gestern) morgen/i.test(source)?"breakfast":/\bmittagessen\b|\bzum mittag\b/i.test(source)?"lunch":/\babendessen\b|\bzum abend\b/i.test(source)?"dinner":"";
    const clock=source.match(/\bum\s+(\d{1,2})(?::(\d{2}))?\s*uhr\b/i);
    const time=clock&&Number(clock[1])<24&&Number(clock[2]||0)<60?clock[1].padStart(2,"0")+":"+(clock[2]||"00"):"";
    const s=source.replace(/^(?:ich\s+(?:habe|hatte|wiege|wog)\s+)/i,"").replace(/\b(?:heute|gestern)(?:\s+(?:morgen|mittag|abend))?\b|\bgerade\b|\bjetzt\b|\bzum\s+(?:frühstück|mittagessen|mittag|abendessen|abend)\b|\bum\s+\d{1,2}(?::\d{2})?\s*uhr\b/gi," ").replace(/\s+/g," ").trim();
    const base={source,date,meal,time,type:"",value:"",amount:""};
    if(/\b(?:nicht|kein(?:e[nmrs]?)?|vielleicht|oder|möchte|will|würde)\b/i.test(s))return base;
    const w=s.match(/^(?:(?:mein\s+)?gewicht(?:\s+(?:ist|war|beträgt))?\s*:?\s*)?(\d{1,3}(?:\.\d+)?)\s*(?:kg|kilo(?:gramm)?)$/i);
    if(w&&Number(w[1])>0&&Number(w[1])<=500)return {...base,type:"weight",amount:w[1]};
    const d=s.match(/^(\d+(?:\.\d+)?)\s*(ml|milliliter|l|liter)\s+(.+?)(?:\s+getrunken)?$/i);
    const h=s.match(/^(?:einen?\s+halben?|halb(?:en|er|es)?)\s+liter\s+(.+?)(?:\s+getrunken)?$/i);
    const drink=d?d[3]:h?h[1]:"";
    if(drink&&/\b(?:wasser|mineralwasser|tee|kaffee|saft|bier|cola|milch|limonade|schorle)\b/i.test(drink)){
      const amount=h?500:Number(d[1])*(/^(l|liter)$/i.test(d[2])?1000:1);
      if(amount>0&&amount<=20000)return {...base,type:"drink",value:drink,amount:String(amount)};
    }
    const f=s.match(/^(.+?)\s+gegessen$/i);
    if(f)return {...base,type:"food",value:f[1]};
    const sym=s.match(/^(herzstolpern|herzklopfen|herzrasen|sodbrennen|durchfall|kopfschmerzen|übelkeit|bauchkrämpfe|blähungen)(?:\s+gehabt)?$/i);
    if(sym)return {...base,type:"symptom",value:sym[1][0].toUpperCase()+sym[1].slice(1)};
    return base;
  });
});
